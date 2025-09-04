import { ToastProvider } from '@/context/ToastContext';
import '@/styles/layout.scss';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import 'primeicons/primeicons.css';
import { PrimeReactProvider } from 'primereact/api';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import App from './App';
import { auth } from '@/auth';
import { type Session } from 'next-auth';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Work Flow System',
  description: 'CHID',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  
  return (
    <html lang='en'>
      <body className={inter.className}>
        <PrimeReactProvider>
          <ToastProvider>
            <App session={session as Session}>{children}</App>
          </ToastProvider>
        </PrimeReactProvider>
      </body>
    </html>
  );
}
