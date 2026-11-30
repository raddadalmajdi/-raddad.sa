import { doc, getDoc } from 'firebase/firestore';
import { initFirebase } from './firebase/init.js';

const EXPIRED_HTML = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>انتهى الرابط</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0a0a;color:#fff;
      font-family:"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif;text-align:center;padding:24px;}
    h1{font-size:1.35rem;margin-bottom:8px;}
    p{color:#a3a3a3;}
  </style>
</head>
<body>
  <div>
    <h1>انتهى الرابط</h1>
    <p>هذا النموذج التجريبي لم يعد متاحاً. تواصل مع فريق رّداد لتجديده.</p>
  </div>
</body>
</html>`;

function slugFromPath() {
    const m = window.location.pathname.match(/^\/demo\/([^/]+)\/?$/i);
    return m ? decodeURIComponent(m[1]) : '';
}

async function boot() {
    const slug = slugFromPath();
    if (!slug) {
        document.body.innerHTML = '<p style="font-family:sans-serif;text-align:center;padding:24px;">الرابط غير صالح.</p>';
        return;
    }

    const firebase = initFirebase();
    if (!firebase) {
        document.body.innerHTML = '<p style="font-family:sans-serif;text-align:center;padding:24px;">تعذر التحميل.</p>';
        return;
    }

    const snap = await getDoc(doc(firebase.db, 'demoLinks', slug));
    if (!snap.exists()) {
        document.body.innerHTML = '<p style="font-family:sans-serif;text-align:center;padding:24px;">النموذج غير موجود.</p>';
        return;
    }

    const data = snap.data();
    const ms = data.expiresAt?.toMillis?.() ?? 0;
    if (!ms || Date.now() > ms) {
        document.open();
        document.write(EXPIRED_HTML);
        document.close();
        return;
    }

    const html = String(data.htmlContent || '').trim();
    if (!html) {
        window.location.replace(`/demo/${encodeURIComponent(slug)}/`);
        return;
    }

    document.open();
    document.write(html);
    document.close();
}

boot().catch(() => {
    document.body.innerHTML = '<p style="font-family:sans-serif;text-align:center;padding:24px;">تعذر عرض النموذج.</p>';
});