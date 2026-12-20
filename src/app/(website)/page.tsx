import { connection } from 'next/server';
import { publicContent } from '@/modules/cms/repository';
import Header from '@/components/Header';
import Loader from '@/features/home/Loader';
import Hero from '@/features/home/Hero';
import Gallery from '@/features/home/Gallery';
import Process from '@/features/home/Process';
import Photobooth from '@/features/home/Photobooth';
import Faq from '@/features/home/Faq';
import Contact from '@/features/devis/Contact';
import StickyCta from '@/features/home/StickyCta';

export const metadata = {
  title: { absolute: 'Pulse Event Group — Photobooth pour vos événements' },
  alternates: { canonical: '/' },
};

export default async function Home() {
  await connection();
  const { gallery, slides, faq } = await publicContent();
  const endpoint = process.env.FORM_ENDPOINT ?? process.env.VITE_FORM_ENDPOINT ?? '/api/devis';
  return (
    <>
      <Loader />
      <Header />
      <Hero gallery={gallery} slides={slides} />
      <main>
        <Gallery gallery={gallery} />
        <Process />
        <Photobooth />
        {faq.length > 0 && <Faq questions={faq} />}
        <Contact endpoint={endpoint} />
      </main>
      <StickyCta />
    </>
  );
}
