'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Script from 'next/script';

type Turnstile = {
  render(element: HTMLElement, options: Record<string, unknown>): string | undefined;
  reset(id: string): void;
  remove(id: string): void;
};
declare global { interface Window { turnstile?: Turnstile } }

// Le widget ajoute lui-même le champ caché « cf-turnstile-response » au formulaire.
export default function TurnstileWidget({ siteKey, onVerified }: {
  siteKey: string; onVerified: (verified: boolean) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const submitted = useRef(false);
  const { pending } = useFormStatus();
  const [loaded,setLoaded] = useState(false);
  const [failed,setFailed] = useState(false);

  useEffect(() => {
    const api = window.turnstile;
    if (!loaded || !api || !box.current) return;
    const id = api.render(box.current, {
      sitekey: siteKey, action: 'login', theme: 'light', size: 'flexible', language: 'fr',
      callback: () => { setFailed(false); onVerified(true); },
      'expired-callback': () => onVerified(false),
      'timeout-callback': () => onVerified(false),
      'error-callback': () => { setFailed(true); onVerified(false); return true; },
    });
    widget.current = id;
    return () => {
      widget.current = undefined;
      onVerified(false);
      if (id) api.remove(id);
    };
  }, [loaded,siteKey,onVerified]);

  // Un jeton ne sert qu’une fois : en demander un nouveau après chaque envoi.
  useEffect(() => {
    if (pending) submitted.current = true;
    else if (submitted.current) {
      submitted.current = false;
      onVerified(false);
      if (widget.current) window.turnstile?.reset(widget.current);
    }
  }, [pending,onVerified]);

  return <div>
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
      onReady={() => setLoaded(true)} onError={() => setFailed(true)}/>
    <div ref={box} className="signin-check"/>
    {failed && <p role="alert">La vérification anti-robot n’a pas pu aboutir. Désactivez votre bloqueur de contenu pour cette page, puis rechargez-la.</p>}
  </div>;
}
