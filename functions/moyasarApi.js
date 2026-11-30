const PAID_STATUSES = new Set(['paid', 'captured', 'authorized']);

async function fetchMoyasarPayment(paymentId, secretKey) {
    const id = String(paymentId || '').trim();
    if (!/^[a-zA-Z0-9_-]{8,80}$/.test(id)) {
        throw new Error('invalid_payment_id');
    }
    const token = Buffer.from(`${secretKey}:`).toString('base64');
    const response = await fetch(`https://api.moyasar.com/v1/payments/${encodeURIComponent(id)}`, {
        method: 'GET',
        headers: {
            Authorization: `Basic ${token}`,
            Accept: 'application/json',
        },
    });
    if (response.status === 404) {
        throw new Error('payment_not_found');
    }
    if (!response.ok) {
        throw new Error(`moyasar_http_${response.status}`);
    }
    const body = await response.json();
    return body;
}

function assertPaymentPaid(payment) {
    const status = String(payment?.status || '').toLowerCase();
    if (!PAID_STATUSES.has(status)) {
        throw new Error('payment_not_paid');
    }
}

function paymentAmountMinor(payment) {
    const amount = Number(payment?.amount);
    if (!Number.isFinite(amount)) throw new Error('payment_amount_invalid');
    return Math.round(amount);
}

module.exports = {
    fetchMoyasarPayment,
    assertPaymentPaid,
    paymentAmountMinor,
    PAID_STATUSES,
};