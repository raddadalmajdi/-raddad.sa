import { doc, getDoc } from 'firebase/firestore';
import { initFirebase } from './firebase/init.js';

const EXPIRED_HTML = `
<style>
  .demo-expired-overlay{position:fixed;inset:0;z-index:999999;background:#0a0a0a;color:#fff;
    display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:"Segoe UI",Tahoma,"Noto Sans Arabic",sans-serif;}
  .demo-expired-overlay h1{font-size:1.35rem;margin-bottom:8px;}
  .demo-expired-overlay p{color:#a3a3a3;font-size:0.95rem;}
</style>
<div class="demo-expired-overlay" role="alert">
  <div>
    <h1>انتهى الرابط</h1>
    <p>هذا النموذج التجريبي لم يعد متاحاً. تواصل مع فريق رّداد لتجديده.</p>
  </div>
</div>
`;

function slugFromPage() {
    const fromAttr = document.documentElement.getAttribute('data-demo-slug');
    if (fromAttr) return fromAttr.trim();
    const m = window.location.pathname.match(/^\/demo\/([^/]+)\/?$/i);
    return m ? decodeURIComponent(m[1]) : '';
}

async function gate() {
    const slug = slugFromPage();
    if (!slug) return;

    const firebase = initFirebase();
    if (!firebase) return;

    try {
        const snap = await getDoc(doc(firebase.db, 'demoLinks', slug));
        if (!snap.exists()) return;
        const data = snap.data();
        const expiresAt = data.expiresAt;
        const ms = expiresAt?.toMillis?.() ?? 0;
        if (!ms || Date.now() <= ms) return;

        document.documentElement.innerHTML = EXPIRED_HTML;
    } catch (err) {
        console.warn('demo expiry gate', err);
    }
}

void gate();