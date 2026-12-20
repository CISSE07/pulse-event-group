import type { Metadata, Viewport } from 'next';
import './globals.css';

const site = process.env.SITE_URL || process.env.VITE_SITE_URL || 'http://localhost:3000';
const brand = 'Pulse Event Group';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: brand, template: '%s — Pulse Event Group' },
  description: "Location de photobooth avec animation pour mariages, anniversaires et événements d'entreprise en Île-de-France : borne photo, impressions sur place et habillage personnalisé.",
  icons: { icon: ['/favicon.ico', '/favicon.svg'], apple: '/apple-touch-icon.png' },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: brand,
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#17150F' };

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html lang="fr" data-scroll-behavior="smooth" style={{ background: '#17150F' }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Manrope:wght@400;500;600;700&display=swap" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
