const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

const PHRASE_MAP = [
    ['تريند الجهراء', 'trend-al-jahra'],
    ['تريند', 'trend'],
    ['الجهراء', 'al-jahra'],
];

const CHAR_MAP = {
    ا: 'a',
    أ: 'a',
    إ: 'i',
    آ: 'a',
    ب: 'b',
    ت: 't',
    ث: 'th',
    ج: 'j',
    ح: 'h',
    خ: 'kh',
    د: 'd',
    ذ: 'dh',
    ر: 'r',
    ز: 'z',
    س: 's',
    ش: 'sh',
    ص: 's',
    ض: 'd',
    ط: 't',
    ظ: 'z',
    ع: 'a',
    غ: 'gh',
    ف: 'f',
    ق: 'q',
    ك: 'k',
    ل: 'l',
    م: 'm',
    ن: 'n',
    ه: 'h',
    و: 'w',
    ي: 'y',
    ة: 'h',
    ى: 'a',
    ئ: 'y',
    ء: '',
    ؤ: 'w',
    لا: 'la',
    ' ': '-',
    '_': '-',
};

export function transliterateArabic(text) {
    let s = String(text || '').trim().toLowerCase();
    for (const [phrase, slugPart] of PHRASE_MAP) {
        s = s.replace(new RegExp(phrase, 'g'), slugPart);
    }
    s = s.replace(/ال([تثجحخدذرزسشصضطظعغفقكلمنهوىي])/g, 'al-$1');
    s = s.replace(/لا/g, 'la');
    let out = '';
    for (const ch of s) {
        if (CHAR_MAP[ch] !== undefined) {
            out += CHAR_MAP[ch];
            continue;
        }
        if (/[a-z0-9-]/.test(ch)) {
            out += ch;
        }
    }
    return out
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48);
}

/** قاعدة slug من اسم العميل (مثال: trend-al-jahra) */
export function clientSlugBase(clientName, fallbackFromPath = '') {
    const fromName = transliterateArabic(clientName);
    if (fromName.length >= 2) return fromName;
    const fromPath = String(fallbackFromPath || '')
        .replace(/^docs\//, '')
        .replace(/\/index\.html$/, '')
        .replace(/[^a-z0-9-]+/gi, '-')
        .toLowerCase();
    return fromPath || 'demo';
}

export function nextSlugFromExisting(base, existingSlugs) {
    const prefix = `${base}-`;
    let max = 0;
    for (const slug of existingSlugs) {
        if (slug === base) {
            max = Math.max(max, 0);
            continue;
        }
        if (!slug.startsWith(prefix)) continue;
        const tail = slug.slice(prefix.length);
        const n = parseInt(tail, 10);
        if (Number.isFinite(n)) max = Math.max(max, n);
    }
    return `${base}-${max + 1}`;
}

export function formatArabicDate(date) {
    if (!date) return '—';
    const d = date instanceof Date ? date : date.toDate?.() || new Date(date);
    return d.toLocaleDateString('ar-KW', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        calendar: 'gregory',
    });
}

export function formatArabicDigits(str) {
    return String(str).replace(/\d/g, (d) => ARABIC_DIGITS[d] || d);
}