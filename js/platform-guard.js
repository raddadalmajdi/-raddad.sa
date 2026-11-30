/**
 * حماية عامة للواجهة — لا أسرار، فقط سلوك آمن في المتصفح.
 */
(function () {
    function hardenExternalLinks() {
        document.querySelectorAll('a[href]').forEach((a) => {
            const href = a.getAttribute('href') || '';
            if (href.startsWith('http://') || href.startsWith('https://')) {
                try {
                    const u = new URL(href, window.location.origin);
                    if (u.origin !== window.location.origin && !a.getAttribute('rel')?.includes('noopener')) {
                        a.setAttribute('rel', 'noopener noreferrer');
                        if (!a.getAttribute('target')) {
                            a.setAttribute('target', '_blank');
                        }
                    }
                } catch {
                    /* ignore */
                }
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hardenExternalLinks);
    } else {
        hardenExternalLinks();
    }
})();