'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { stages, statuses, type AgencyEvent, type Client, type Lead, type Equipment, type Booking, type Log } from '@/modules/agency/records';
import { displayDate, euros, slot, validDay } from '@/modules/agency/dates';
import { sections } from '@/server/auth/permissions';
import { save } from './actions';
import { DateField } from './date-field';
import { Icon } from './icons';
import { Dialog, Empty, Search, Toast, initials, normalize } from './ui';

export type DirectoryData =
  | { section: 'prospects'; rows: Lead[] }
  | { section: 'clients'; rows: Client[] }
  | { section: 'evenements'; rows: AgencyEvent[]; clients: Client[] }
  | { section: 'materiel'; rows: Equipment[]; events: AgencyEvent[]; bookings: Booking[] }
  | { section: 'journal'; rows: Log[] };

const config = {
  prospects: {add:'Nouveau prospect', action:'prospect', columns:['Prospect','Événement','Date souhaitée','Étape'], filters:stages, hint:'Rechercher un prospect…'},
  clients: {add:'Nouveau client', action:'client', columns:['Client','Adresse e-mail','Téléphone'], filters:{}, hint:'Rechercher un client…'},
  evenements: {add:'Nouvel événement', action:'event', columns:['Événement','Dates','Budget','Statut'], filters:{avenir:'À venir',...statuses},hint:'Événement, client ou lieu…'},
  materiel: {add:'Ajouter du matériel', action:'equipment', columns:['Matériel','Réservations','État'], filters:{service:'En service',maintenance:'Maintenance'}, hint:'Nom ou référence…'},
  journal: {add:'',action:'',columns:['Opération','Auteur','Date et heure'], filters:{},hint:'Opération ou auteur…'},
};

const errors: Record<string,string> = {
  conflit:'Cette opération est indisponible. Vérifiez le statut et les réservations sur ce créneau.',
  invalide:'Vérifiez les champs. La fin doit suivre le début de l’événement.',
  doublon:'Cette adresse e-mail ou cette référence existe déjà.',
  erreur:'Enregistrement impossible. Veuillez réessayer.',
};

type Row = DirectoryData['rows'][number];
type Selection = number | 'new' | null;
const active = (event: AgencyEvent) => ['preparation','confirme'].includes(event.status);

function matches(row: Row, search: string, filter: string, now: string) {
  if (filter) {
    if ('stage' in row && row.stage !== filter) return false;
    if ('status' in row && (filter === 'avenir' ? !active(row) || row.ends_at <= now : row.status !== filter)) return false;
    if ('maintenance' in row && filter !== (row.maintenance ? 'maintenance' : 'service')) return false;
  }
  return !search || normalize(Object.values(row).join(' ')).includes(search);
}

function Identity({ name, sub }: { name: string; sub?: string }) {
  return <span className="identity"><span className="a-avatar">{initials(name)}</span>
    <span><b>{name}</b>{sub && <span>{sub}</span>}</span></span>;
}

function Cells({ row, bookings }: { row: Row; bookings: Booking[] }) {
  if ('action_name' in row) return <>
    <span><b>{row.action_name}</b> · #{row.entity_id}</span><span>{row.actor}</span>
    <span>{displayDate(row.created_at)} · {row.created_at.slice(11,16)}</span>
  </>;
  if ('label' in row) return <>
    <span className="identity"><span className="a-avatar"><Icon name="materiel"/></span><b>{row.label}</b></span>
    <span>{bookings.length} réservation{bookings.length !== 1 ? 's':''}</span>
    <span className={'a-badge '+(row.maintenance?'maintenance':'confirme')}>{row.maintenance?'Maintenance':'En service'}</span>
  </>;
  if ('status' in row) return <>
    <span><b>{row.title}</b><span>{row.client} · {row.place}</span></span>
    <span>{slot(row.starts_at,row.ends_at)}</span><span>{euros(row.budget_cents)}</span>
    <span className={'a-badge '+row.status}>{statuses[row.status]}</span>
  </>;
  if ('stage' in row) return <>
    <Identity name={row.name} sub={row.email}/><span>{row.event_type}{row.mail_status === 'echec' && <span className="danger-text">Échec de notification</span>}</span>
    <span>{row.preferred_date || 'À définir'}</span><span className={'a-badge '+row.stage}>{stages[row.stage]}</span>
  </>;
  return <><Identity name={row.name}/><span>{row.email}</span><span>{row.phone || 'Non renseigné'}</span></>;
}

