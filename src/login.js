import {
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    OAuthProvider,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { initFirebase, isAdminEmail, prepareAuthPersistence } from './firebase/init.js';
import { assertPasswordStrength, sanitizeEmail, sanitizePlainText } from './shared/inputSanitize.js';
import {
    authErrorMessage,
    firestoreErrorMessage,
    setFormSubmitting,
    showFormMessage,
    withRequestTimeout,
} from './shared/ui.js';
import { SESSION_IDLE_MS } from './shared/sessionIdle.js';

/** Services ID في Apple Developer — يجب أن يطابق إعدادات Firebase > Apple */
const APPLE_SERVICES_ID = 'sa.raddad.web';

function activateTab(root, panelId) {
    if (!root || !panelId) return;
    const tabs = root.querySelectorAll('[data-tab-target]');
    const panels = root.querySelectorAll('[data-tab-panel]');
    tabs.forEach((item) => {
        item.classList.toggle('is-active', item.getAttribute('data-tab-target') === panelId);
    });
    panels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.id === panelId);
    });
}

function setupTabs(root) {
    const tabs = root.querySelectorAll('[data-tab-target]');
    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            activateTab(root, tab.getAttribute('data-tab-target'));
        });
    });
    document.querySelectorAll('[data-tab-jump]').forEach((jump) => {
        jump.addEventListener('click', () => {
            const target = jump.getAttribute('data-tab-jump');
            activateTab(root, target);
        });
    });
    const params = new URLSearchParams(window.location.search);
    const hash = String(window.location.hash || '').replace(/^#/, '');
    if (params.get('tab') === 'register' || hash === 'register') {
        activateTab(root, 'tab-register');
    }
}

function redirectAfterLogin(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (isAdminEmail(normalized)) {
        window.location.replace('/admin.html');
        return;
    }
    window.location.replace('/client.html');
}

function showTimeoutNotice(status) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reason') !== 'timeout' || !status) return;
    status.textContent =
        'انتهت جلستك لعدم النشاط (10 دقائق). سجّل الدخول مرة أخرى للمتابعة.';
    status.className = 'status-banner status-banner--warn';
}

function resolveUserEmail(user) {
    const direct = String(user?.email || '').trim();
    if (direct) return direct;
    const fromProvider = (user?.providerData || []).map((p) => p.email).find(Boolean);
    return String(fromProvider || '').trim();
}

function resolveUserDisplayName(user, email) {
    const fromProfile = String(user?.displayName || '').trim();
    if (fromProfile) return fromProfile;
    const fromProvider = (user?.providerData || [])
        .map((p) => p.displayName)
        .find((name) => name && String(name).trim());
    if (fromProvider) return String(fromProvider).trim();
    const local = String(email || '').split('@')[0];
    return local || 'عميل';
}

function sanitizePhotoUrl(url) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return '';
    if (!/^https:\/\//i.test(trimmed)) return '';
    return trimmed.slice(0, 500);
}

/**
 * عند أول دخول (OAuth أو غيره): إنشاء مستند العميل. إن وُجد مسبقًا لا تغيير.
 */
async function ensureClientProfile(db, user) {
    if (!user?.uid) return;

    const emailRaw = resolveUserEmail(user);
    if (!emailRaw) {
        throw new Error('لم يُرجع المزوّد بريدًا إلكترونيًا. فعّل مشاركة البريد في Apple أو Google.');
    }

    const email = sanitizeEmail(emailRaw);
    const ref = doc(db, 'clients', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) return;

    const name = sanitizePlainText(resolveUserDisplayName(user, email), 120);
    const photoURL = sanitizePhotoUrl(user.photoURL);

    await setDoc(ref, {
        name,
        email,
        phone: '',
        company: '',
        photoURL,
        createdAt: serverTimestamp(),
    });
}

function buildGoogleProvider() {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    provider.setCustomParameters({ prompt: 'select_account' });
    return provider;
}

function buildAppleProvider() {
    const provider = new OAuthProvider('apple.com');
    provider.addScope('email');
    provider.addScope('name');
    provider.setCustomParameters({
        locale: 'ar',
    });
    return provider;
}

