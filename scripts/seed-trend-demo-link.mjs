import { initializeApp, applicationDefault, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

function initAdmin() {
    if (getApps().length) return;
    const saPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (saPath && existsSync(saPath)) {
        initializeApp({ credential: cert(JSON.parse(readFileSync(saPath, 'utf8'))) });
        return;
    }
    try {
        initializeApp({ credential: applicationDefault(), projectId: 'raddad-sa' });
    } catch {
        initializeApp({ projectId: 'raddad-sa' });
    }
}

initAdmin();
const db = getFirestore();
const slug = 'trend-al-jahra-1';
const expiresAt = Timestamp.fromDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));

const ref = db.collection('demoLinks').doc(slug);
const snap = await ref.get();
if (snap.exists) {
    console.log('Seed already exists:', slug);
    process.exit(0);
}

await ref.set({
    clientName: 'تريند الجهراء',
    projectName: 'تطبيق تريند الجهراء - بيع شراء تثمين للهواتف',
    slug,
    url: `https://raddad.sa/demo/${slug}`,
    sourcePath: 'docs/trend-al-jahra/index.html',
    htmlContent: '',
    createdAt: Timestamp.now(),
    expiresAt,
    status: 'نشط',
});
console.log('Seeded demoLinks/', slug);