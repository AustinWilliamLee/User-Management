import Partial from './partial';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <Partial>{children}
  </Partial>;
}
