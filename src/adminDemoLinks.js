import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { initFirebase, isAdminEmail, prepareAuthPersistence } from './firebase/init.js';
import { watchIdleSession } from './shared/sessionIdle.js';
import {
    clientSlugBase,
    formatArabicDate,
    nextSlugFromExisting,
} from './shared/demoSlug.js';
import {
    createDemoLink,
    deleteDemoLink,
    demoPublicUrl,
    demoStatusLabel,
    ensureTrendAlJahraSeed,
    fetchAllDemoLinks,
    renewDemoLink,
} from './shared/demoLinks.js';
import { escapeHtml, authErrorMessage, showFormMessage } from './shared/ui.js';

function showToast(message) {
    let el = document.querySelector('[data-demo-toast]');
    if (!el) {
        el = document.createElement('div');
        el.className = 'demo-links-toast';
        el.setAttribute('data-demo-toast', '');
        el.setAttribute('role', 'status');
        document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => el.classList.remove('is-visible'), 2600);
}

function renderTable(container, rows) {
    if (!container) return;
    const now = Date.now();
    if (!rows.length) {
        container.innerHTML = '<p class="muted">لا توجد نماذج بعد. أضف نموذجاً جديداً.</p>';
        return;
    }

    const body = rows
        .map((row) => {
            const status = demoStatusLabel(row.expiresAt, now);
            const statusClass = status === 'نشط' ? 'demo-status--active' : 'demo-status--expired';
            const url = row.url || demoPublicUrl(row.slug);
            const created = formatArabicDate(row.createdAt);
            return `<tr>
        <td>${escapeHtml(row.clientName || '')}</td>
        <td>${escapeHtml(row.projectName || '')}</td>
        <td><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a></td>
        <td>${escapeHtml(created)}</td>
        <td><span class="demo-status ${statusClass}">${status}</span></td>
        <td class="demo-links-actions">
          <button type="button" class="btn-secondary btn-sm" data-copy-demo="${escapeHtml(row.slug)}">نسخ الرابط</button>
          <a class="btn-secondary btn-sm" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">فتح الرابط</a>
          <button type="button" class="btn-secondary btn-sm" data-renew-demo="${escapeHtml(row.slug)}">تجديد (+14)</button>
          <button type="button" class="btn-logout btn-sm" data-delete-demo="${escapeHtml(row.slug)}">حذف</button>
        </td>
      </tr>`;
        })
        .join('');

    container.innerHTML = `
    <div class="demo-links-table-wrap">
      <table class="demo-links-table">
        <thead>
          <tr>
            <th>اسم العميل</th>
            <th>اسم المشروع</th>
            <th>رابط النموذج</th>
            <th>تاريخ التصميم</th>
            <th>الحالة</th>
            <th>إجراءات</th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;
}

async function loadTemplates() {
    const res = await fetch('/demo-templates.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('تعذر تحميل قائمة النماذج.');
    const data = await res.json();
    return Array.isArray(data.templates) ? data.templates : [];
}

async function boot() {
    const firebase = initFirebase();
    const status = document.querySelector('[data-config-status]');
    const loginPanel = document.querySelector('[data-admin-login]');
    const workspace = document.querySelector('[data-demo-workspace]');
    const loginForm = document.getElementById('admin-login-form');
    const tableHost = document.querySelector('[data-demo-links-table]');
    const modal = document.querySelector('[data-demo-modal]');
    const createForm = document.getElementById('demo-create-form');
    const templateSelect = document.getElementById('demo-template-select');

    if (!firebase) {
        if (status) {
            status.textContent = 'يرجى إعداد js/firebase-config.js.';
            status.className = 'status-banner status-banner--warn';
        }
        return;
    }

    const { auth, db } = firebase;
    let stopIdleWatch = null;
    let demoRows = [];
    let templates = [];

    try {
        await prepareAuthPersistence(auth);
    } catch (error) {
        console.warn('Auth persistence', error);
    }

    try {
        templates = await loadTemplates();
        if (templateSelect) {
            templateSelect.innerHTML = [
                '<option value="">اختر ملف النموذج…</option>',
                ...templates.map(
                    (t) =>
                        `<option value="${escapeHtml(t.sourcePath)}" data-fetch="${escapeHtml(t.fetchPath)}">${escapeHtml(t.label || t.id)}</option>`
                ),
            ].join('');
        }
    } catch (error) {
        if (status) {
            status.textContent = error.message;
            status.className = 'status-banner status-banner--warn';
        }
    }

    async function refreshTable() {
        demoRows = await fetchAllDemoLinks(db);
        renderTable(tableHost, demoRows);
    }

    function showWorkspace(user) {
        loginPanel.hidden = true;
        workspace.hidden = false;
        if (status) {
            status.textContent = `مسجل كأدمن: ${user.email}`;
            status.className = 'status-banner status-banner--ok';
        }
        stopIdleWatch = watchIdleSession(auth, {
            onTimeout: () => {
                window.location.replace('/admin-demo-links.html?reason=timeout');
            },
        });
        void (async () => {
            try {
                await ensureTrendAlJahraSeed(db);
                await refreshTable();
            } catch (err) {
                console.error(err);
            }
        })();
    }

    function showLogin(user) {
        workspace.hidden = true;
        loginPanel.hidden = false;
        if (status && !user) {
            status.textContent = 'دخول الأدمن مطلوب.';
            status.className = 'status-banner status-banner--warn';
        }
        if (user && !isAdminEmail(user.email)) {
            showFormMessage(loginForm, 'حساب عميل غير مصرح. استخدم بريد الأدمن.', 'error');
        }
    }

    onAuthStateChanged(auth, (user) => {
        if (stopIdleWatch) {
            stopIdleWatch();
            stopIdleWatch = null;
        }
        if (user && isAdminEmail(user.email)) {
            showWorkspace(user);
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
    document.getElementById('admin-login-btn')?.addEventListener('click', () => void performLogin());
    document.querySelector('[data-logout]')?.addEventListener('click', () => void signOut(auth));

    document.querySelector('[data-demo-open-create]')?.addEventListener('click', () => {
        if (modal) modal.hidden = false;
    });
    document.querySelector('[data-demo-close-modal]')?.addEventListener('click', () => {
        if (modal) modal.hidden = true;
    });

    createForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(createForm);
        const clientName = String(fd.get('clientName') || '').trim();
        const projectName = String(fd.get('projectName') || '').trim();
        const sourcePath = String(fd.get('sourcePath') || templateSelect?.value || '').trim();
        if (!clientName || !projectName || !sourcePath) {
            showFormMessage(createForm, 'أكمل الحقول واختر النموذج.', 'error');
            return;
        }

        const opt = templateSelect?.selectedOptions?.[0];
        const fetchPath = opt?.getAttribute('data-fetch') || '';
        if (!fetchPath) {
            showFormMessage(createForm, 'اختر ملف نموذج صالحاً.', 'error');
            return;
        }

        try {
            const res = await fetch(fetchPath, { cache: 'no-cache' });
            if (!res.ok) throw new Error('تعذر قراءة ملف النموذج.');
            const htmlContent = await res.text();
            const base = clientSlugBase(clientName, sourcePath);
            const slugs = demoRows.map((r) => r.slug).filter(Boolean);
            const slug = nextSlugFromExisting(base, slugs);

            await createDemoLink(db, {
                slug,
                clientName,
                projectName,
                sourcePath,
                htmlContent,
            });
            showFormMessage(createForm, `تم الإنشاء: ${demoPublicUrl(slug)}`, 'success');
            createForm.reset();
            if (modal) modal.hidden = true;
            await refreshTable();
        } catch (error) {
            showFormMessage(createForm, error.message || 'تعذر إنشاء النموذج.', 'error');
        }
    });

    tableHost?.addEventListener('click', async (event) => {
        const copyBtn = event.target.closest('[data-copy-demo]');
        const renewBtn = event.target.closest('[data-renew-demo]');
        const deleteBtn = event.target.closest('[data-delete-demo]');
        if (!auth.currentUser || !isAdminEmail(auth.currentUser.email)) return;

        if (copyBtn) {
            const slug = copyBtn.getAttribute('data-copy-demo');
            const row = demoRows.find((r) => r.slug === slug);
            const url = row?.url || demoPublicUrl(slug);
            try {
                await navigator.clipboard.writeText(url);
                showToast('تم النسخ - أرسله للعميل الآن');
            } catch {
                window.prompt('انسخ الرابط:', url);
            }
            return;
        }

        if (renewBtn) {
            const slug = renewBtn.getAttribute('data-renew-demo');
            if (!slug) return;
            try {
                await renewDemoLink(db, slug);
                showToast('تم التجديد 14 يوماً');
                await refreshTable();
            } catch (error) {
                showToast(error.message || 'تعذر التجديد');
            }
            return;
        }

        if (deleteBtn) {
            const slug = deleteBtn.getAttribute('data-delete-demo');
            if (!slug || !window.confirm('حذف هذا النموذج من القائمة؟')) return;
            try {
                await deleteDemoLink(db, slug);
                await refreshTable();
            } catch (error) {
                showToast(error.message || 'تعذر الحذف');
            }
        }
    });
}

boot().catch(console.error);