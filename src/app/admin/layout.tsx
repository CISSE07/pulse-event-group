import './admin.css';

export const metadata = { title: 'Espace agence', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: React.PropsWithChildren) {
  return <div className="agency">{children}</div>;
}
