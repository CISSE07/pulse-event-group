'use client';

import { useState, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { displayDate, monthGrid, today, validDay } from '@/modules/agency/dates';
import { Dialog } from './ui';
import { Icon } from './icons';

const months = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];

export function MonthJump({month,label}: {month:string;label:string}) {
  const router = useRouter();
  const [open,setOpen] = useState(false);
  const [year,setYear] = useState(Number(month.slice(0,4)));
  return <>
    <h2><button className="month-jump" type="button" aria-haspopup="dialog" aria-label={'Changer de mois · '+label}
      onClick={() => {setYear(Number(month.slice(0,4)));setOpen(true);}}>{label}<Icon name="down" size={16}/></button></h2>
    {open && <Dialog title="Aller au mois" variant="date-dialog" close={()=>setOpen(false)}>
      <div className="date-nav">
        <button type="button" className="icon-btn" disabled={year<=1900} aria-label="Année précédente" onClick={()=>setYear(year-1)}><Icon name="left"/></button>
        <strong aria-live="polite">{year}</strong>
        <button type="button" className="icon-btn" disabled={year>=2199} aria-label="Année suivante" onClick={()=>setYear(year+1)}><Icon name="right"/></button>
      </div>
      <div className="month-options">{months.map((name,i)=>{
        const value = year+'-'+String(i+1).padStart(2,'0');
        return <button type="button" key={name} data-focus={value===month || undefined} aria-pressed={value===month}
          onClick={()=>{setOpen(false);router.push('/admin/calendrier?mois='+value);}}>{name}</button>;
      })}</div>
    </Dialog>}
  </>;
}

function DayPicker({initial,min,max,choose}: {
  initial:string; min:string; max:string; choose:(d:string)=>void;
}) {
  const now = today();
  const target = validDay(initial) ? initial : now;
  const [month,setMonth] = useState((target<min ? min : target>max ? max : target).slice(0,7));
  const {label,prev,next,days} = monthGrid(month);
  function navigate(event:KeyboardEvent<HTMLButtonElement>,i:number) {
    const offsets:Record<string,number> = {ArrowUp:-7,ArrowDown:7,ArrowLeft:-1,ArrowRight:1};
    if (!Object.hasOwn(offsets,event.key)) return;
    event.preventDefault();
    const date = new Date(days[i]+'T00:00:00Z');
    date.setUTCDate(date.getUTCDate()+offsets[event.key]);
    const day = date.toISOString().slice(0,10);
    if (day<min || day>max) return;
    const dialog = event.currentTarget.closest('dialog');
    setMonth(day.slice(0,7));
    requestAnimationFrame(()=>dialog?.querySelector<HTMLButtonElement>('[data-date="'+day+'"]')?.focus());
  }
  return <>
    <div className="date-nav">
      <button type="button" className="icon-btn" aria-label="Mois précédent" disabled={prev<min.slice(0,7)} onClick={()=>setMonth(prev)}><Icon name="left"/></button>
      <strong aria-live="polite">{label}</strong>
      <button type="button" className="icon-btn" aria-label="Mois suivant" disabled={next>max.slice(0,7)} onClick={()=>setMonth(next)}><Icon name="right"/></button>
    </div>
    <div className="day-options">
      {['Lu','Ma','Me','Je','Ve','Sa','Di'].map(name=><b key={name}>{name}</b>)}
      {days.map((day,i)=><button type="button" key={day} aria-label={displayDate(day)} data-date={day}
        data-focus={day===target || undefined} disabled={day<min || day>max}
        aria-current={day===now ? 'date':undefined} aria-pressed={day===initial}
        className={day.startsWith(month)?'':'outside'} onClick={()=>choose(day)}
        onKeyDown={e=>navigate(e,i)}>{Number(day.slice(-2))}</button>)}
    </div>
    <button type="button" className="text-btn" disabled={now<min || now>max} onClick={()=>choose(now)}>Aujourd’hui</button>
  </>;
}

export function DateField({label,name,initial,clock,min='1800-01-01',max='2299-12-31'}: {
  label:string;name:string;initial:string;clock?:string;min?:string;max?:string;
}) {
  const [open,setOpen] = useState(false);
  const [value,setValue] = useState(initial);
  return <div className="date-field">
    <label htmlFor={'date-'+name}>{label}</label>
    <div>
      <input id={'date-'+name} name={name} type={clock?'datetime-local':'date'} required
        min={min+(clock?'T00:00':'')} max={max+(clock?'T23:59':'')}
        value={value} onChange={event=>setValue(event.target.value)}/>
      <button type="button" className="icon-btn" aria-label={'Choisir une date · '+label} aria-haspopup="dialog"
        onClick={()=>setOpen(true)}><Icon name="calendrier"/></button>
    </div>
    {open && <Dialog title={label} variant="date-dialog" close={()=>setOpen(false)}>
      <DayPicker initial={value.slice(0,10)} min={min} max={max} choose={day=>{
        setValue(day+(clock ? 'T'+(value.slice(11,16)||clock) : ''));
        setOpen(false);
      }}/>
    </Dialog>}
  </div>;
}
