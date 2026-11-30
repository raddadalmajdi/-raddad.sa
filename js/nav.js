function normalizePath(pathname) {
    if (!pathname || pathname === '/index.html') {
        return '/';
    }
    const trimmed = pathname.replace(/\/index\.html$/, '');
    if (trimmed === '') {
        return '/';
    }
    return trimmed.endsWith('/') ? trimmed : trimmed;
}

function setupNavDropdowns(panel) {
    panel.querySelectorAll('[data-nav-dropdown]').forEach((wrap) => {
        const btn = wrap.querySelector('[data-nav-about-toggle]');
        if (!btn) return;

        btn.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const open = wrap.classList.toggle('is-open');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            panel.querySelectorAll('[data-nav-dropdown].is-open').forEach((other) => {
                if (other !== wrap) {
                    other.classList.remove('is-open');
                    const otherBtn = other.querySelector('[data-nav-about-toggle]');
                    if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                }
            });
        });

        wrap.querySelectorAll('.nav-dropdown__menu a').forEach((link) => {
            link.addEventListener('click', () => {
                wrap.classList.remove('is-open');
                btn.setAttribute('aria-expanded', 'false');
            });
        });
    });

    document.addEventListener('click', (event) => {
        const target = event.target;
        if (!(target instanceof Node)) return;
        panel.querySelectorAll('[data-nav-dropdown].is-open').forEach((wrap) => {
            if (!wrap.contains(target)) {
                wrap.classList.remove('is-open');
                const btn = wrap.querySelector('[data-nav-about-toggle]');
                if (btn) btn.setAttribute('aria-expanded', 'false');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.nav-toggle');
    const panel = document.querySelector('.nav-panel');
    if (!toggle || !panel) return;

    setupNavDropdowns(panel);

    const closeMenu = () => {
        panel.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', (event) => {
        event.preventDefault();
        const open = panel.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', (event) => {
        if (!panel.classList.contains('is-open')) return;
        const target = event.target;
        if (target instanceof Node && !panel.contains(target) && !toggle.contains(target)) {
            closeMenu();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeMenu();
        }
    });

    const currentPath = normalizePath(window.location.pathname);

    panel.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);

        let linkPath = '/';
        try {
            linkPath = normalizePath(new URL(link.href, window.location.origin).pathname);
        } catch {
            linkPath = normalizePath(link.getAttribute('href') || '/');
        }

        if (linkPath === currentPath) {
            link.classList.add('is-active');
        }
    });

    if (currentPath === '/about.html' || currentPath === '/about') {
        const aboutDropdown = panel.querySelector('[data-nav-dropdown]');
        const aboutBtn = panel.querySelector('[data-nav-about-toggle]');
        if (aboutDropdown) aboutDropdown.classList.add('is-active');
        if (aboutBtn) aboutBtn.classList.add('is-active');
    }
});
