/**
 * Copia limpia de archivos estáticos de producción hacia `www/` para Capacitor.
 * Mantiene HTML, CSS y JS puros sin duplicar node_modules, android/, docs/ ni scripts.
 */

import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const outDir = path.join(rootDir, 'www');

const FILES_TO_COPY = ['index.html', 'manifest.json', 'sw.js'];
const DIRS_TO_COPY = ['assets', 'css', 'js'];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of FILES_TO_COPY) {
  const src = path.join(rootDir, file);
  const dest = path.join(outDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
}

for (const dir of DIRS_TO_COPY) {
  const srcDir = path.join(rootDir, dir);
  const destDir = path.join(outDir, dir);
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, destDir, { recursive: true });
  }
}

console.log(`Build web preparado en: ${outDir}`);
