import Link from 'next/link';
import { requireStaff } from '@/server/auth/guards';
import { canAccess } from '@/server/auth/permissions';
import { query } from '@/server/database/query';
import { euros, today, monthGrid } from '@/modules/agency/dates';
import type { AgencyEvent, Lead } from '@/modules/agency/records';
import { Calendar, EventLine } from '../calendar';
import { Icon, type IconName } from '../icons';
import { Empty } from '../ui';

export default async function Overview() {
  const user = await requireStaff('dashboard');
  const date = today();
  const month = date.slice(0,7);
  const {days} = monthGrid(month);
  const crm = canAccess(user.role,'prospects');
  const now = new Intl.DateTimeFormat('sv-SE',{ timeZone:'Europe/Paris', dateStyle:'short', timeStyle:'medium' }).format(new Date());
  const [[summary], upcoming, pipeline, events] = await Promise.all([
    query<{ clients: number; active: number; budget: number; items: number }>(`
      SELECT (SELECT COUNT(*) FROM clients) clients, COUNT(*) active,
      COALESCE(SUM(budget_cents),0) budget, (SELECT COUNT(*) FROM equipment WHERE maintenance=0) items
      FROM agency_events WHERE ends_at>? AND status IN ('preparation','confirme')`, [now]),
    query<AgencyEvent>(`SELECT e.*,c.name AS client FROM agency_events e JOIN clients c ON c.id=e.client_id
      WHERE e.ends_at>? AND e.status IN ('preparation','confirme') ORDER BY starts_at LIMIT 4`, [now]),
    crm ? query<{ stage: Lead['stage']; total: number }>('SELECT stage, COUNT(*) total FROM leads GROUP BY stage') : [],
    query<AgencyEvent>(`SELECT * FROM agency_events WHERE starts_at<=? AND ends_at>? AND status<>'annule'`,
      [days.at(-1)+' 23:59:59',days[0]]),
  ]);
  const count = (stage: string) => pipeline.find(row => row.stage === stage)?.total ?? 0;
  const total = pipeline.reduce((sum,row) => sum + Number(row.total),0);
  const kpis: [IconName,string,number|string,string][] = [
    crm ? ['prospects','Nouveaux prospects',count('nouveau'),'prospects?filtre=nouveau'] : ['materiel','Matériel en service',summary.items,'materiel'],
    ['clients','Clients',summary.clients,'clients'],
    ['calendrier','Événements à venir',summary.active,'evenements?filtre=avenir'],
    ['euro','Budget prévisionnel',euros(summary.budget),'evenements?filtre=avenir'],
  ];
  return <>
    <header>
      <div><h1>Vue d’ensemble</h1><p>{new Date(date+'T12:00Z').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'})}</p></div>
      <Link className="primary" href="/admin/evenements?ajout=1"><Icon name="add"/>Nouvel événement</Link>
    </header>
    <div className="metrics">{kpis.map(([icon,name,value,path]) =>
      <Link href={'/admin/'+path} key={icon}>
        <span className="metric-icon"><Icon name={icon} size={21}/></span>
        <Icon name="external" size={16}/>
        <strong>{value}</strong><span>{name}</span>
      </Link>)}</div>
    <div className="overview">
      <section className="panel next-up">
        <div className="panel-title"><h2>Prochains événements</h2><Link href="/admin/evenements">Tout voir <Icon name="arrow" size={15}/></Link></div>
        {upcoming.map(event => <EventLine key={event.id} event={event}/>)}
        {!upcoming.length && <div className="agenda-empty">
          <svg width="150" height="111" viewBox="0 0 150 111" fill="none" aria-hidden="true">
            <ellipse cx="76" cy="99" rx="51" ry="6" fill="var(--paper)"/>
            <g transform="rotate(-11 73 56)">
              <rect x="34" y="20" width="79" height="70" rx="10" fill="var(--sand)" stroke="var(--accent)"/>
              <rect x="39" y="24" width="79" height="70" rx="10" fill="white" stroke="var(--accent)"/>
              <path d="M39 44V34Q39 24 49 24H108Q118 24 118 34V44" fill="var(--accent)"/>
              {[55,101].map(x=><rect key={x} x={x} y="17" width="6" height="15" rx="3" fill="white" stroke="var(--accent-ink)" strokeWidth="2"/>)}
              {[0,1,2,3,4,5,6,7,8,9,10,11].map(i=><rect key={i} x={51+(i%4)*15} y={51+Math.floor(i/4)*12} width="9" height="8" rx="2" fill={i===5?'var(--accent)':'var(--paper)'}/>)}
            </g>
            <path d="M113 57l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM21 34l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#995332"/>
            <path d="M128 10v12m-6-6h12M24 72v10m-5-5h10" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round"/>
          </svg>
          <h3>Aucun événement à venir</h3>
          <p>{summary.clients ? 'Planifiez votre prochaine prestation.' : 'Ajoutez un client pour planifier votre première prestation.'}</p>
          <Link className="secondary" href={summary.clients ? '/admin/evenements?ajout=1':'/admin/clients?ajout=1'}><Icon name="add" size={16}/>{summary.clients ? 'Planifier un événement' : 'Ajouter un client'}</Link>
        </div>}
      </section>
      <Calendar mini date={date} month={month} events={events}/>
    </div>
    <div className="overview lower">
      {crm ? <section className="panel">
        <div className="panel-title"><h2>Suivi commercial <span className="count">{total}</span></h2><Link href="/admin/prospects">Prospects <Icon name="arrow" size={15}/></Link></div>
        <div className="pipeline">
          {Object.entries({nouveau:'Nouveaux',contacte:'Contactés',devis:'Devis envoyés',gagne:'Gagnés',perdu:'Perdus'}).map(([key,title]) =>
            <Link key={key} href={'/admin/prospects?filtre='+key}><span className={'dot '+key}/>{title}<b>{count(key)}</b>
              <i><i className={key} style={{width: count(key)/Math.max(total,1)*100+'%'}}/></i></Link>)}
        </div>
      </section> : <section className="panel"><div className="panel-title"><h2>Matériel</h2></div>
        <Empty icon="materiel" title={summary.items+' en service'}><Link href="/admin/materiel">Gérer les réservations</Link></Empty></section>}
      <section className="panel shortcuts">
        <div className="panel-title"><h2>Actions rapides</h2></div>
        {crm && <Link href="/admin/prospects?ajout=1"><Icon name="prospects"/>Nouveau prospect<Icon name="right"/></Link>}
        <Link href="/admin/clients?ajout=1"><Icon name="clients"/>Nouveau client<Icon name="right"/></Link>
        {canAccess(user.role,'materiel') && <Link href="/admin/materiel"><Icon name="materiel"/>Réserver du matériel<Icon name="right"/></Link>}
        {canAccess(user.role,'photos') && <Link href="/admin/photos"><Icon name="photos"/>Gérer les photos<Icon name="right"/></Link>}
      </section>
    </div>
  </>;
}
