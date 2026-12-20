const paths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  prospects: 'M3 5h18v14H3z M3 6l9 7 9-7',
  clients: 'M16 21v-2a7 7 0 0 0-14 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 4 0 7 M18 14q4 1 4 7',
  evenements: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
  calendrier: 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4 M8 15h1 M14 15h1',
  materiel: 'M2 7l10-5 10 5v10l-10 5-10-5z M2 7l10 5 10-5 M12 12v10 M7 5l10 5',
  photos: 'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h1',
  faq: 'M3 3h18v14H9l-6 4z M10 8a2 2 0 1 1 4 0c0 2-2 2-2 3 M12 14h.1',
  parametres: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z',
  journal: 'M5 3h14v18H5z M9 8h6 M9 12h6 M9 16h4',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sidebar: 'M3 4h18v16H3z M9 4v16',
  close: 'M6 6l12 12M6 18L18 6',
  external: 'M14 4h6v6M20 4L9 15M10 5H4v15h15v-6',
  logout: 'M10 4H4v16h6 M9 12h12 M16 7l5 5-5 5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  arrow: 'M4 12h16M14 6l6 6-6 6',
  right: 'M9 6l6 6-6 6',
  left: 'M15 6l-6 6 6 6',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  add: 'M12 5v14M5 12h14',
  euro: 'M19 6a8 8 0 1 0 0 12M3 10h11M3 14h10',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  eyeOff: 'M3 3l18 18 M9 5Q16 3 22 12l-3 4 M15 19Q8 21 2 12l3-4 M10 10a3 3 0 0 0 4 4',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  edit: 'M4 16L16 4l4 4L8 20H4z M13 7l4 4',
  trash: 'M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7',
  check: 'M4 12l5 5L20 6',
  grid: 'M3 4h7v7H3z M14 4h7v7h-7z M3 15h7v6H3z M14 15h7v6h-7z',
  list: 'M3 5h1M3 12h1M3 19h1M8 5h13M8 12h13M8 19h13',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
};
export type IconName = keyof typeof paths;
export function Icon({ name, size=18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

export function Brand() {
  return <span className="agency-brand">
    <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
      <rect x="0" y="0" width="36" height="36" rx="11" fill="var(--accent)" />
      <path d="M5 19h6l4-10 5 18 4-12 2 4h5" fill="none" stroke="var(--dark)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
    <span>Pulse<em>Event Group</em></span>
  </span>;
}
