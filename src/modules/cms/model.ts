export type Area = 'gallery' | 'hero' | 'faq';
export type Entry = {
  id: number;
  area: Area;
  title: string;
  body: string;
  image_path: string | null;
  sort_order: number;
  published: number;
  slug: string;
  revision: number;
};

export const maxBytes = 4 * 1024 * 1024;
export const formats = 'image/jpeg,image/png,image/webp';
export class ContentError extends Error {}

export function checkArea(value: FormDataEntryValue | null): Area {
  if (value !== 'gallery' && value !== 'hero' && value !== 'faq') throw new ContentError('Section inconnue.');
  return value;
}

export function fields(form: FormData, area: Area) {
  function text(key: string, limit: number) {
    const value = form.get(key);
    if (typeof value !== 'string' || !value.trim() || value.length > limit || value.includes('\0')) {
      throw new ContentError('Complétez les champs en respectant les longueurs indiquées.');
    }
    return value.trim();
  }
  return { title: text('title', area === 'faq' ? 240 : 80), body: text('body', area === 'faq' ? 4000 : 300) };
}
