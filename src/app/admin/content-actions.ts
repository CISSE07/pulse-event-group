'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/server/auth/guards';
import { changeEntry } from '@/modules/cms/repository';
import { checkArea, ContentError } from '@/modules/cms/model';

export async function saveContent(form: FormData) {
  const section = form.get('area') === 'faq' ? 'faq' : 'photos';
  const user = await requireStaff(section);
  try {
    const area = checkArea(form.get('area'));
    const id = await changeEntry(area,form,user.id);
    revalidatePath('/admin/' + section);
    revalidatePath('/');
    if (area === 'gallery') revalidatePath('/realisations/[slug]', 'page');
    return { id };
  } catch (error) {
    return { error: error instanceof ContentError ? error.message : 'Enregistrement impossible. Veuillez réessayer.' };
  }
}
