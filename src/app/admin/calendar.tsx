import { availability } from '@/modules/agency/availability';
import { Capacity, DayControls } from './availability-controls';
import Link from 'next/link';
import { displayDate, slot, monthGrid } from '@/modules/agency/dates';
import { statuses, type AgencyEvent } from '@/modules/agency/records';
import { MonthJump } from './date-field';
import { Icon } from './icons';
import { Empty } from './ui';

function covers(e: AgencyEvent, day: string) {
  return e.starts_at.slice(0,10) <= day && e.ends_at > day+' 00:00:00';
}

export function EventLine({ event }: { event: AgencyEvent }) {
  const [,month,day] = event.starts_at.split(/[- ]/);
  const title = ['jan','fév','mar','avr','mai','juin','juil','août','sep','oct','nov','déc'][Number(month)-1];
  return <Link className="event-line" href={'/admin/evenements?fiche='+event.id}>
    <span className="date-tile"><b>{day}</b>{title}</span>
    <div><h3>{event.title}</h3><span>{event.client} · {event.place}</span><span>{slot(event.starts_at,event.ends_at)}</span></div>
    <span className={'a-badge '+event.status}>{statuses[event.status]}</span><Icon name="right" size={16}/>
  </Link>;
}

export async function Calendar({ manageCapacity=false, month, date, selected, events, mini=false }: {
  month: string; date: string; selected?: string; events: AgencyEvent[]; mini?: boolean; manageCapacity?: boolean;
}) {
  const {label,prev,next,days} = monthGrid(month);
  const day = selected?.startsWith(month) && days.includes(selected) ? selected : undefined;
  const slots = await availability(days[0],days.length);
  const current = slots.find(d => d.day_date === day);
  const list = events.filter(e => e.status !== 'annule' && e.starts_at < next+'-01 00:00:00' && e.ends_at > month+'-01 00:00:00');
  const filtered = day ? list.filter(e => covers(e,day)) : list;
  const url = '/admin/calendrier?mois=';
  return <>
    <section className={'panel month-panel'+(mini?' mini':'')}>
      <div className="panel-title">
        {mini ? <h2>{label}</h2> : <MonthJump month={month} label={label}/>}
        <div className="controls">
          {!mini && <Link className="secondary" href={url+date.slice(0,7)+'&jour='+date}>Aujourd’hui</Link>}
          <Link className="icon-btn" aria-label="Mois précédent" href={url+prev}><Icon name="left"/></Link>
          <Link className="icon-btn" aria-label="Mois suivant" href={url+next}><Icon name="right"/></Link>
        </div>
      </div>
      <div className="calendar">
        {['Lu','Ma','Me','Je','Ve','Sa','Di'].map(d => <b key={d}>{d}</b>)}
        {days.map((d,i) => {
          const { closed, reason } = slots[i];
          const state = reason === 'indisponible' ? 'Indisponible' : closed ? 'Réservée' : 'Disponible';
          const items = events.filter(e => e.status !== 'annule' && covers(e,d));
          return <Link key={d} aria-current={d === date ? 'date' : undefined}
            title={displayDate(d)+' · '+state} href={url+d.slice(0,7)+'&jour='+d+'#agenda'}
            aria-label={displayDate(d)+' · '+state+' · '+items.length+' événement(s)'}
            className={[closed?'closed':'',d === date ? 'today':'',d === day?'selected':'',!d.startsWith(month)?'outside':'',items.length?'booked':''].join(' ')}>
            <span>{Number(d.slice(-2))}</span>
            {!mini && closed && <em className="closed-label">{state}</em>}
            {!mini && items.slice(0,2).map(e => <em key={e.id} className={e.status}>{e.starts_at.startsWith(d) ? e.starts_at.slice(11,16)+' ' : ''}{e.title}</em>)}
            {!mini && items.length>2 && <em>+ {items.length-2}</em>}
          </Link>;
        })}
      </div>
      {!mini && <div className="calendar-info">
        <div className="calendar-key">
          <span><i/>Aujourd’hui</span><span><i/>Jour sélectionné</span><span><s>24</s>Fermé sur le site</span>
        </div>
        {manageCapacity && <Capacity capacity={slots[0].capacity}/>}
      </div>}
      {mini && <Link href="/admin/calendrier" className="panel-link">Ouvrir le calendrier <Icon name="arrow" size={15}/></Link>}
    </section>
    {!mini && <section className="panel" id="agenda">
      <div className="panel-title"><h2>{day ? displayDate(day) : 'Planning du mois'} <span className="count">{filtered.length}</span></h2>
        {day && <Link href={url+month}>Tout le mois</Link>}</div>
      {current && <DayControls key={current.day_date} day={current.day_date} reason={current.reason} confirmed={current.confirmed} capacity={current.capacity}/>}
      {filtered.map(event => <EventLine key={event.id} event={event}/>)}
      {!filtered.length && <Empty icon="calendrier" title="Aucun événement prévu">
        <Link href={'/admin/evenements?ajout=1'+(day?'&date='+day:'')}>Planifier un événement</Link></Empty>}
    </section>}
  </>;
}
