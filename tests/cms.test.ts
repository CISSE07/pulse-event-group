import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { canAccess } from '../src/server/auth/permissions';
import { encodePhoto } from '../src/modules/cms/images';
import { checkArea, fields, ContentError, maxBytes } from '../src/modules/cms/model';

test('réserve la gestion du site aux administrateurs', () => {
  for (const section of ['photos','faq'] as const) {
    assert.ok(canAccess('admin',section));
    assert.equal(canAccess('commercial',section),false);
    assert.equal(canAccess('operations',section),false);
  }
  assert.throws(() => checkArea('autre'),ContentError);
});

test('valide les textes et exige une description pour les images', () => {
  const data = new FormData();
  data.set('title',' Quelle durée ? ');
  data.set('body','  ');
  assert.throws(() => fields(data,'hero'),ContentError);
  data.set('body','Deux heures');
  assert.equal(fields(data,'faq').title,'Quelle durée ?');
  data.set('body','a'.repeat(301));
  assert.throws(() => fields(data,'gallery'), ContentError);
  assert.equal(fields(data,'faq').body.length,301);
});

test('convertit une photo en WebP sans conserver les métadonnées EXIF', async () => {
  const source = await readFile('public/hero/table.jpg');
  const output = await encodePhoto(new File([new Uint8Array(source)], 'photo.jpg'));
  const info = await sharp(output).metadata();
  assert.equal(info.format,'webp');
  assert.equal(info.exif,undefined);
  assert.ok(info.width <= 2000 && info.height <= 2000);
});

test('refuse les faux JPEG, les SVG et les fichiers trop lourds', async () => {
  for (const bytes of ['texte','<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',new Uint8Array(maxBytes+1)]) {
    await assert.rejects(encodePhoto(new File([bytes], 'image.jpg', {type:'image/jpeg'})), ContentError);
  }
});
