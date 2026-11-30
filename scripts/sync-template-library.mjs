import { cp, mkdir, readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const root = process.cwd();
const docsDir = join(root, 'docs');
const outRoot = join(root, 'template-library');

async function syncDir(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const ent of entries) {
        const src = join(dir, ent.name);
        if (ent.isDirectory()) {
            await syncDir(src);
            continue;
        }
        if (ent.name !== 'index.html') continue;
        const rel = src.slice(docsDir.length + 1);
        const dest = join(outRoot, rel);
        await mkdir(dirname(dest), { recursive: true });
        await cp(src, dest);
    }
}

try {
    await stat(docsDir);
    await syncDir(docsDir);
} catch {
    // docs missing — ok
}