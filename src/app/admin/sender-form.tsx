'use client';

import { useState, useTransition } from 'react';
import { save } from './actions';
import { Icon } from './icons';
import { Toast } from './ui';

export default function SenderForm({ sender, simulation }: {
  sender: { name: string; address: string }; simulation: boolean;
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState('');
  return <section className="panel sender-panel">
    <div className="panel-title"><h2>Expéditeur des e-mails</h2><Icon name="prospects"/></div>
    <form onChange={() => setResult('')} onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      setResult('');
      start(async () => {
        try { setResult(await save(form)); }
        catch { setResult('erreur'); }
      });
    }}>
      <input type="hidden" name="action" value="sender"/>
      <p>Ce nom et cette adresse apparaissent sur la notification reçue par l’agence et sur la confirmation envoyée au client.</p>
      <fieldset className="fields" disabled={pending}>
        <label>Nom de l’expéditeur<input name="name" defaultValue={sender.name} required maxLength={100}/></label>
        <label>Adresse e-mail<input name="address" type="email" defaultValue={sender.address} required maxLength={254}/></label>
      </fieldset>
      <p>Utilisez une adresse autorisée par votre fournisseur SMTP. Les adresses de réponse restent inchangées.</p>
      {simulation && <p className="warning">Mode simulation actif. Aucun e-mail ne sera envoyé.</p>}
      {result === 'ok' ? <Toast message="Expéditeur enregistré"/> : result && <p role="alert">
        {result === 'invalide' ? 'Vérifiez le nom et saisissez une seule adresse valide.' : 'Enregistrement impossible. Réessayez.'}
      </p>}
      <button className="primary" disabled={pending}>{pending ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>
  </section>;
}
