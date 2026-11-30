import { onAuthStateChanged } from 'firebase/auth';
import { initFirebase } from './firebase/init.js';
import {
    formatChargeAmount,
    getPlan,
    getPlanCurrency,
    resolvePlanChargeMinor,
} from './shared/paymentPlans.js';
import { fetchPaymentLinkPublic } from './shared/paymentLinks.js';
import { recordMoyasarPayment } from './shared/payments.js';
import { escapeHtml } from './shared/ui.js';

const MOYASAR_ID_RE = /^[a-zA-Z0-9_-]{9,80}$/;

function expectedChargeMinor(planId, plan, amountParam, storedAmount) {
    if (planId === 'payment_link') {
        return Number(storedAmount) || 0;
    }
    if (!plan) return 0;
    if (plan.customAmount) {
        try {
            const sar = Number(storedAmount) / 100;
            return resolvePlanChargeMinor(plan, String(sar));
        } catch {
            return 0;
        }
    }
    if (plan.currency === 'KWD') {
        return plan.amountMinor;
    }
    return plan.amountHalalas;
}

async function chargeMatchesIntent(db, { planId, plan, amountMinor, chargeCurrency, linkId }) {
    if (!Number.isFinite(amountMinor) || amountMinor <= 0) return false;
    if (planId === 'payment_link') {
        if (!linkId) return false;
        const link = await fetchPaymentLinkPublic(db, linkId);
        return Boolean(link && link.amountHalalas === amountMinor && chargeCurrency === 'SAR');
    }
    if (!plan) return false;
    const expectedCurrency = getPlanCurrency(plan);
    if (chargeCurrency !== expectedCurrency) return false;
    const expected = expectedChargeMinor(planId, plan, null, amountMinor);
    return expected === amountMinor;
}

function boot() {
    const params = new URLSearchParams(window.location.search);
    const rawId = params.get('id') || params.get('payment_id') || params.get('paymentId') || '';
    const paymentId = MOYASAR_ID_RE.test(rawId) ? rawId : '';
    const planId = String(params.get('plan') || sessionStorage.getItem('raddad_pay_plan') || '').trim();
    const linkId = String(params.get('link') || sessionStorage.getItem('raddad_pay_link_id') || '').trim();
    const linkTitle = sessionStorage.getItem('raddad_pay_link_title') || '';
    const amountMinor = Number(sessionStorage.getItem('raddad_pay_amount') || 0);
    const chargeCurrency = sessionStorage.getItem('raddad_pay_currency') || 'SAR';
    const plan = planId === 'payment_link' ? null : getPlan(planId);
    const displayCurrency = plan ? getPlanCurrency(plan) : chargeCurrency;

    const statusEl = document.getElementById('pay-success-status');
    const detailEl = document.getElementById('pay-success-detail');

    if (!paymentId) {
        if (statusEl) {
            statusEl.textContent = 'لم نستلم رقم عملية صالحاً من بوابة الدفع. إن تم الخصم تواصل معنا فوراً.';
            statusEl.className = 'status-banner status-banner--warn';
        }
        return;
    }

    if (statusEl) {
        statusEl.textContent = 'تم استلام تأكيد الدفع من البوابة — شكراً لك.';
        statusEl.className = 'status-banner status-banner--ok';
    }
    if (detailEl) {
        const serviceLine =
            planId === 'payment_link' && linkTitle
                ? `<p><strong>الخدمة:</strong> ${escapeHtml(linkTitle)}</p>`
                : plan
                  ? `<p><strong>الخدمة:</strong> ${escapeHtml(plan.title)}</p>`
                  : '';
        detailEl.innerHTML = `
            <p><strong>رقم العملية:</strong> ${escapeHtml(paymentId)}</p>
            ${serviceLine}
            ${amountMinor ? `<p><strong>المبلغ:</strong> ${escapeHtml(formatChargeAmount(amountMinor, displayCurrency))}</p>` : ''}
            ${
                displayCurrency === 'KWD'
                    ? '<p class="muted">التسوية لحساب التاجر في ميسر تتم بالريال السعودي وفق سياسة ميسر للعملات.</p>'
                    : ''
            }
            <p class="muted">شكراً — سنتواصل معك عند الحاجة.</p>`;
    }

    const firebase = initFirebase();
    if (!firebase) return;

    const { auth, db } = firebase;

    onAuthStateChanged(auth, async (user) => {
        if (!user || !paymentId || !planId || !amountMinor) return;
        const storageKey = `raddad_recorded_${paymentId}`;
        if (sessionStorage.getItem(storageKey)) return;

        const ok = await chargeMatchesIntent(db, {
            planId,
            plan,
            amountMinor,
            chargeCurrency: displayCurrency,
            linkId,
        });
        if (!ok) {
            console.warn('recordMoyasarPayment: charge mismatch');
            return;
        }

        try {
            await recordMoyasarPayment(db, user, {
                moyasarPaymentId: paymentId,
                planId,
                amountHalalas: amountMinor,
                chargeCurrency: displayCurrency,
                paymentLinkId: planId === 'payment_link' ? linkId : undefined,
            });
            sessionStorage.setItem(storageKey, '1');
        } catch (error) {
            console.warn('recordMoyasarPayment', error);
        }
    });
}

boot();