import { requireStaff } from '@/server/auth/guards';
import Navigation from '../navigation';

export default async function PrivateLayout({ children }: React.PropsWithChildren) {
  const staff = await requireStaff('dashboard');
  return <Navigation staff={staff}>{children}</Navigation>;
}