function CreationFields({ data, date }: { data: DirectoryData; date: string }) {
  if (data.section === 'materiel') return <label className="wide">Nom ou référence<input name="label" required maxLength={100} placeholder="Ex. Borne photo 02"/></label>;
  if (data.section === 'evenements') {
    const day = validDay(date) ? date : '';
    return <>
      <label className="wide">Intitulé<input name="title" placeholder="Ex. Mariage de Camille et Alex" required maxLength={120}/></label>
      <label className="wide">Client<select name="client" required defaultValue=""><option disabled value="">Choisir un client</option>
        {data.clients.map(c => <option key={c.id} value={c.id}>{c.name} · {c.email}</option>)}</select></label>
      <label>Lieu<input name="place" placeholder="Salle, adresse ou ville" required maxLength={200}/></label>
      <label>Budget (€)<input type="number" step="0.01" min="0" max="42949672.95" name="budget" placeholder="0,00"/></label>
      <DateField label="Début · Paris" name="start" clock="14:00" initial={day && day+'T14:00'}/>
      <DateField label="Fin · Paris" name="end" clock="18:00" initial={day && day+'T18:00'}/>
    </>;
  }
  return <>
    <label className="wide">Nom ou société<input name="name" placeholder="Nom du contact ou de l’entreprise" required maxLength={100} /></label>
    <label>E-mail<input type="email" name="email" placeholder="contact@exemple.fr" maxLength={254} required /></label>
    <label>Téléphone (facultatif)<input name="phone" placeholder="06 00 00 00 00" type="tel" maxLength={32}/></label>
    {data.section === 'prospects' && <>
      <label className="wide">Type d’événement<input name="type" maxLength={80} required placeholder="Ex. Mariage"/></label>
      <label className="wide">Notes<textarea name="message" placeholder="Besoins, préférences et prochaines étapes…" rows={3} maxLength={3000}/></label>
    </>}
  </>;
}

type Submit = (form: FormData, action: string) => void;

function Details({ data, row, submit }: { data: DirectoryData; row: Row; submit: Submit }) {
  if ('label' in row && data.section === 'materiel') {
    const assigned = data.bookings.filter(b => b.equipment_id === row.id);
    const available = data.events.filter(e => active(e) && !assigned.some(b => b.starts_at < e.ends_at && b.ends_at > e.starts_at));
    return <>
      <h3>Réservations en cours et à venir</h3>
      {!assigned.length && <p>Aucune réservation active.</p>}
      {assigned.map(b => <div key={b.event_id} className="booking"><div><b>{b.title}</b><p>{slot(b.starts_at,b.ends_at)}</p></div>
        <button className="secondary" onClick={() => { const form = new FormData(); form.set('event',String(b.event_id)); submit(form,'release'); }}>Libérer</button></div>)}
      {!row.maintenance && (available.length ? <form className="booking" onSubmit={e=>{ e.preventDefault(); submit(new FormData(e.currentTarget),'book'); }}>
        <label>Événement disponible<select name="event" required defaultValue=""><option disabled value="">Choisir un événement</option>
          {available.map(e => <option key={e.id} value={e.id}>{displayDate(e.starts_at)} · {e.title}</option>)}</select></label>
        <button className="primary">Réserver</button></form> : <p>Aucun autre événement disponible. <Link href="/admin/evenements">Voir le planning</Link></p>)}
      {!assigned.length && <button className="secondary" onClick={() => submit(new FormData(),'maintenance')}>{row.maintenance ? 'Remettre en service' : 'Passer en maintenance'}</button>}
    </>;
  }
  if ('status' in row) return <>
    <span className={'a-badge '+row.status}>{statuses[row.status]}</span>
    <dl><dt>Client</dt><dd>{row.client}</dd><dt>Lieu</dt><dd>{row.place}</dd>
      <dt>Horaires</dt><dd>{slot(row.starts_at,row.ends_at)}</dd><dt>Budget</dt><dd>{euros(row.budget_cents)}</dd></dl>
    {active(row) && <StageForm value={row.status} submit={submit} event/>}
  </>;
  if ('name' in row) return <>
    <dl><dt>E-mail</dt><dd><a href={'mailto:'+row.email}>{row.email}</a></dd>
      {row.phone && <><dt>Téléphone</dt><dd><a href={'tel:'+row.phone}>{row.phone}</a></dd></>}
      {'stage' in row && <>
        <dt>Origine</dt><dd>{row.source === 'site' ? 'Site internet':'Agence'} · {displayDate(row.created_at)}</dd>
        <dt>Événement</dt><dd>{row.event_type} · {row.preferred_date || 'Date à définir'}</dd>
        <dt>Détails</dt><dd>{[row.place,row.guests,row.duration,row.reach].filter(Boolean).join(' · ') || 'Non renseignés'}</dd>
      </>}
    </dl>
    {'stage' in row && <>
      {row.message && <p className="notes">{row.message}</p>}
      {['echec','attente','simulation'].includes(row.mail_status) &&
        <p className="warning">{row.mail_status === 'simulation' ? 'Envoi simulé' : row.mail_status === 'echec' ? 'Échec de notification · à contacter' : 'Notification en attente'}</p>}
      {row.stage === 'gagne' ? <Link href={'/admin/clients?q='+encodeURIComponent(row.email)}>Ouvrir la fiche client →</Link> :
        <StageForm value={row.stage} submit={submit}/>}
    </>}
  </>;
  return null;
}

