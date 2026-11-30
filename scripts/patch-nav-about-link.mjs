import fs from 'node:fs';
import path from 'node:path';

const OLD = /<div class="nav-dropdown" data-nav-dropdown>[\s\S]*?<\/div>\s*\n\s*<\/div>/m;

const NEW = `<div class="nav-dropdown" data-nav-dropdown>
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
            </div>`;

const ABOUT_ACTIVE = `<div class="nav-dropdown is-active" data-nav-dropdown>
                    <button type="button" class="nav-dropdown__toggle is-active" aria-expanded="false" aria-controls="nav-about-menu" data-nav-about-toggle>
                        من نحن
                    </button>`;

const ABOUT_NEW_ACTIVE = `<div class="nav-dropdown is-active" data-nav-dropdown>
                <div class="nav-dropdown__head">
                    <a href="/about.html" class="nav-dropdown__page is-active" aria-current="page">من نحن</a>
                    <button type="button" class="nav-dropdown__caret" aria-expanded="false" aria-controls="nav-about-menu" data-nav-about-toggle aria-label="أقسام من نحن">
                        <span class="nav-dropdown__caret-icon" aria-hidden="true"></span>
                    </button>
                </div>`;

const ROOT = process.cwd();
const htmlFiles = [];

function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
        if (name === 'node_modules' || name === '.git') continue;
        const abs = path.join(dir, name);
        const st = fs.statSync(abs);
        if (st.isDirectory()) walk(abs);
        else if (name.endsWith('.html')) htmlFiles.push(abs);
    }
}

walk(ROOT);

let n = 0;
for (const abs of htmlFiles) {
    if (abs.includes(`${path.sep}.next${path.sep}`) || abs.includes(`${path.sep}out${path.sep}_next`)) continue;
    let html = fs.readFileSync(abs, 'utf8');
    const prev = html;
    if (html.includes(ABOUT_ACTIVE.split('\n')[0].slice(0, 20)) || html.includes('nav-dropdown__toggle')) {
        if (html.includes('nav-dropdown is-active')) {
            html = html.replace(
                /<div class="nav-dropdown is-active" data-nav-dropdown>[\s\S]*?<div class="nav-dropdown__menu"/,
                `${ABOUT_NEW_ACTIVE}
                <div class="nav-dropdown__menu"`,
            );
        } else {
            html = html.replace(OLD, NEW);
        }
    }
    if (html !== prev) {
        fs.writeFileSync(abs, html);
        console.log('patched:', path.relative(ROOT, abs));
        n += 1;
    }
}
console.log('total', n);