'use client';

import Link from 'next/link';
import { Icon } from './icons';
import { Dialog, Empty, Search, Toast, normalize } from './ui';
import { useEffect, useState, useTransition } from 'react';
import { formats, maxBytes, type Area, type Entry } from '@/modules/cms/model';
import { saveContent } from './content-actions';

type EditorProps = { area: Area; entries: Entry[] };
type Notice = { error?: string; text?: string };

function Fields({ area, entry, cancel, busy, submit }: {
  area: Area; entry?: Entry; cancel: () => void; busy: boolean; submit: (form: FormData) => void;
}) {
  const [preview,setPreview] = useState('');
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const faq = area === 'faq';
  return <form className="fields cms-form" onSubmit={event => {
    event.preventDefault();
    submit(new FormData(event.currentTarget));
  }}>
    {!faq && <div className="cms-upload wide">
      {(preview || entry?.image_path) && <img src={preview || entry?.image_path || undefined} alt="Aperçu de la photo" />}
      <label>{entry ? 'Remplacer la photo (facultatif)' : 'Photo à importer'}
        <input type="file" name="photo" required={!entry} accept={formats} onChange={event => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          const invalid = file && file.size > maxBytes;
          input.setCustomValidity(invalid ? 'Sélectionnez une photo de 4 Mo maximum.' : '');
          if (invalid) input.reportValidity();
          setPreview(file && !invalid ? URL.createObjectURL(file) : '');
        }} />
        <span>JPEG, PNG ou WebP · 4 Mo maximum</span>
      </label>
    </div>}
    <label className="wide">{faq ? 'Question' : 'Catégorie'}
      <input name="title" defaultValue={entry?.title} maxLength={faq ? 240 : 80} required />
    </label>
    <label className="wide">{faq ? 'Réponse' : 'Description de la photo (texte alternatif)'}
      <textarea name="body" defaultValue={entry?.body} rows={faq ? 5 : 2} maxLength={faq ? 4000 : 300} required />
    </label>
    {!entry && <label className="wide check"><input type="checkbox" name="published" /> Publier immédiatement</label>}
    {entry && !!entry.published && <p className="wide">Les changements seront visibles dès l’enregistrement.</p>}
    <div className="wide form-buttons">
      <button type="submit" className="primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      <button type="button" className="secondary" disabled={busy} onClick={cancel}>Annuler</button>
    </div>
  </form>;
}

