import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TAG = '<script src="/js/platform-guard.js" defer></script>';
const SKIP = ['node_modules', '.next', 'out', 'js-built', 'functions'];

function walk(dir, out = []) {
    for (const name of fs.readdirSync(dir)) {
        if (SKIP.some((s) => name === s || name.startsWith('.'))) continue;
        const abs = path.join(dir, name);
        if (fs.statSync(abs).isDirectory()) walk(abs, out);
        else if (name.endsWith('.html')) out.push(abs);
    }
    return out;
}

let n = 0;
for (const abs of walk(ROOT)) {
    if (abs.includes(`${path.sep}store-services-next${path.sep}`)) continue;
    let html = fs.readFileSync(abs, 'utf8');
    if (html.includes('platform-guard.js')) continue;
    if (!html.includes('</body>')) continue;
    html = html.replace('</body>', `    ${TAG}\n</body>`);
    fs.writeFileSync(abs, html);
    console.log('guard:', path.relative(ROOT, abs));
    n += 1;
}
console.log('total', n);