import SiteFooter from '@/components/SiteFooter';

export default function WebsiteLayout({ children }: React.PropsWithChildren) {
  return <>{children}<SiteFooter /></>;
}