function StageForm({ value, submit, event }: { value: string; submit: Submit; event?: boolean }) {
  const [next,setNext] = useState(value);
  const name = event ? 'status':'stage';
  return <form onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget),name);}}>
    <label>{event ? 'Statut de l’événement':'Étape commerciale'}
      <select name={name} value={next} onChange={e=>setNext(e.target.value)}>
        {Object.entries(event ? statuses : stages).map(([v,label])=><option key={v} value={v}>{label}</option>)}
      </select>
    </label>
    {next === 'gagne' && <p className="warning">Ce choix définitif rattache le prospect à un client ou crée sa fiche.</p>}
    {['termine','annule'].includes(next) && <p className="warning">Ce choix définitif clôture l’événement et libère son matériel.</p>}
    <div className="form-buttons"><button className="primary" disabled={next===value}>Enregistrer le statut</button></div>
  </form>;
}

export function Directory({ data, now, initialQuery, initialFilter, initialId, date }: {
  data: DirectoryData; now: string; initialQuery: string; initialFilter: string; initialId: Selection; date: string;
}) {
  const {section,rows} = data;
  const {add,action,columns,filters,hint} = config[section];
  const [search, setSearch] = useState(initialQuery);
  const [filter, setFilter] = useState(Object.hasOwn(filters,initialFilter) ? initialFilter:'');
  const [selected, setSelected] = useState<Selection>(section === 'journal' ? null : initialId);
  const [busy, start] = useTransition();
  const [error,setError] = useState('');
  const [success,setSuccess] = useState(0);
  const current = rows.find(row=>row.id === selected);
  const title = current && ('name' in current ? current.name : 'title' in current ? current.title : 'label' in current ? current.label : '');
  const visible = rows.filter(row => matches(row,normalize(search),filter,now));
  const reset = () => { setSearch(''); setFilter(''); };
  function close() {
    setSelected(null); setError('');
    if (initialId) window.history.replaceState(null,'','/admin/'+section);
  }
  const submit: Submit = (form, operation) => {
    if (busy) return;
    if (operation === 'release' && !window.confirm('Libérer ce matériel pour cet événement ?')) return;
    form.set('action',operation);
    if (current) form.set('id',String(current.id));
    setError('');
    start(async () => {
      try {
        const response = await save(form);
        if (response !== 'ok') { setError(errors[response]); return; }
        if (selected === 'new') reset();
        close();
        setSuccess(previous=>previous+1);
      } catch { setError(errors.erreur); }
    });
  };
  return <>
    <header>
      <div><h1>{sections[section]} <span className="count">{rows.length}</span></h1>
        {section === 'journal' && <p>Les 100 dernières opérations enregistrées</p>}
      </div>
      {add && <button className="primary" onClick={()=>setSelected('new')}><Icon name="add"/>{add}</button>}
    </header>
    <section className="panel directory">
      <div className="toolbar">
        <Search value={search} change={setSearch} label={hint}/>
        {Object.keys(filters).length > 0 && <select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filtrer par statut">
          <option value="">Tous les statuts</option>
          {Object.entries(filters).map(([v,label])=><option value={v} key={v}>{label}</option>)}
        </select>}
        {(search || filter) && <button className="text-btn" onClick={reset}>Réinitialiser</button>}
        <span role="status">{visible.length} résultat{visible.length!==1?'s':''}</span>
      </div>
      {!visible.length ? <Empty icon={rows.length ? 'search' : section} title={rows.length ? 'Aucun résultat' : 'Aucune donnée pour le moment'}>
        {rows.length ? <button className="text-btn" onClick={reset}>Effacer les filtres</button> : add && <button className="secondary" onClick={()=>setSelected('new')}><Icon name="add"/>{add}</button>}
      </Empty> : <div className={'records '+section}>
        <div className="record headings">{columns.map(label=><span key={label}>{label}</span>)}</div>
        {visible.map(row=>section === 'journal' ? <div className="record" key={row.id}><Cells row={row} bookings={[]}/></div> :
          <button key={row.id} className="record" onClick={()=>setSelected(row.id)}>
            <Cells row={row} bookings={data.section === 'materiel' ? data.bookings.filter(b=>b.equipment_id===row.id) : []}/>
            <Icon name="right" size={16}/>
          </button>)}
      </div>}
    </section>
    {!!success && <Toast key={success} message="Modification enregistrée"/>}
    {(selected === 'new' || current) && <Dialog title={title || add} close={close} busy={busy}>
      {error && <p role="alert">{error}</p>}
      <fieldset disabled={busy}>
        {current ? <Details data={data} row={current} submit={submit}/> :
          data.section==='evenements' && !data.clients.length ?
            <Empty icon="clients" title="Il faut un client pour planifier l’événement."><Link className="primary" href="/admin/clients?ajout=1">Créer un client</Link></Empty> :
          <form className="fields" onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget),action);}}>
            <CreationFields data={data} date={date}/>
            <div className="form-buttons wide"><button type="button" className="secondary" onClick={close}>Annuler</button>
              <button className="primary">{busy ? 'Enregistrement…' : section==='evenements' ? 'Planifier':'Enregistrer'}</button></div>
          </form>}
      </fieldset>
    </Dialog>}
  </>;
}
