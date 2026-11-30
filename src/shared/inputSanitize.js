const CTRL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** نص آمن للحقول — بدون تحكم أو HTML */
export function sanitizePlainText(value, maxLen = 5000) {
    let s = String(value ?? '')
        .replace(CTRL_RE, '')
        .replace(/<[^>]*>/g, '')
        .trim();
    if (s.length > maxLen) {
        s = s.slice(0, maxLen);
    }
    return s;
}

export function sanitizeEmail(value) {
    const s = sanitizePlainText(value, 200).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) {
        throw new Error('البريد الإلكتروني غير صالح.');
    }
    return s;
}

export function sanitizePhone(value) {
    const s = sanitizePlainText(value, 24).replace(/[^\d+\s-]/g, '');
    return s.slice(0, 24);
}

const PLATFORMS = new Set(['iOS', 'Android', 'iOS + Android', 'Web']);

export function sanitizePlatform(value) {
    const s = sanitizePlainText(value, 40);
    if (!s) return 'غير محدد';
    return PLATFORMS.has(s) ? s : 'غير محدد';
}

export function sanitizeIdeaPayload(raw) {
    return {
        name: sanitizePlainText(raw.name, 120),
        email: sanitizeEmail(raw.email),
        phone: sanitizePhone(raw.phone),
        app_name: sanitizePlainText(raw.app_name, 120),
        platform: sanitizePlatform(raw.platform),
        budget: sanitizePlainText(raw.budget, 80),
        timeline: sanitizePlainText(raw.timeline, 80),
        description: sanitizePlainText(raw.description, 8000),
    };
}

export function sanitizeTicketFields({ title, body, priority }) {
    const t = sanitizePlainText(title, 200);
    const b = sanitizePlainText(body, 5000);
    const p = ['low', 'normal', 'high'].includes(priority) ? priority : 'normal';
    if (t.length < 2) throw new Error('عنوان التذكرة قصير جداً.');
    if (b.length < 1) throw new Error('اكتب تفاصيل الطلب.');
    return { title: t, body: b, priority: p };
}

export function isHoneypotTripped(value) {
    return Boolean(String(value || '').trim());
}

export function assertPasswordStrength(password) {
    const s = String(password || '');
    if (s.length < 8) {
        throw new Error('كلمة المرور 8 أحرف على الأقل، مع حرف ورقم.');
    }
    if (!/[A-Za-z\u0600-\u06FF]/.test(s) || !/\d/.test(s)) {
        throw new Error('كلمة المرور يجب أن تحتوي حرفاً ورقماً على الأقل.');
    }
}