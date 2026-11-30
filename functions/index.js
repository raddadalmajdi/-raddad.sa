const admin = require('firebase-admin');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');

const {
    planChargeMatches,
    normalizeCurrency,
    resolvePlanFromMetadata,
} = require('./planValidation');
const {
    fetchMoyasarPayment,
    assertPaymentPaid,
    paymentAmountMinor,
} = require('./moyasarApi');

const moyasarSecret = defineSecret('MOYASAR_SECRET_KEY');
const webhookSecret = defineSecret('MOYASAR_WEBHOOK_SECRET');

admin.initializeApp();
const db = admin.firestore();

const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

async function assertRateLimit(uid) {
    const ref = db.collection('rateLimits').doc(uid);
    const now = Date.now();
    await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const data = snap.exists ? snap.data() : { count: 0, windowStart: now };
        let { count, windowStart } = data;
        if (now - windowStart > RATE_LIMIT_WINDOW_MS) {
            windowStart = now;
            count = 0;
        }
        count += 1;
        if (count > RATE_LIMIT_MAX) {
            throw new HttpsError('resource-exhausted', 'تجاوزت حد محاولات التحقق. حاول لاحقاً.');
        }
        tx.set(ref, { count, windowStart, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    });
}

async function writeAudit(event, detail) {
    await db.collection('securityAudit').add({
        event,
        detail,
        at: admin.firestore.FieldValue.serverTimestamp(),
    });
}

async function findExistingPayment(moyasarPaymentId) {
    const q = await db
        .collection('payments')
        .where('moyasarPaymentId', '==', moyasarPaymentId)
        .limit(1)
        .get();
    if (q.empty) return null;
    const doc = q.docs[0];
    return { id: doc.id, ...doc.data() };
}

async function verifyPaymentLinkAmount(linkId, amountHalalas) {
    const ref = db.collection('paymentLinks').doc(linkId);
    const snap = await ref.get();
    if (!snap.exists) throw new Error('payment_link_not_found');
    const data = snap.data();
    if (data.status !== 'active') throw new Error('payment_link_not_active');
    if (data.amountHalalas !== amountHalalas) throw new Error('payment_link_amount_mismatch');
    return ref;
}

async function recordVerifiedPayment({
    uid,
    email,
    moyasarPaymentId,
    planId,
    amountHalalas,
    chargeCurrency,
    paymentLinkId,
    moyasarPayload,
}) {
    const existing = await findExistingPayment(moyasarPaymentId);
    if (existing) {
        if (existing.uid !== uid) {
            throw new HttpsError('already-exists', 'هذه العملية مسجّلة لمستخدم آخر.');
        }
        return { paymentDocId: existing.id, duplicate: true };
    }

    const doc = {
        uid,
        email: String(email || '').slice(0, 200),
        gateway: 'moyasar',
        moyasarPaymentId,
        planId,
        amountHalalas,
        chargeCurrency,
        status: 'moyasar_verified',
        verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        moyasarStatus: String(moyasarPayload?.status || ''),
    };
    if (paymentLinkId) {
        doc.paymentLinkId = paymentLinkId;
    }

    const added = await db.collection('payments').add(doc);

    if (paymentLinkId && planId === 'payment_link') {
        await db.collection('paymentLinks').doc(paymentLinkId).update({
            status: 'paid',
            paidAt: admin.firestore.FieldValue.serverTimestamp(),
            moyasarPaymentId,
            paidByUid: uid,
        });
    }

    return { paymentDocId: added.id, duplicate: false };
}

