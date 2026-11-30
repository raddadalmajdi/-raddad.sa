/**
 * إضافة قائمة «من نحن» المنسدلة قبل «تواصل» في صفحات ذات التنقل المختصر.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const DROPDOWN = `                <div class="nav-dropdown" data-nav-dropdown>
                    <div class="nav-dropdown__head">
                        <a href="/about.html" class="nav-dropdown__page">من نحن</a>
                        <button type="button" class="nav-dropdown__caret" aria-expanded="false" aria-controls="nav-about-menu" data-nav-about-toggle aria-label="أقسام من نحن">
                            <span class="nav-dropdown__caret-icon" aria-hidden="true"></span>
                        </button>
                    </div>
                    <div class="nav-dropdown__menu" id="nav-about-menu" role="group" aria-label="أقسام من نحن">
                        <a href="/about.html#about-intro">نبذة عن رداد</a>
                        <a href="/about.html#about-freelance">شهادة العمل الحر</a>
                        <a href="/about.html#about-badges">صور التوثيق والاعتماد</a>
                    </div>
                </div>
`;

const files = [
    'pricing.html',
    'work.html',
    'contact.html',
    'services.html',
    'request.html',
    'process.html',
    'login.html',
    'client.html',
    'admin.html',
    'refund.html',
    'terms.html',
    'privacy.html',
    'terms/index.html',
    'privacy/index.html',
];

for (const file of files) {
    const abs = path.join(ROOT, file);
    if (!fs.existsSync(abs)) continue;
    let html = fs.readFileSync(abs, 'utf8');
    if (html.includes('data-nav-dropdown')) {
        console.log('skip (already has dropdown):', file);
        continue;
    }
    const marker = '<a href="/contact.html">تواصل</a>';
    if (!html.includes(marker)) {
        console.log('skip (no contact link):', file);
        continue;
    }
    html = html.replace(marker, `${DROPDOWN}\n                ${marker}`);
    html = html.replace(
        /<a href="\/about\.html">التوثيق والاعتماد<\/a>/g,
        '<a href="/about.html">من نحن</a>',
    );
    fs.writeFileSync(abs, html);
    console.log('updated:', file);
}