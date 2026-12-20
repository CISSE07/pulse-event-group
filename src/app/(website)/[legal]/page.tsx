import { notFound } from 'next/navigation';
import { LEGAL_ORDER, LEGAL_PAGES } from '@/legal';
import LegalPage from '@/features/legal/LegalPage';

export function generateStaticParams() {
  return LEGAL_ORDER.map((legal) => ({ legal }));
}

type Params = Promise<{ legal: string }>;

async function getPage(params: Params) {
  const { legal } = await params;
  const key = LEGAL_ORDER.find((item) => item === legal);
  if (!key) notFound();
  return key;
}

export async function generateMetadata({ params }: { params: Params }) {
  const key = await getPage(params);
  return { title: LEGAL_PAGES[key].title, alternates: { canonical: `/${key}` } };
}

export default async function Page({ params }: { params: Params }) {
  return <LegalPage page={await getPage(params)} />;
}
