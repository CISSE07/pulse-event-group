import 'server-only';
import { cache } from 'react';
import { randomUUID } from 'node:crypto';
import { query, execute } from '@/server/database/query';
import { databaseConfigured } from '@/server/database/pool';
import { transaction } from '@/server/database/transaction';
import { audit } from '@/server/security/audit-log';
import { FAQ, GALLERY_EVENTS, HERO_SLIDES } from '@/data';
import { ContentError, fields, type Area, type Entry } from './model';
import { encodePhoto } from './images';

const columns = 'id,area,slug,title,body,image_path,sort_order,published,revision';

export function listEntries(area: Area) {
  return query<Entry>(`SELECT ${columns} FROM site_content WHERE area=? ORDER BY sort_order,id`, [area]);
}

export const publicContent = cache(async () => {
  if (!databaseConfigured()) return { gallery: GALLERY_EVENTS, slides: HERO_SLIDES, faq: FAQ };
  const rows = await query<Entry>(`SELECT ${columns} FROM site_content WHERE published=1 ORDER BY sort_order,id`);
  const gallery = rows.filter(r => r.area === 'gallery').map(r => ({
    slug: r.slug, cat: r.title, alt: r.body, image: r.image_path!,
  }));
  const slides = rows.filter(r => r.area === 'hero').map((r,i) => ({
    num: String(i+1).padStart(2,'0'), cat: r.title, image: r.image_path!, alt: r.body,
  }));
  const faq = rows.filter(r => r.area === 'faq').map(r => ({ q: r.title, a: r.body }));
  return { gallery, slides, faq };
});

const labels = {
  add: 'Ajout', edit: 'Modification', toggle: 'Visibilité', remove: 'Suppression',
  up: 'Remontée', down: 'Descente',
};

export async function changeEntry(area: Area, form: FormData, actor: number) {
  const operation = form.get('operation');
  if (typeof operation !== 'string' || !Object.hasOwn(labels,operation)) throw new ContentError('Opération invalide.');
  const input = operation === 'add' || operation === 'edit' ? fields(form,area) : null;
  const file = form.get('photo');
  const bytes = area !== 'faq' && input && file instanceof File && file.size ? await encodePhoto(file) : null;
  const path = bytes ? '/media/' + randomUUID() : null;
  const published = form.get('published') === 'on';

  return transaction(async tx => {
    const rows = await query<Entry>(`SELECT ${columns} FROM site_content WHERE area=? ORDER BY sort_order,id FOR UPDATE`, [area], tx);
    let id = Number(form.get('id'));
    if (operation === 'add' && input) {
      if (area !== 'faq' && !bytes) throw new ContentError('Choisissez une photo.');
      const slug = (area === 'gallery' ? 'realisation' : area) + '-' + randomUUID();
      const position = (rows.at(-1)?.sort_order ?? 0) + 1;
      const result = await execute(`INSERT INTO site_content
        (area,slug,title,body,image_path,image_data,sort_order,published) VALUES (?,?,?,?,?,?,?,?)`,
        [area,slug,input.title,input.body,path,bytes,position,published],tx);
      id = result.insertId;
    } else {
      const index = rows.findIndex(row => row.id === id);
      const current = rows[index];
      if (!current || current.revision !== Number(form.get('revision'))) {
        throw new ContentError('Contenu modifié entre-temps. Actualisez la page.');
      }
      if (area !== 'faq' && current.published && (operation === 'toggle' || operation === 'remove')
          && !rows.some(row => row.id !== id && row.published)) {
        throw new ContentError('Publiez une autre photo avant de retirer la dernière de cette section.');
      }
      if (operation === 'remove') {
        await execute('DELETE FROM site_content WHERE id=?',[id],tx);
      } else if (operation === 'toggle') {
        await execute('UPDATE site_content SET published=NOT published,revision=revision+1 WHERE id=?',[id],tx);
      } else if (operation === 'edit' && input) {
        await execute(`UPDATE site_content SET title=?,body=?,image_path=COALESCE(?,image_path),
          image_data=COALESCE(?,image_data),revision=revision+1 WHERE id=?`,
          [input.title,input.body,path,bytes,id],tx);
      } else {
        const adjacent = rows[index + (operation === 'up' ? -1 : 1)];
        if (!adjacent) throw new ContentError('Déplacement impossible.');
        await execute('UPDATE site_content SET sort_order=?,revision=revision+1 WHERE id=?',[adjacent.sort_order,id],tx);
        await execute('UPDATE site_content SET sort_order=?,revision=revision+1 WHERE id=?',[current.sort_order,adjacent.id],tx);
      }
    }
    const kind = { hero: 'diaporama', gallery: 'galerie', faq: 'FAQ' }[area];
    await audit(tx,actor,labels[operation as keyof typeof labels]+' · '+kind,id);
    return id;
  });
}
