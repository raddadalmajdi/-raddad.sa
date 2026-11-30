import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const nav = fs.readFileSync(path.join(root, 'partials/nav.html'), 'utf8').trim();
const headerRe = /<header class="site-nav">[\s\S]*?<\/header>/;

const skip = new Set(['admin.html', 'admin-contracts.html']);

const files = fs
    .readdirSync(root)
    .filter((name) => name.endsWith('.html') && !skip.has(name));

let updated = 0;
for (const file of files) {
    const filePath = path.join(root, file);
    const html = fs.readFileSync(filePath, 'utf8');
    if (!headerRe.test(html)) continue;
    const next = html.replace(headerRe, nav);
    if (next !== html) {
        fs.writeFileSync(filePath, next, 'utf8');
        updated += 1;
        console.log('nav sync:', file);
    }
}

console.log(`تم تحديث ${updated} صفحة.`);