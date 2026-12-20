import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStaff } from '@/server/auth/guards';
import * as db from '@/modules/agency/repository';
import { today } from '@/modules/agency/dates';
import { mailSender } from '@/server/mail-settings';
import SenderForm from '../../sender-form';
import ContentPage from '../../content-page';
import { Calendar } from '../../calendar';
import { Icon } from '../../icons';
import { Directory, type DirectoryData } from '../../directory';

type Filters = { zone?: string; ajout?: string; q?: string; mois?: string; filtre?: string; fiche?: string; jour?: string; date?: string };

export default async function Page({ params, searchParams }: {
  params: Promise<{ section: string }>; searchParams: Promise<Filters>;
}) {
  const { section } = await params;
  if (section !== 'photos' && section !== 'faq' && section !== 'calendrier' && section !== 'prospects' &&
      section !== 'clients' && section !== 'evenements' && section !== 'materiel' && section !== 'journal' && section !== 'parametres') notFound();
  const user = await requireStaff(section);
  if (section === 'parametres') return <>
    <header><div><h1>Paramètres</h1><p>Envoi des e-mails de demande de devis</p></div></header>
    <SenderForm sender={await mailSender()} simulation={process.env.MAIL_DRY_RUN === '1'}/>
  </>;
  const filters = await searchParams;
  if (section === 'photos') return <ContentPage area={filters.zone === 'hero' ? 'hero' : 'gallery'} />;
  if (section === 'faq') return <ContentPage area="faq" />;
  if (section === 'calendrier') {
    const date = today();
    const month = filters.mois && /^(19|20|21)\d\d-(0[1-9]|1[0-2])$/.test(filters.mois) ? String(filters.mois) : date.slice(0,7);
    return <>
      <header><div><h1>Calendrier</h1><p>Horaires de Paris · Sélectionnez une date pour la réserver ou la libérer.</p></div>
        <Link className="primary" href={'/admin/evenements?ajout=1'+(filters.jour ? '&date='+encodeURIComponent(filters.jour) : '')}><Icon name="add"/>Nouvel événement</Link></header>
      <Calendar manageCapacity={user.role === 'admin'} month={month} date={date} selected={String(filters.jour || '')} events={await db.events()}/>
    </>;
  }
  let data: DirectoryData;
  switch (section) {
    case 'clients': data = {section, rows: await db.clients()}; break;
    case 'prospects': data = {section, rows: await db.leads()}; break;
    case 'journal': data = {section, rows: await db.logs()}; break;
    case 'evenements': {
      const [rows,clients] = await Promise.all([db.events(),db.clients()]);
      data = {section,rows,clients};
      break;
    }
    case 'materiel': {
      const [rows,events,bookings] = await Promise.all([db.equipment(),db.events(),db.reservations()]);
      data = {section,rows,events,bookings};
    }
  }
  const now = new Intl.DateTimeFormat('sv-SE',{ timeZone:'Europe/Paris', dateStyle:'short', timeStyle:'medium' }).format(new Date());
  return <Directory key={section+JSON.stringify(filters)} data={data} now={now}
    initialQuery={String(filters.q || '').slice(0,100)} initialFilter={String(filters.filtre || '')}
    initialId={filters.ajout ? 'new' : Number(filters.fiche) || null} date={String(filters.date || '')}/>;
}
