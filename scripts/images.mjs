// Génère les images optimisées du site.
// Source : images/**/*.jpg|jpeg|png  →  public/**/<nom>-480.webp, -960.webp, -1600.webp
// Une image plus petite qu'une taille cible garde sa taille d'origine (pas d'agrandissement).
// Usage : npm run images
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'images';
const OUT = 'public';
export const WIDTHS = [480, 960, 1600];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (/\.(jpe?g|png)$/i.test(entry.name)) yield full;
  }
}

let count = 0;
let before = 0;
let after = 0;
for await (const file of walk(SRC)) {
  const rel = path.relative(SRC, file);
  const base = path.join(OUT, rel.replace(/\.(jpe?g|png)$/i, ''));
  await mkdir(path.dirname(base), { recursive: true });
  before += (await stat(file)).size;
  for (const w of WIDTHS) {
    const out = `${base}-${w}.webp`;
    await sharp(file).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(out);
    if (w === 960) after += (await stat(out)).size;
  }
  count++;
  console.log(`✓ ${rel}`);
}
console.log(`\n${count} image(s) traitée(s). Poids moyen à 960 px : ${Math.round(after / count / 1024)} Ko (originaux : ${Math.round(before / count / 1024)} Ko).`);
