import 'server-only';
import { redirect } from 'next/navigation';
import { currentUser } from './session';
import { canAccess, type Section } from './permissions';

export async function requireStaff(section: Section) {
  const user = await currentUser();
  if (!user) redirect('/admin/connexion');
  if (!canAccess(user.role, section)) redirect('/admin');
  return user;
}