async function boot() {
    const firebase = initFirebase();
    const status = document.querySelector('[data-config-status]');

    if (!firebase) {
        if (status) {
            status.textContent = 'يرجى إعداد js/firebase-config.js قبل استخدام تسجيل الدخول.';
            status.className = 'status-banner status-banner--warn';
        }
        return;
    }

    try {
        await prepareAuthPersistence(firebase.auth);
    } catch (error) {
        console.warn('Auth persistence', error);
    }

    showTimeoutNotice(status);

    const { auth, db } = firebase;
    const registerForm = document.getElementById('register-form');
    const loginForm = document.getElementById('login-form');
    const forgotForm = document.getElementById('forgot-form');
    const forgotToggle = document.querySelector('[data-forgot-toggle]');
    const forgotPanel = document.querySelector('[data-forgot-panel]');
    const oauthMessage = document.querySelector('[data-oauth-message]');

    if (status && !new URLSearchParams(window.location.search).get('reason')) {
        status.textContent =
            'سجّل الدخول أو أنشئ حسابًا للوصول إلى تذاكر الدعم. الجلسة تنتهي تلقائيًا بعد 10 دقائق بدون نشاط.';
        status.className = 'status-banner status-banner--ok';
    }

    function showOauthMessage(message, type) {
        if (!oauthMessage) return;
        oauthMessage.textContent = message;
        oauthMessage.className = 'form-message oauth-panel__message ' + (type || 'info');
        oauthMessage.hidden = false;
    }

    function setOauthBusy(busy) {
        document.querySelectorAll('[data-oauth]').forEach((btn) => {
            btn.disabled = busy;
            btn.setAttribute('aria-busy', busy ? 'true' : 'false');
        });
    }

    let handlingAuthRedirect = false;

    onAuthStateChanged(auth, async (user) => {
        if (!user) return;
        if (handlingAuthRedirect) return;
        handlingAuthRedirect = true;
        try {
            await withRequestTimeout(ensureClientProfile(db, user), 20000);
            const email = resolveUserEmail(user);
            redirectAfterLogin(email);
        } catch (error) {
            handlingAuthRedirect = false;
            console.error('ensureClientProfile', error);
            showOauthMessage(firestoreErrorMessage(error) || error.message, 'error');
            if (status) {
                status.textContent = firestoreErrorMessage(error) || error.message;
                status.className = 'status-banner status-banner--warn';
            }
        }
    });

    document.querySelectorAll('[data-oauth]').forEach((button) => {
        button.addEventListener('click', async () => {
            const kind = button.getAttribute('data-oauth');
            const provider =
                kind === 'apple' ? buildAppleProvider() : kind === 'google' ? buildGoogleProvider() : null;
            if (!provider) return;

            showOauthMessage('', 'info');
            if (oauthMessage) oauthMessage.hidden = true;
            setOauthBusy(true);
            try {
                await withRequestTimeout(signInWithPopup(auth, provider), 90000);
                showOauthMessage('تم إنشاء الحساب / تسجيل الدخول. جارٍ تحويلك…', 'success');
            } catch (error) {
                showOauthMessage(authErrorMessage(error), 'error');
            } finally {
                setOauthBusy(false);
            }
        });
    });

    forgotToggle?.addEventListener('click', () => {
        if (!forgotPanel) return;
        const open = forgotPanel.hidden;
        forgotPanel.hidden = !open;
        forgotToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    forgotForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const data = new FormData(forgotForm);
        const email = String(data.get('email') || '').trim().toLowerCase();
        if (!email) {
            showFormMessage(forgotForm, 'أدخل بريدك الإلكتروني.', 'error');
            return;
        }
        setFormSubmitting(forgotForm, true);
        try {
            await withRequestTimeout(sendPasswordResetEmail(auth, email));
            showFormMessage(
                forgotForm,
                'أُرسل رابط إعادة تعيين كلمة المرور إلى بريدك. راجع البريد الوارد أو الرسائل غير المرغوبة.',
                'success'
            );
        } catch (error) {
            showFormMessage(forgotForm, authErrorMessage(error), 'error');
        } finally {
            setFormSubmitting(forgotForm, false);
        }
    });

    registerForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const data = new FormData(registerForm);
        let name;
        let email;
        let phone;
        let company;
        const password = String(data.get('password') || '');

        try {
            name = sanitizePlainText(data.get('name'), 120);
            email = sanitizeEmail(data.get('email'));
            phone = sanitizePlainText(data.get('phone'), 24);
            company = sanitizePlainText(data.get('company'), 120);
            assertPasswordStrength(password);
        } catch (error) {
            showFormMessage(registerForm, error.message || 'تحقق من الحقول.', 'error');
            return;
        }

        if (!name || !phone) {
            showFormMessage(registerForm, 'يرجى تعبئة الحقول المطلوبة.', 'error');
            return;
        }

        if (isAdminEmail(email)) {
            showFormMessage(
                registerForm,
                'بريد الأدمن مخصّص للوحة الإدارة. استخدم بريد عميل آخر للتسجيل.',
                'error'
            );
            return;
        }

        setFormSubmitting(registerForm, true);
        try {
            const cred = await withRequestTimeout(
                createUserWithEmailAndPassword(auth, email, password)
            );
            await withRequestTimeout(updateProfile(cred.user, { displayName: name }));
            await withRequestTimeout(
                setDoc(doc(db, 'clients', cred.user.uid), {
                    name,
                    email,
                    phone,
                    company,
                    photoURL: '',
                    createdAt: serverTimestamp(),
                })
            );
            showFormMessage(registerForm, 'تم إنشاء الحساب بنجاح. جارٍ تحويلك...', 'success');
            redirectAfterLogin(email);
        } catch (error) {
            showFormMessage(registerForm, authErrorMessage(error), 'error');
        } finally {
            setFormSubmitting(registerForm, false);
        }
    });

    loginForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const data = new FormData(loginForm);
        const email = String(data.get('email') || '').trim();
        const password = String(data.get('password') || '');

        if (!email || !password) {
            showFormMessage(loginForm, 'يرجى إدخال البريد وكلمة المرور.', 'error');
            return;
        }

        setFormSubmitting(loginForm, true);
        try {
            await withRequestTimeout(signInWithEmailAndPassword(auth, email, password));
            showFormMessage(loginForm, 'تم تسجيل الدخول. جارٍ تحويلك...', 'success');
            redirectAfterLogin(email);
        } catch (error) {
            showFormMessage(loginForm, authErrorMessage(error), 'error');
        } finally {
            setFormSubmitting(loginForm, false);
        }
    });

    document.querySelectorAll('[data-tabs]').forEach((root) => setupTabs(root));

    const idleNote = document.querySelector('[data-session-idle-note]');
    if (idleNote) {
        idleNote.textContent = `مدة الجلسة: ${SESSION_IDLE_MS / 60000} دقائق بدون نشاط ثم يُطلب الدخول مجددًا.`;
    }

}

boot().catch(console.error);