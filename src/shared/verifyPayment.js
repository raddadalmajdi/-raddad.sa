import { getFunctions, httpsCallable } from 'firebase/functions';

const REGION = 'us-central1';

export async function verifyMoyasarPaymentServer(app, paymentId) {
    const id = String(paymentId || '').trim();
    if (!id) {
        throw new Error('رقم العملية مفقود.');
    }
    const functions = getFunctions(app, REGION);
    const call = httpsCallable(functions, 'verifyMoyasarPayment');
    const { data } = await call({ paymentId: id });
    return data;
}