async function verifyAndRecordForUser(uid, email, paymentId, secretKey) {
    const payment = await fetchMoyasarPayment(paymentId, secretKey);
    assertPaymentPaid(payment);

    const meta = resolvePlanFromMetadata(payment.metadata || {});
    if (!meta) throw new HttpsError('failed-precondition', 'خطة الدفع غير معروفة في سجل ميسر.');

    const amount = paymentAmountMinor(payment);
    const currency = normalizeCurrency(payment.currency || meta.chargeCurrency);

    if (meta.planId === 'payment_link') {
        if (!meta.paymentLinkId) {
            throw new HttpsError('failed-precondition', 'رابط الدفع مفقود في بيانات ميسر.');
        }
        if (currency !== 'SAR') {
            throw new HttpsError('failed-precondition', 'عملة رابط الدفع غير مدعومة.');
        }
        await verifyPaymentLinkAmount(meta.paymentLinkId, amount);
    } else if (!planChargeMatches(meta.planId, amount, currency)) {
        throw new HttpsError('failed-precondition', 'مبلغ العملية لا يطابق الخطة في ميسر.');
    }

    const result = await recordVerifiedPayment({
        uid,
        email,
        moyasarPaymentId: paymentId,
        planId: meta.planId,
        amountHalalas: amount,
        chargeCurrency: currency,
        paymentLinkId: meta.paymentLinkId,
        moyasarPayload: payment,
    });

    await writeAudit('payment_verified', {
        uid,
        paymentId,
        planId: meta.planId,
        amountHalalas: amount,
        duplicate: result.duplicate,
    });

    return {
        ok: true,
        paymentDocId: result.paymentDocId,
        planId: meta.planId,
        amountHalalas: amount,
        chargeCurrency: currency,
        duplicate: result.duplicate,
    };
}

exports.verifyMoyasarPayment = onCall(
    {
        region: 'us-central1',
        secrets: [moyasarSecret],
        enforceAppCheck: false,
        cors: ['https://raddad.sa', 'https://www.raddad.sa', 'https://raddad-sa.web.app'],
    },
    async (request) => {
        if (!request.auth?.uid) {
            throw new HttpsError('unauthenticated', 'سجّل الدخول قبل تسجيل الدفع.');
        }

        const paymentId = String(request.data?.paymentId || '').trim();
        if (!/^[a-zA-Z0-9_-]{9,80}$/.test(paymentId)) {
            throw new HttpsError('invalid-argument', 'رقم عملية ميسر غير صالح.');
        }

        const secretKey = moyasarSecret.value();
        if (!secretKey || !secretKey.startsWith('sk_')) {
            throw new HttpsError('failed-precondition', 'التحقق من السيرفر غير مُعدّ بعد (مفتاح ميسر السري).');
        }

        await assertRateLimit(request.auth.uid);

        try {
            return await verifyAndRecordForUser(
                request.auth.uid,
                request.auth.token.email || '',
                paymentId,
                secretKey
            );
        } catch (err) {
            if (err instanceof HttpsError) throw err;
            await writeAudit('payment_verify_failed', {
                uid: request.auth.uid,
                paymentId,
                code: String(err?.message || err),
            });
            throw new HttpsError('internal', 'تعذر التحقق من الدفع. تواصل مع الدعم إن تم الخصم.');
        }
    }
);

exports.moyasarWebhook = onRequest(
    {
        region: 'us-central1',
        secrets: [moyasarSecret, webhookSecret],
        cors: false,
    },
    async (req, res) => {
        if (req.method !== 'POST') {
            res.status(405).send('Method Not Allowed');
            return;
        }

        const expected = webhookSecret.value();
        const given =
            req.get('x-raddad-webhook-token') ||
            req.get('x-webhook-secret') ||
            req.query?.token ||
            '';
        if (!expected || given !== expected) {
            res.status(401).send('Unauthorized');
            return;
        }

        const payload = req.body?.data || req.body?.payment || req.body;
        const paymentId = String(payload?.id || '').trim();
        if (!paymentId) {
            res.status(400).send('Bad Request');
            return;
        }

        const secretKey = moyasarSecret.value();
        if (!secretKey) {
            res.status(503).send('Not configured');
            return;
        }

        try {
            const payment = await fetchMoyasarPayment(paymentId, secretKey);
            assertPaymentPaid(payment);
            await writeAudit('webhook_payment_paid', {
                paymentId,
                status: payment.status,
                metadata: payment.metadata || {},
            });
            res.status(200).json({ received: true });
        } catch (err) {
            await writeAudit('webhook_failed', { paymentId, error: String(err?.message || err) });
            res.status(422).json({ received: false });
        }
    }
);