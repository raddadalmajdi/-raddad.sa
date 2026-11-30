import {
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    Timestamp,
    updateDoc,
} from 'firebase/firestore';

const COLLECTION = 'demoLinks';
const DEMO_TTL_DAYS = 14;
const SITE = 'https://raddad.sa';

export function demoPublicUrl(slug) {
    return `${SITE}/demo/${encodeURIComponent(slug)}`;
}

export function expiresAtFromNow(days = DEMO_TTL_DAYS) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return Timestamp.fromDate(d);
}

export function isDemoExpired(expiresAt, now = Date.now()) {
    if (!expiresAt) return true;
    const ms = expiresAt.toMillis?.() ?? new Date(expiresAt).getTime();
    return now > ms;
}

export function demoStatusLabel(expiresAt, now = Date.now()) {
    return isDemoExpired(expiresAt, now) ? 'منتهي' : 'نشط';
}

export async function fetchAllDemoLinks(db) {
    const q = query(collection(db, COLLECTION), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createDemoLink(db, { slug, clientName, projectName, sourcePath, htmlContent }) {
    const ref = doc(db, COLLECTION, slug);
    const existing = await getDoc(ref);
    if (existing.exists()) {
        throw new Error('المعرّف مستخدم مسبقاً. غيّر اسم العميل أو احذف السجل القديم.');
    }
    const expiresAt = expiresAtFromNow();
    await setDoc(ref, {
        clientName: String(clientName || '').trim(),
        projectName: String(projectName || '').trim(),
        slug,
        url: demoPublicUrl(slug),
        sourcePath: String(sourcePath || ''),
        htmlContent: String(htmlContent || ''),
        createdAt: serverTimestamp(),
        expiresAt,
        status: 'نشط',
    });
    const saved = await getDoc(ref);
    return { id: slug, ...saved.data() };
}

export async function renewDemoLink(db, slug) {
    const ref = doc(db, COLLECTION, slug);
    const expiresAt = expiresAtFromNow();
    await updateDoc(ref, {
        expiresAt,
        status: 'نشط',
    });
}

export async function deleteDemoLink(db, slug) {
    await deleteDoc(doc(db, COLLECTION, slug));
}

export async function ensureTrendAlJahraSeed(db) {
    const slug = 'trend-al-jahra-1';
    const ref = doc(db, COLLECTION, slug);
    const snap = await getDoc(ref);
    if (snap.exists()) return null;
    const expiresAt = expiresAtFromNow();
    await setDoc(ref, {
        clientName: 'تريند الجهراء',
        projectName: 'تطبيق تريند الجهراء - بيع شراء تثمين للهواتف',
        slug,
        url: demoPublicUrl(slug),
        sourcePath: 'docs/trend-al-jahra/index.html',
        htmlContent: '',
        createdAt: serverTimestamp(),
        expiresAt,
        status: 'نشط',
    });
    return slug;
}