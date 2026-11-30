import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const docsDir = join(root, 'docs');

function walkHtmlIndexes(dir, parts = []) {
    const entries = readdirSync(dir);
    const found = [];
    for (const name of entries) {
        if (name.startsWith('.')) continue;
        const full = join(dir, name);
        const st = statSync(full);
        if (st.isDirectory()) {
            found.push(...walkHtmlIndexes(full, [...parts, name]));
            continue;
        }
        if (name !== 'index.html') continue;
        const id = parts.join('/') || name.replace('.html', '');
        const relId = id || 'root';
        found.push({
            id: relId.split('/').pop(),
            label: relId,
            sourcePath: `docs/${parts.join('/')}/index.html`.replace('docs//', 'docs/'),
            fetchPath: `/template-library/${parts.join('/')}/index.html`.replace(/\/\/+/g, '/'),
        });
    }
    return found;
}

const templates = existsSync(docsDir) ? walkHtmlIndexes(docsDir) : [];
const manifest = {
    generatedAt: new Date().toISOString(),
    templates,
};
writeFileSync(join(root, 'demo-templates.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');