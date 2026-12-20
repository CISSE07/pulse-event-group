'use client';

import { useRef, useState } from 'react';
import PulseLine from '@/components/PulseLine';
import DatePicker from './DatePicker';
import { FORM, LIMITS } from './options';
import { CONTACT } from '@/data';
import Arrow from '@/components/Arrow';

const STEPS = ['Votre événement', 'Les détails', 'Vos coordonnées'];

// Libellés utilisés pour le message envoyé (et pour l'email de secours).
const LABELS = {
  type: 'Type d’événement',
  date: 'Date',
  date_flexible: 'Date à définir',
  place: 'Lieu',
  guests: 'Nombre d’invités',
  duration: 'Durée souhaitée',
  message: 'Message',
  name: 'Nom',
  email: 'Email',
  phone: 'Téléphone',
  reach: 'Préfère être contacté par',
};

const ERRORS: Record<string, string> = {
  type: 'Choisissez un type d’événement.',
  guests: 'Indiquez une estimation du nombre d’invités.',
  duration: 'Indiquez une durée, même approximative.',
  message: 'Dites-nous en quelques mots ce que vous imaginez.',
  name: 'Indiquez votre nom.',
  email: 'Indiquez une adresse email valide.',
};

function toMailto(data: FormData) {
  const body = Object.entries(LABELS)
    .map(([key, label]) => `${label} : ${data.get(key) || '-'}`)
    .join('\n');
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent('Demande de devis')}&body=${encodeURIComponent(body)}`;
}

// Champ texte à étiquette flottante : l'étiquette remonte quand on écrit, une ligne dorée se dessine.
function Field({ name, label, type = 'text', error, textarea, ...rest }: { name: keyof typeof LIMITS; label: string; type?: string; error?: string; textarea?: boolean; rows?: number; required?: boolean; autoComplete?: string }) {
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className={`ffield${error ? ' has-error' : ''}`}>
      <Tag
        id={`f-${name}`}
        maxLength={LIMITS[name]}
        name={name}
        type={textarea ? undefined : type}
        placeholder=" "
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `f-${name}-err` : undefined}
        {...rest}
      />
      <label htmlFor={`f-${name}`}>{label}</label>
      <span className="ffield__line" aria-hidden="true" />
      {error && <span className="ffield__error" id={`f-${name}-err`}>{error}</span>}
    </div>
  );
}

// Groupe de pastilles (boutons radio) : un seul choix.
function Chips({ name, legend, options, error, required }: { name: string; legend: string; options: string[]; error?: string; required?: boolean }) {
  return (
    <fieldset className={`chips-field${error ? ' has-error' : ''}`} aria-describedby={error ? `f-${name}-err` : undefined}>
      <legend>{legend}</legend>
      <div className="chips-field__list">
        {options.map((opt, i) => (
          <label key={opt} className="chip-opt">
            <input type="radio" name={name} value={opt} required={required && i === 0} />
            <span>{opt}</span>
          </label>
        ))}
      </div>
      {error && <span className="ffield__error" id={`f-${name}-err`}>{error}</span>}
    </fieldset>
  );
}

export default function Contact({ endpoint }: { endpoint: string }) {
  const [dateRevision,resetDate] = useState(0);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [flexible, setFlexible] = useState(false);
  // idle | sending | sent | error
  const [status, setStatus] = useState('idle');
  const formRef = useRef<HTMLFormElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Vérifie les champs obligatoires de l'étape affichée.
  const validate = (i: number) => {
    const box = stepRefs.current[i];
    if (!box) return false;
    const found: Record<string, string> = {};
    box.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea').forEach((el) => {
      if (!el.name || found[el.name] || el.checkValidity()) return;
      found[el.name] = ERRORS[el.name] || 'Ce champ est requis.';
    });
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) box.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  };

  const goTo = (i: number) => {
    setDir(i > step ? 1 : -1);
    setStep(i);
    setErrors({});
    requestAnimationFrame(() => stepRefs.current[i]?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true }));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!validate(step)) return;
    if (step < STEPS.length - 1) {
      goTo(step + 1);
      return;
    }
    const data = new FormData(e.currentTarget);
    if (data.get('website')) return; // champ piège anti-robots

    if (!endpoint) {
      window.location.href = toMailto(data);
      setStatus('sent');
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (res.status === 409) {
        setStatus('idle');
        resetDate(n => n+1);
        goTo(0);
        setErrors({date:'Cette date n’est plus disponible. Choisissez une autre date ou indiquez qu’elle reste à définir.'});
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  const restart = () => {
    formRef.current?.reset();
    setFlexible(false);
    setStep(0);
    setStatus('idle');
  };

  return (
    <section id="contact" className="contact">
      <div className="contact__intro">
        <PulseLine width={180} />
        <h2 className="contact__title">
          Parlons de votre <em>événement</em>.
        </h2>
        <p className="lead lead--muted">
          Trois étapes, deux minutes : nous revenons vers vous rapidement avec un devis.
        </p>
        <ul className="contact__direct">
          <li><span>Email</span><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
          <li><span>Téléphone</span><span className="contact__phones">{CONTACT.phones.map((p) => <a key={p} href={`tel:+33${p.replace(/\s/g, '').slice(1)}`}>{p}</a>)}</span></li>
        </ul>
        {(CONTACT.whatsapp || CONTACT.booking) && (
          <div className="contact__quick">
            {CONTACT.whatsapp && (
              <a className="btn btn--outline" href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noreferrer">Écrire sur WhatsApp</a>
            )}
            {CONTACT.booking && (
              <a className="btn btn--outline" href={CONTACT.booking} target="_blank" rel="noreferrer">Réserver un appel</a>
            )}
          </div>
        )}
      </div>

      <div className="form-card">
        {status === 'sent' ? (
          <div className="form-done" role="status">
            <span className="form-done__icon" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" /></svg>
            </span>
            <h3>Merci, votre demande est bien partie.</h3>
            <p>
              {endpoint
                ? 'Nous revenons vers vous très vite. Pensez à vérifier vos spams si vous ne voyez pas notre réponse.'
                : 'Votre messagerie s’est ouverte avec votre demande : il ne reste qu’à l’envoyer.'}
            </p>
            <button type="button" className="btn btn--outline" onClick={restart}>Faire une autre demande</button>
          </div>
        ) : (
          <form
            ref={formRef}
            className="mform"
            onSubmit={onSubmit}
            onChange={(e) => {
              // L'erreur d'un champ disparaît dès qu'on le corrige.
              const { name } = e.target;
              if (errors[name] && e.target.checkValidity()) setErrors(({ [name]: _, ...rest }) => rest);
            }}
            noValidate
          >
            <div className="mform__progress">
              <span className="mform__count">Étape {step + 1} sur {STEPS.length}</span>
              <ol className="mform__steps">
                {STEPS.map((label, i) => (
                  <li key={label} className={i === step ? 'is-current' : i < step ? 'is-done' : ''}>
                    <button type="button" disabled={i >= step} onClick={() => goTo(i)} aria-current={i === step ? 'step' : undefined}>
                      <span className="mform__bar" aria-hidden="true" />
                      <span className="mform__label">{label}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            <input type="hidden" name="_subject" value="Nouvelle demande de devis — site Pulse" />
            <label className="form__trap" aria-hidden="true">
              Ne pas remplir <input name="website" tabIndex={-1} autoComplete="off" />
            </label>

            {/* Les trois étapes restent dans le formulaire : seule celle en cours est affichée. */}
            <div ref={(el) => { stepRefs.current[0] = el; }} className={`mform__step${step === 0 ? ' is-on' : ''}`} hidden={step !== 0} style={{ '--dir': dir }}>
              <h3 className="mform__title">Quel événement préparez-vous ?</h3>
              <Chips name="type" legend="Type d’événement" options={FORM.types} error={errors.type} required />
              <div className="mform__row">
                <div className="ffield-wrap">
                  {errors.date && <p className="form__note form__note--error" role="alert">{errors.date}</p>}
                  <DatePicker key={dateRevision} onChange={() => setErrors(({ date: _, ...rest }) => rest)} name="date" label="Date" disabled={flexible} />
                  <label className="check">
                    <input type="checkbox" name="date_flexible" value="Oui" checked={flexible} onChange={(e) => { setFlexible(e.target.checked); setErrors(({ date: _, ...rest }) => rest); }} />
                    <span>La date n’est pas encore fixée</span>
                  </label>
                </div>
                <Field name="place" label="Ville ou lieu de réception" autoComplete="address-level2" />
              </div>
            </div>

            <div ref={(el) => { stepRefs.current[1] = el; }} className={`mform__step${step === 1 ? ' is-on' : ''}`} hidden={step !== 1} style={{ '--dir': dir }}>
              <h3 className="mform__title">Quelques détails pour bien vous conseiller.</h3>
              <Chips name="guests" legend="Nombre d’invités" options={FORM.guests} error={errors.guests} required />
              <Chips name="duration" legend="Durée du photobooth" options={FORM.durations} error={errors.duration} required />
              <Field name="message" label="Vos envies : l’ambiance, les moments importants, vos inspirations…" textarea rows={4} required error={errors.message} />
            </div>

            <div ref={(el) => { stepRefs.current[2] = el; }} className={`mform__step${step === 2 ? ' is-on' : ''}`} hidden={step !== 2} style={{ '--dir': dir }}>
              <h3 className="mform__title">Comment vous joindre ?</h3>
              <Field name="name" label="Nom et prénom" required autoComplete="name" error={errors.name} />
              <div className="mform__row">
                <Field name="email" label="Email" type="email" required autoComplete="email" error={errors.email} />
                <Field name="phone" label="Téléphone (facultatif)" type="tel" autoComplete="tel" />
              </div>
              <Chips name="reach" legend="Vous préférez être contacté par" options={FORM.reach} />
              <p className="mform__privacy">
                Vos informations servent uniquement à répondre à votre demande.{' '}
                <a href="/confidentialite">Politique de confidentialité</a>
              </p>
            </div>

            <div className="mform__nav">
              {step > 0 ? (
                <button type="button" className="mform__back" onClick={() => goTo(step - 1)}><Arrow dir="left" />Retour</button>
              ) : (
                <span />
              )}
              <button type="submit" className="btn btn--accent" disabled={status === 'sending'}>
                {step < STEPS.length - 1 ? 'Continuer' : status === 'sending' ? 'Envoi en cours…' : 'Envoyer ma demande'}
              </button>
            </div>
            {status === 'error' && (
              <p className="form__note form__note--error" role="alert">
                L’envoi n’a pas abouti. Réessayez, ou écrivez-nous directement à {CONTACT.email}.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
