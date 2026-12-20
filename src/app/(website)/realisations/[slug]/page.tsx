import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { publicContent } from '@/modules/cms/repository';
import { CASE_STUDIES } from '@/data';
import CaseStudy from '@/features/realisations/CaseStudy';

type Params = Promise<{ slug: string }>;

async function getEvent(params: Params) {
  await connection();
  const { gallery } = await publicContent();
  const { slug } = await params;
  const index = gallery.findIndex((event) => event.slug === slug);
  if (index < 0) notFound();
  return {
    ev: gallery[index],
    data: CASE_STUDIES[slug] || {},
    next: gallery[(index + 1) % gallery.length],
  };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { ev, data } = await getEvent(params);
  return { title: data.title || ev.cat.toLowerCase(), alternates: { canonical: `/realisations/${ev.slug}` } };
}

export default async function Page({ params }: { params: Params }) {
  return <CaseStudy {...await getEvent(params)} />;
}
