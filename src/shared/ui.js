export function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function showFormMessage(form, message, type) {
    const box = form.querySelector('.form-message');
    if (!box) return;
    box.textContent = message;
    box.className = 'form-message ' + (type || 'info');
    box.hidden = false;
}

/** تعطيل زر الإرسال ومنع النقر المزدوج أثناء الطلب */
export function setFormSubmitting(form, submitting, busyLabel = 'جاري…') {
    const btn = form?.querySelector('button[type="submit"]');
    if (!btn) return;
    if (submitting) {
        if (!btn.dataset.labelDefault) btn.dataset.labelDefault = btn.textContent || '';
        btn.disabled = true;
        btn.setAttribute('aria-busy', 'true');
        btn.textContent = busyLabel;
        return;
    }
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
    btn.textContent = btn.dataset.labelDefault || btn.textContent;
}

/** مهلة للطلبات: رسالة عربية عند تجاوز المدة */
export async function withRequestTimeout(promise, ms = 10000) {
    let timer;
    const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('انتهت المهلة. حاول مرة أخرى.')), ms);
    });
    try {
        return await Promise.race([promise, timeout]);
    } finally {
        clearTimeout(timer);
    }
}

export function authErrorMessage(error) {
    const code = error && error.code ? error.code : '';
    const map = {
        'auth/email-already-in-use': 'هذا البريد مستخدم مسبقًا.',
        'auth/invalid-email': 'البريد الإلكتروني غير صالح.',
        'auth/weak-password': 'كلمة المرور ضعيفة. استخدم 6 أحرف على الأقل.',
        'auth/user-not-found': 'لا يوجد حساب بهذا البريد.',
        'auth/wrong-password': 'كلمة المرور غير صحيحة.',
        'auth/invalid-credential': 'بيانات الدخول غير صحيحة.',
        'auth/invalid-login-credentials': 'البريد أو كلمة المرور غير صحيحة.',
        'auth/too-many-requests': 'محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة.',
        'auth/network-request-failed': 'تعذر الاتصال. تحقق من الإنترنت أو أعد المحاولة.',
        'auth/missing-email': 'أدخل البريد الإلكتروني.',
        'auth/unauthorized-domain': 'النطاق غير مسموح. أضف raddad.sa في Firebase > Authentication > Authorized domains.',
        'auth/popup-closed-by-user': 'أُغلق نافذة تسجيل الدخول. أعد المحاولة.',
        'auth/popup-blocked': 'المتصفح منع النافذة المنبثقة. اسمح بالنوافذ المنبثقة لهذا الموقع.',
        'auth/cancelled-popup-request': 'جاري تسجيل الدخول بالفعل. انتظر ثم أعد المحاولة.',
        'auth/account-exists-with-different-credential':
            'يوجد حساب بنفس البريد بطريقة دخول أخرى. استخدم البريد وكلمة المرور أو نفس المزوّد السابق.',
        'auth/operation-not-allowed': 'مزوّد تسجيل الدخول غير مفعّل في Firebase Console.',
        'auth/webkit-persistence-error':
            'Safari لم يحفظ الجلسة. عطّل التصفح الخاص أو اسمح بالتخزين للموقع ثم أعد المحاولة.',
    };
    return map[code] || error.message || 'حدث خطأ غير متوقع.';
}

export function firestoreErrorMessage(error) {
    const code = error && error.code ? error.code : '';
    const map = {
        'permission-denied':
            'تعذر حفظ التذكرة (صلاحيات Firestore). حدّث الصفحة وأعد المحاولة، أو تواصل مع الدعم.',
        'unavailable': 'الخدمة غير متاحة مؤقتًا. أعد المحاولة بعد قليل.',
    };
    return map[code] || authErrorMessage(error);
}

export function formatDate(value) {
    if (!value) return '';
    if (typeof value.toDate === 'function') {
        return value.toDate().toLocaleString('ar-KW');
    }
    return String(value);
}

export function priorityLabel(value) {
    if (value === 'high') return 'عاجل';
    if (value === 'low') return 'منخفض';
    return 'عادي';
}

export function statusLabel(value) {
    if (value === 'in_progress') return 'قيد التنفيذ';
    if (value === 'closed') return 'مغلقة';
    return 'مفتوحة';
}
