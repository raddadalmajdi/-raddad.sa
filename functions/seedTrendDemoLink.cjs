const admin = require('firebase-admin');

if (!admin.apps.length) {
    admin.initializeApp({ projectId: 'raddad-sa' });
}

const db = admin.firestore();
const slug = 'trend-al-jahra-1';
const expiresAt = admin.firestore.Timestamp.fromDate(
    new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
);

async function main() {
    const ref = db.collection('demoLinks').doc(slug);
    const snap = await ref.get();
    if (snap.exists) {
        console.log('Seed already exists:', slug);
        return;
    }
    await ref.set({
        clientName: 'تريند الجهراء',
        projectName: 'تطبيق تريند الجهراء - بيع شراء تثمين للهواتف',
        slug,
        url: `https://raddad.sa/demo/${slug}`,
        sourcePath: 'docs/trend-al-jahra/index.html',
        htmlContent: '',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        expiresAt,
        status: 'نشط',
    });
    console.log('Seeded demoLinks/', slug);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});