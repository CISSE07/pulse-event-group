// Génère les icônes PNG/ICO à partir de public/favicon.svg. Usage : node scripts/favicons.mjs
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = await readFile('public/favicon.svg');
const png = (size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer();

await writeFile('public/apple-touch-icon.png', await sharp(svg, { density: 384 }).resize(180, 180).flatten({ background: '#0B1F3A' }).png().toBuffer());
await writeFile('public/icon-512.png', await png(512));

// favicon.ico avec des images PNG 16, 32 et 48 px (format ICO moderne).
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt16LE(1, e + 4);
  header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
await writeFile('public/favicon.ico', Buffer.concat([header, ...images]));
console.log('Icônes générées.');
