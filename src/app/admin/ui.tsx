'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Icon, type IconName } from './icons';

export function Dialog({ title, children, close, busy, variant = '' }: React.PropsWithChildren<{
  title: string; close: () => void; busy?: boolean; variant?: string;
}>) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    const first = node.querySelector<HTMLElement>('[data-focus]') ??
      node.querySelector<HTMLElement>('input:not([type="hidden"]),textarea,select');
    first?.focus();
    return () => node.close();
  }, []);
  return <dialog ref={ref} className={'a-dialog ' + variant} aria-labelledby={titleId}
    onCancel={event => { event.stopPropagation(); event.preventDefault(); if (!busy) close(); }}
    onClick={event => { if (!busy && event.target === ref.current) close(); }}>
    <div>
      <div className="dialog-heading"><h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-btn" disabled={busy} onClick={close} aria-label="Fermer"><Icon name="close"/></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function Search({ value, change, label }: { value: string; change: (s: string) => void; label: string }) {
  return <div className="a-search"><Icon name="search" />
    <input type="search" aria-label={label} placeholder={label} value={value} onChange={e => change(e.target.value)}/>
    {value && <button className="icon-btn" aria-label="Effacer la recherche" onClick={() => change('')}><Icon name="close" size={16}/></button>}
  </div>;
}

export function normalize(value: string) {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr');
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0,2).map(word => word[0]).join('').toUpperCase();
}

export function Empty({ icon, title, children }: React.PropsWithChildren<{ icon: IconName; title: string }>) {
  return <div className="a-empty"><span><Icon name={icon} size={24}/></span><h3>{title}</h3>{children}</div>;
}

export function Toast({ message }: { message: string }) {
  const [open,setOpen] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setOpen(false),4500);
    return () => clearTimeout(timer);
  }, []);
  return open ? <div role="status" className="a-toast"><Icon name="check"/>{message}
    <button className="icon-btn" aria-label="Fermer la notification" onClick={() => setOpen(false)}><Icon name="close" /></button>
  </div> : null;
}
