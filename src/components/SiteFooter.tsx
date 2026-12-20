import Footer from '@/components/Footer';
import { LEGAL_ORDER, LEGAL_PAGES } from '@/legal';

export default function SiteFooter() {
  return (
    <Footer>
      {LEGAL_ORDER.map((key) => <a key={key} href={`/${key}`}>{LEGAL_PAGES[key].short}</a>)}
    </Footer>
  );
}
