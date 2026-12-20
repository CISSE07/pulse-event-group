'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { sections, canAccess, type Section, type Staff } from '@/server/auth/permissions';
import { logout } from './actions';
import { Brand, Icon } from './icons';
import { Dialog, Search, normalize, initials } from './ui';

const groups: [string, Section[]][] = [
  ['Espace de travail',['dashboard','prospects','clients']],
  ['Organisation',['evenements','calendrier','materiel']],
  ['Site internet',['photos','faq']],
  ['Administration',['journal','parametres']],
];
const roles = { admin: 'Administrateur', commercial: 'Commercial', operations: 'Opérations' };
const url = (key: Section) => key === 'dashboard' ? '/admin' : '/admin/'+key;

export default function Navigation({ staff, children }: React.PropsWithChildren<{ staff: Staff }>) {
  const path = usePathname();
  const router = useRouter();
  const [collapsed,setCollapsed] = useState(false);
  const [dialog,setDialog] = useState<'menu' | 'search' | null>(null);
  const [q,setQ] = useState('');
  const allowed = groups.map(([title,items]) => ({ title, items: items.filter(key => canAccess(staff.role,key)) }))
    .filter(group => group.items.length);
  const items = allowed.flatMap(group => group.items);
  const active = items.find(key => path === url(key)) ?? 'dashboard';
  const matches = items.filter(key => normalize(sections[key]+' '+key).includes(normalize(q)));
  const close = () => { setDialog(null); setQ(''); };

  useEffect(() => {
    setCollapsed(localStorage.getItem('pulse-nav') === 'compact');
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        setDialog('search');
      }
    };
    document.addEventListener('keydown',shortcut);
    return () => document.removeEventListener('keydown',shortcut);
  }, []);

  const rail = <>
    <Link href="/admin" className="brand-link" aria-label="Pulse Event Group" onClick={close}><Brand /></Link>
    <nav aria-label="Gestion de l’agence">
      {allowed.map(group => <div key={group.title}>
        <small>{group.title}</small>
        {group.items.map(key => <Link key={key} href={url(key)} onClick={close}
          title={sections[key]} aria-label={sections[key]} aria-current={active === key ? 'page' : undefined}>
          <Icon name={key} size={19}/><span>{sections[key]}</span>
        </Link>)}
      </div>)}
    </nav>
    <div className="account">
      <span className="a-avatar">{initials(staff.name)}</span>
      <div><b>{staff.name}</b><span>{roles[staff.role]}</span></div>
      <form action={logout}><button className="icon-btn" aria-label="Déconnexion" title="Déconnexion"><Icon name="logout"/></button></form>
    </div>
  </>;

  return <div className={'workspace'+(collapsed ? ' compact' : '')}>
    <a className="skip" href="#workspace-main">Aller au contenu</a>
    <aside className="rail">{rail}</aside>
    <div className="workspace-body">
      <div className="topline">
        <button className="icon-btn desktop-toggle" aria-label={collapsed ? 'Développer le menu' : 'Réduire le menu'}
          onClick={() => { localStorage.setItem('pulse-nav',collapsed ? 'full' : 'compact'); setCollapsed(!collapsed); }}>
          <Icon name="sidebar" size={20}/>
        </button>
        <button className="icon-btn mobile-toggle" aria-label="Ouvrir le menu" onClick={() => setDialog('menu')}><Icon name="menu" size={22}/></button>
        <div className="crumb"><Link href="/admin">Agence</Link><Icon name="right" size={14}/><b>{sections[active]}</b></div>
        <button className="jump" onClick={() => setDialog('search')} aria-label="Accès rapide"><Icon name="search" /><span>Accès rapide</span><kbd>Ctrl K</kbd></button>
        <a className="visit" href="/" target="_blank" rel="noopener noreferrer" aria-label="Voir le site"><span>Voir le site</span><Icon name="external" size={16}/></a>
      </div>
      <main id="workspace-main">{children}</main>
    </div>
    {dialog === 'menu' && <Dialog title="Menu" close={close} variant="drawer"><div className="rail">{rail}</div></Dialog>}
    {dialog === 'search' && <Dialog title="Accès rapide" close={close} variant="jump-dialog">
      <div onKeyDown={e => {
        if (e.key === 'Enter' && matches.length && e.target instanceof HTMLInputElement) { router.push(url(matches[0])); close(); }
      }}><Search value={q} change={setQ} label="Rechercher une rubrique…" /></div>
      {matches.map(key => <Link key={key} href={url(key)} onClick={close}><Icon name={key}/>{sections[key]}<Icon name="arrow" size={16}/></Link>)}
      {!matches.length && <p>Aucune rubrique trouvée.</p>}
    </Dialog>}
  </div>;
}
