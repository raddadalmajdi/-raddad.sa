import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { initFirebase, isAdminEmail, prepareAuthPersistence } from './firebase/init.js';
import { renderContractHtml } from './shared/contractTemplates.js';
import { watchIdleSession } from './shared/sessionIdle.js';
import { authErrorMessage, showFormMessage } from './shared/ui.js';

function defaultContractNumber() {
    const now = new Date();
    const y = now.getFullYear();
    const seq = String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
    return `RD-${y}-${seq}`;
}

function defaultContractDate() {
    return new Date().toLocaleDateString('ar-KW', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}

function readFields(form) {
    const data = new FormData(form);
    return {
        clientName: String(data.get('clientName') || ''),
        clientCompany: String(data.get('clientCompany') || ''),
        clientPhone: String(data.get('clientPhone') || ''),
        totalPrice: String(data.get('totalPrice') || ''),
        duration: String(data.get('duration') || ''),
        contractNumber: String(data.get('contractNumber') || ''),
        contractDate: String(data.get('contractDate') || ''),
    };
}

function getSelectedType(root) {
    const active = root.querySelector('[data-contract-type].is-active');
    return active?.getAttribute('data-contract-type') || 'development';
}

async function boot() {
    const firebase = initFirebase();
    const status = document.querySelector('[data-config-status]');
    const loginPanel = document.querySelector('[data-admin-login]');
    const workspace = document.querySelector('[data-contracts-workspace]');
    const loginForm = document.getElementById('admin-login-form');
    const fieldsForm = document.getElementById('contract-fields-form');
    const preview = document.querySelector('[data-contract-preview]');
    const typeBar = document.querySelector('[data-contract-types]');

    if (!firebase) {
        if (status) {
            status.textContent = 'يرجى إعداد js/firebase-config.js.';
            status.className = 'status-banner status-banner--warn';
        }
        return;
    }

    const { auth } = firebase;
    let stopIdleWatch = null;
    let currentType = 'development';

    try {
        await prepareAuthPersistence(auth);
    } catch (error) {
        console.warn('Auth persistence', error);
    }

    function renderPreview() {
        if (!preview || !fieldsForm) return;
        const fields = readFields(fieldsForm);
        preview.innerHTML = renderContractHtml(currentType, fields);
    }

    function setContractType(type) {
        currentType = type;
        typeBar?.querySelectorAll('[data-contract-type]').forEach((btn) => {
            const on = btn.getAttribute('data-contract-type') === type;
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        renderPreview();
    }

    typeBar?.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-contract-type]');
        if (!btn) return;
        setContractType(btn.getAttribute('data-contract-type'));
    });

    fieldsForm?.addEventListener('input', renderPreview);
    fieldsForm?.addEventListener('change', renderPreview);

    document.querySelector('[data-contract-print]')?.addEventListener('click', () => {
        window.print();
    });

    document.querySelector('[data-logout]')?.addEventListener('click', async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error(error);
        }
    });

    const contractNumberInput = fieldsForm?.querySelector('[name="contractNumber"]');
    const contractDateInput = fieldsForm?.querySelector('[name="contractDate"]');
    if (contractNumberInput && !contractNumberInput.value) {
        contractNumberInput.value = defaultContractNumber();
    }
    if (contractDateInput && !contractDateInput.value) {
        contractDateInput.value = defaultContractDate();
    }

    function showAdminWorkspace(user) {
        loginPanel.hidden = true;
        workspace.hidden = false;
        if (status) {
            status.textContent = `مسجل كأدمن: ${user.email}`;
            status.className = 'status-banner status-banner--ok';
        }
        renderPreview();
        stopIdleWatch = watchIdleSession(auth, {
            onTimeout: () => {
                window.location.replace('/admin-contracts.html?reason=timeout');
            },
        });
    }

    function showLogin(user) {
        workspace.hidden = true;
        loginPanel.hidden = false;
        if (status && !user) {
            status.textContent = 'دخول الأدمن مطلوب لصفحة العقود.';
            status.className = 'status-banner status-banner--warn';
        }
        if (user && !isAdminEmail(user.email)) {
            showFormMessage(
                loginForm,
                'حساب عميل غير مصرح. استخدم بريد الأدمن.',
                'error'
            );
        }
    }

    onAuthStateChanged(auth, (user) => {
        if (stopIdleWatch) {
            stopIdleWatch();
            stopIdleWatch = null;
        }
        if (user && isAdminEmail(user.email)) {
            showAdminWorkspace(user);
            return;
        }
        showLogin(user);
    });

    async function performLogin() {
        if (!loginForm) return;
        const data = new FormData(loginForm);
        const email = String(data.get('email') || '').trim().toLowerCase();
        const password = String(data.get('password') || '');
        if (!isAdminEmail(email)) {
            showFormMessage(loginForm, 'بريد غير مصرح كأدمن.', 'error');
            return;
        }
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error) {
            showFormMessage(loginForm, authErrorMessage(error), 'error');
        }
    }

    loginForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        void performLogin();
    });
    document.getElementById('admin-login-btn')?.addEventListener('click', () => {
        void performLogin();
    });

    setContractType('development');
}

boot().catch(console.error);