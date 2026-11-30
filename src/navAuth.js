import { onAuthStateChanged } from 'firebase/auth';
import { initFirebase, isAdminEmail } from './firebase/init.js';

function updateNavLinks(user) {
    const client =
        document.querySelector('[data-nav-client]') || document.querySelector('[data-nav-auth]');
    const admin = document.querySelector('[data-nav-admin]');

    if (client) {
        if (!user) {
            client.href = '/login.html?tab=register';
            client.textContent = 'إنشاء حساب';
        } else if (isAdminEmail(user.email)) {
            client.href = '/client.html';
            client.textContent = 'بوابة العملاء';
        } else {
            client.href = '/client.html';
            client.textContent = 'حسابي';
        }
        client.removeAttribute('aria-current');
    }

    if (admin) {
        admin.href = '/admin.html';
        if (user && isAdminEmail(user.email)) {
            admin.textContent = 'لوحة الأدمن';
            admin.classList.add('is-active');
        } else {
            admin.textContent = 'دخول الأدمن';
            admin.classList.remove('is-active');
        }
    }
}

function boot() {
    const firebase = initFirebase();
    if (!firebase) return;
    onAuthStateChanged(firebase.auth, updateNavLinks);
}

boot().catch(console.error);