import { listEntries } from '@/modules/cms/repository';
import type { Area } from '@/modules/cms/model';
import ContentEditor from './content-editor';

export default async function ContentPage({ area }: { area: Area }) {
  return <ContentEditor key={area} entries={await listEntries(area)} area={area} />;
}
