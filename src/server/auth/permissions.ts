export const sections = {
  dashboard: 'Vue d’ensemble', prospects: 'Prospects', clients: 'Clients',
  evenements: 'Événements', calendrier: 'Calendrier', materiel: 'Matériel', photos: 'Photos', faq: 'FAQ', journal: 'Journal', parametres: 'Paramètres',
};
export type Section = keyof typeof sections;
export type Role = 'admin' | 'commercial' | 'operations';
export type Staff = { id: number; name: string; role: Role };

export function canAccess(role: Role, section: Section) {
  if (role === 'admin') return true;
  if (section === 'parametres' || section === 'journal' || section === 'photos' || section === 'faq') return false;
  if (section === 'prospects') return role === 'commercial';
  if (section === 'materiel') return role === 'operations';
  return role === 'commercial' || role === 'operations';
}
