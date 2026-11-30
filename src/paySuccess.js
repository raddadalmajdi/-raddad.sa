import { onAuthStateChanged } from 'firebase/auth';
import { initFirebase } from './firebase/init.js';
import {
    formatChargeAmount,
    getPlan,
    getPlanCurrency,
} from './shared/paymentPlans.js';
import { verifyMoyasarPaymentServer } from './shared/verifyPayment.js';
import { escapeHtml } from './shared/ui.js';

const MOYASAR_ID_RE = /^[a-zA-Z0-9_-]{9,80}$/;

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
    const verifyEl = document.getElementById('pay-success-verify');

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
            ${amountMinor ? `<p><strong>المبلغ (مرجع):</strong> ${escapeHtml(formatChargeAmount(amountMinor, displayCurrency))}</p>` : ''}
            ${
                displayCurrency === 'KWD'
                    ? '<p class="muted">التسوية لحساب التاجر في ميسر تتم بالريال السعودي وفق سياسة ميسر للعملات.</p>'
                    : ''
            }
            <p class="muted" id="pay-verify-hint">جارٍ التحقق الآمن من العملية عبر السيرفر…</p>`;
    }

    const firebase = initFirebase();
    if (!firebase) return;

    const { auth, app } = firebase;

    onAuthStateChanged(auth, async (user) => {
        if (!user || !paymentId) {
            if (verifyEl) {
                verifyEl.textContent = 'سجّل الدخول لربط الدفعة بحسابك وتسجيلها بأمان.';
            }
            return;
        }

        const storageKey = `raddad_recorded_${paymentId}`;
        if (sessionStorage.getItem(storageKey)) {
            const hint = document.getElementById('pay-verify-hint');
            if (hint) hint.textContent = 'تم تسجيل العملية مسبقاً في حسابك.';
            return;
        }

        try {
            const result = await verifyMoyasarPaymentServer(app, paymentId);
            sessionStorage.setItem(storageKey, '1');
            const hint = document.getElementById('pay-verify-hint');
            if (hint) {
                hint.textContent = result?.duplicate
                    ? 'العملية مسجّلة مسبقاً — لا حاجة لإجراء آخر.'
                    : 'تم التحقق من الدفع عبر ميسر وتسجيله في حسابك بأمان.';
                hint.className = 'muted status-banner--ok';
            }
        } catch (error) {
            console.warn('verifyMoyasarPaymentServer', error);
            const hint = document.getElementById('pay-verify-hint');
            const code = error?.code || '';
            let msg =
                'تعذر التحقق الآمن الآن. إن تم الخصم احفظ رقم العملية وتواصل معنا — الدفع يظهر في لوحة ميسر.';
            if (code === 'functions/failed-precondition') {
                msg =
                    'التحقق من السيرفر قيد الإعداد (مفتاح ميسر السري). احفظ رقم العملية وسنسجّلها يدوياً.';
            } else if (code === 'functions/unauthenticated') {
                msg = 'سجّل الدخول ثم أعد فتح هذه الصفحة لربط الدفعة.';
            }
            if (hint) {
                hint.textContent = msg;
                hint.className = 'muted status-banner--warn';
            }
        }
    });
}

boot();