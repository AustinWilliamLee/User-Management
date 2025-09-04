import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Work Flow System',
  description: 'CMS',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='card flex h-screen items-center justify-center w-full bg-slate-100'>
      {children}
    </div>
  );
}
