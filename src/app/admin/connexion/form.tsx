'use client';

import { useState, type KeyboardEvent } from 'react';
import { useFormStatus } from 'react-dom';
import { Icon } from '../icons';
import { login } from '../actions';
import TurnstileWidget from './turnstile';

function Submit({ ready }: { ready: boolean }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="primary" disabled={!ready || pending}>
    {pending ? 'Connexion en cours…' : 'Se connecter'} <Icon name="arrow"/>
  </button>;
}

export default function SignInForm({ configured, siteKey }: { configured: boolean; siteKey: string }) {
  const [verified,setVerified] = useState(false);
  const [visible,setVisible] = useState(false);
  const [caps,setCaps] = useState(false);
  function checkCaps(event: KeyboardEvent<HTMLInputElement>) {
    setCaps(event.getModifierState('CapsLock'));
  }

  return <form action={login}>
    <label>Adresse e-mail
      <span className="signin-field">
        <Icon name="prospects"/>
        <input name="email" placeholder="prenom@agence.fr" type="email" autoComplete="username"
          autoCapitalize="none" spellCheck={false} required maxLength={254}/>
      </span>
    </label>
    <div>
      <label htmlFor="signin-password">Mot de passe</label>
      <div className="signin-field">
        <Icon name="lock"/>
        <input id="signin-password" name="password" type={visible ? 'text' : 'password'}
          placeholder="Votre mot de passe" autoComplete="current-password" required maxLength={128}
          spellCheck={false} autoCapitalize="none" onKeyDown={checkCaps} onKeyUp={checkCaps}
          onBlur={() => setCaps(false)} aria-describedby={caps ? 'caps-warning' : undefined}/>
        <button type="button" className="icon-btn" aria-controls="signin-password"
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onClick={() => setVisible(!visible)}>
          <Icon name={visible ? 'eyeOff' : 'eye'} size={20}/>
        </button>
      </div>
      {caps && <p id="caps-warning" role="status">Le verrouillage des majuscules est activé.</p>}
    </div>
    {configured && siteKey && <TurnstileWidget siteKey={siteKey} onVerified={setVerified}/>}
    <Submit ready={configured && (!siteKey || verified)}/>
  </form>;
}
