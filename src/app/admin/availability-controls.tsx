'use client';

import { useActionState } from 'react';
import { DateField } from './date-field';
import { save } from './actions';

async function submit(_: string, form: FormData) {
  try { return await save(form); }
  catch { return 'erreur'; }
}

function Feedback({result}: {result:string}) {
  if (!result) return null;
  if (result === 'ok') return <span role="status">Calendrier mis à jour.</span>;
  return <span role="alert">{result === 'invalide' ? 'Vérifiez les valeurs et la durée (366 jours maximum).' : 'Enregistrement impossible. Réessayez.'}</span>;
}

export function Capacity({capacity}: {capacity:number}) {
  const [result,action,busy] = useActionState(submit,'');
  return <form className="availability" action={action}>
    <input type="hidden" name="action" value="capacity"/>
    <label>Prestations par jour · tous les mois
      <input type="number" name="capacity" min="1" max="999" required defaultValue={capacity}/>
    </label>
    <button className="secondary" disabled={busy}>Modifier la capacité</button>
    <Feedback result={result}/>
  </form>;
}

export function DayControls({day,reason,confirmed,capacity}: {
  day:string; reason:string|null; confirmed:number; capacity:number;
}) {
  const [result,action,busy] = useActionState(submit,'');
  const last = new Date(Date.parse(day)+365*86400000).toISOString().slice(0,10);
  return <div className="availability-box">
    <strong>{reason === 'indisponible' ? 'Indisponible' : reason || confirmed >= capacity ? 'Réservée' : 'Disponible'} sur le site</strong>
    <p>{confirmed} / {capacity} prestations confirmées. {reason && 'Blocage manuel actif. '}
      {confirmed >= capacity && 'La capacité est atteinte. Retirer un blocage ne libérera pas cette journée.'}</p>
    <form className="availability" action={action}>
      <input type="hidden" name="action" value="calendar"/>
      <input type="hidden" name="start" value={day}/>
      <DateField label="Jusqu’au (inclus)" name="end" min={day} max={last} initial={day}/>
      <label>Action sur la période
        <select name="reason" defaultValue={reason ? 'libre' : 'reserve'}>
          <option value="reserve">Marquer comme réservée</option>
          <option value="indisponible">Rendre indisponible</option>
          <option value="libre">Retirer le blocage manuel</option>
        </select>
      </label>
      <button className="primary" disabled={busy}>Appliquer</button>
      <Feedback result={result}/>
    </form>
  </div>;
}