export default function ContentEditor({ area, entries }: EditorProps) {
  const [editing,setEditing] = useState<Entry | 'new' | null>(null);
  const [search,setSearch] = useState('');
  const [filter,setFilter] = useState('');
  const [list,setList] = useState(false);
  const [notice,setNotice] = useState<Notice>({});
  const [busy,start] = useTransition();
  const faq = area === 'faq';
  const published = entries.filter(row => row.published).length;
  function edit(value: typeof editing) {
    setNotice({});
    setEditing(value);
  }
  function apply(operation: string, entry?: Entry, form = new FormData()) {
    if (busy) return;
    if (operation === 'remove' && !window.confirm('Supprimer définitivement « ' + entry?.title + ' » ?')) return;
    form.set('operation',operation);
    form.set('area',area);
    if (entry) {
      form.set('id',String(entry.id));
      form.set('revision',String(entry.revision));
    }
    setNotice({});
    start(async () => {
      try {
        const result = await saveContent(form);
        if (result.error) setNotice({error:result.error});
        else {
          if (operation === 'add') { setSearch(''); setFilter(''); }
          setEditing(null);
          setNotice({text: operation === 'remove' ? 'Contenu supprimé.' : operation === 'add' && !form.has('published')
            ? 'Brouillon enregistré. Vous pouvez le publier depuis la liste.' : 'Modification enregistrée.'});
        }
      } catch { setNotice({error:'Envoi interrompu. Vérifiez la connexion et la taille du fichier.'}); }
    });
  }
  const fields = (entry?: Entry) => <Fields area={area} entry={entry} busy={busy} cancel={() => edit(null)}
    submit={form => apply(entry ? 'edit' : 'add',entry,form)} />;
  const adding = faq ? 'Ajouter une question' : 'Ajouter une photo';
  const narrow = Boolean(filter || search.trim());
  const visible = entries.filter(row =>
    (!filter || (filter === 'online') === Boolean(row.published)) &&
    normalize(row.title+' '+row.body).includes(normalize(search)));
  const grid = !faq && !list;
  return <>
    <header>
      <div><h1>{faq ? 'Questions fréquentes' : 'Photos'}</h1>
        <p>{published} en ligne · {entries.length-published} en brouillon</p>
      </div>
      <div className="controls">
        <a className="secondary" href={faq ? '/#faq' : area === 'gallery' ? '/#realisations' : '/'} target="_blank" rel="noopener noreferrer">
          <Icon name="external" size={16}/>Aperçu</a>
        <button className="primary" disabled={busy} onClick={()=>edit('new')}><Icon name="add"/>{adding}</button>
      </div>
    </header>
    {!faq && <div className="cms-tabs">
      <Link aria-current={area === 'gallery' ? 'page' : undefined} href="/admin/photos">Galerie</Link>
      <Link aria-current={area === 'hero' ? 'page' : undefined} href="/admin/photos?zone=hero">Diaporama d’accueil</Link>
    </div>}
    <div className="toolbar cms-filters">
      <Search value={search} change={setSearch} label={faq ? 'Rechercher une question…':'Catégorie ou description…'}/>
      <select aria-label="Publication" value={filter} onChange={event=>setFilter(event.target.value)}>
        <option value="">Tous les contenus</option><option value="online">En ligne</option><option value="draft">Brouillons</option>
      </select>
      {narrow && <button className="text-btn" onClick={()=>{setFilter('');setSearch('');}}>Réinitialiser</button>}
      {!faq && <div className="view-mode">{(['grid','list'] as const).map(mode =>
        <button className="icon-btn" key={mode} aria-pressed={mode==='list'?list:!list}
          aria-label={mode==='list'?'Vue liste':'Vue grille'} onClick={()=>setList(mode==='list')}><Icon name={mode}/></button>)}</div>}
    </div>
    <p className="cms-hint">{narrow ? 'Effacez les filtres pour modifier l’ordre.' : faq ?
      'Les questions sont affichées dans cet ordre sur le site.' : area==='hero' ?
        'Pour le diaporama, privilégiez les photos verticales au format 4:5.' :
        'Les huit premières photos en ligne composent la mosaïque d’accueil.'}</p>
    {editing && <Dialog title={editing === 'new' ? adding : faq ? 'Modifier la question' : 'Modifier la photo'} busy={busy} close={()=>edit(null)}>
      {notice.error && <p role="alert">{notice.error}</p>}
      {fields(editing === 'new' ? undefined : editing)}
    </Dialog>}
    {!editing && notice.error && <p role="alert">{notice.error}</p>}
    {notice.text && <Toast message={notice.text}/>}
    {!visible.length && <section className="panel"><Empty icon={faq?'faq':'photos'} title={narrow?'Aucun résultat':'Aucun contenu pour le moment'}/></section>}
    <div className={'cms '+(grid?'photo-grid':'content-list')}>
      {visible.map(row=>{
        const index = entries.indexOf(row);
        return <article className="panel" key={row.id} data-content-id={row.id}>
          {row.image_path && <button className="cms-preview" aria-label={'Modifier '+row.body} disabled={busy} onClick={()=>edit(row)}>
            <img src={row.image_path} loading="lazy" alt={row.body}/></button>}
          <div className="cms-copy">
            <div className="cms-meta">
              <span className="position-number">{String(index+1).padStart(2,'0')}</span>
              <span className={'a-badge '+(row.published?'confirme':'draft')}>{row.published?'En ligne':'Brouillon'}</span>
              {!narrow && <div className="cms-order">
                <button className="icon-btn" disabled={busy || index===0} onClick={()=>apply('up',row)} aria-label="Monter"><Icon name="up"/></button>
                <button className="icon-btn" disabled={busy || index===entries.length-1} onClick={()=>apply('down',row)} aria-label="Descendre"><Icon name="down"/></button>
              </div>}
            </div>
            <h3>{row.title}</h3>
            <p>{row.body}</p>
            <div className="cms-buttons">
              <button className="secondary" disabled={busy} onClick={()=>edit(row)}><Icon name="edit" size={15}/>Modifier</button>
              <button className="text-btn" disabled={busy} onClick={()=>apply('toggle',row)}>{row.published?'Masquer':'Publier'}</button>
              <button className="icon-btn remove" title="Supprimer" aria-label="Supprimer" disabled={busy} onClick={()=>apply('remove',row)}><Icon name="trash" size={17}/></button>
            </div>
          </div>
        </article>;
      })}
    </div>
  </>;
}
