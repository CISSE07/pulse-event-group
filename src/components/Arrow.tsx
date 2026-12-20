// Flèche (icône) pour les liens « retour » et « suivant ».
export default function Arrow({ dir = 'right' }) {
  return (
    <svg className={`arrow-icon arrow-icon--${dir}`} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {dir === 'left' ? <path d="M19 12H5M11 6l-6 6 6 6" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}
