import { useEffect } from 'react';
import Loader from './components/Loader.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Process from './components/Process.jsx';
import Gallery from './components/Gallery.jsx';
import Photobooth from './components/Photobooth.jsx';
import Testimonials from './components/Testimonials.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import StickyCta from './components/StickyCta.jsx';
import CaseStudy from './components/CaseStudy.jsx';
import LegalPage from './components/LegalPage.jsx';
import Faq from './components/Faq.jsx';
import { usePinEnabled } from './hooks.js';

function Home() {
  // Sur grand écran, la galerie fait partie de l'animation du hero.
  const pinned = usePinEnabled();

  // Arrivée depuis une autre page avec une ancre (/#contact) : on y descend une fois la page rendue.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  return (
    <>
      <Loader />
      <Header />
      <Hero />
      <main>
        {!pinned && <Gallery />}
        <Services />
        <Process />
        <Photobooth />
        <Testimonials />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <StickyCta />
    </>
  );
}

export default function App() {
  const path = window.location.pathname.replace(/\/$/, '');
  const match = path.match(/^\/realisations\/([^/]+)$/);
  if (match) return <CaseStudy slug={decodeURIComponent(match[1])} />;
  if (path === '/mentions-legales') return <LegalPage page="mentions-legales" />;
  if (path === '/confidentialite') return <LegalPage page="confidentialite" />;
  return <Home />;
}
