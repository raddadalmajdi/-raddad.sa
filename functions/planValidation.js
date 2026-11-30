/** يجب أن يطابق firestore.rules و src/shared/paymentPlans.js */
const KNOWN_PLAN_IDS = new Set([
    'consultation',
    'maintenance',
    'deposit',
    'beni_ghanem_basic',
    'beni_ghanem_vip',
    'beni_ghanem_invite',
    'eysalk_monthly',
    'quuq_ai_monthly',
    'store_basic',
    'store_growth',
    'store_growth_monthly',
    'store_menu_qr',
    'store_full',
    'store_full_monthly',
    'payment_link',
]);

function planChargeMatches(planId, amount, currency) {
    if (!Number.isInteger(amount) || amount <= 0) return false;
    const map = {
        consultation: { c: 'SAR', a: 50000 },
        maintenance: { c: 'SAR', a: 150000 },
        eysalk_monthly: { c: 'SAR', a: 29900 },
        quuq_ai_monthly: { c: 'SAR', a: 29900 },
        store_basic: { c: 'SAR', a: 149900 },
        store_growth: { c: 'SAR', a: 349900 },
        store_growth_monthly: { c: 'SAR', a: 24900 },
        store_menu_qr: { c: 'SAR', a: 29900 },
        store_full: { c: 'SAR', a: 799900 },
        store_full_monthly: { c: 'SAR', a: 39900 },
        beni_ghanem_basic: { c: 'KWD', a: 30000 },
        beni_ghanem_invite: { c: 'KWD', a: 30000 },
        beni_ghanem_vip: { c: 'KWD', a: 50000 },
    };
    if (planId === 'deposit') {
        return currency === 'SAR' && amount >= 500000 && amount <= 50000000;
    }
    const row = map[planId];
    if (!row) return false;
    return currency === row.c && amount === row.a;
}

function normalizeCurrency(raw) {
    const c = String(raw || 'SAR').toUpperCase();
    return c === 'KWD' ? 'KWD' : 'SAR';
}

function resolvePlanFromMetadata(metadata) {
    const planId = String(metadata?.plan_id || metadata?.planId || '').trim();
    if (!KNOWN_PLAN_IDS.has(planId)) return null;
    const chargeCurrency = normalizeCurrency(metadata?.charge_currency || metadata?.chargeCurrency);
    const paymentLinkId = String(metadata?.payment_link_id || metadata?.paymentLinkId || '').trim();
    return { planId, chargeCurrency, paymentLinkId: paymentLinkId || null };
}

module.exports = {
    KNOWN_PLAN_IDS,
    planChargeMatches,
    normalizeCurrency,
    resolvePlanFromMetadata,
};