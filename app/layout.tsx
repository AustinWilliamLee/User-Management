import { ToastProvider } from '@/context/ToastContext';
import '@/styles/layout.scss';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import 'primeicons/primeicons.css';
import { PrimeReactProvider } from 'primereact/api';
import 'primereact/resources/themes/lara-light-blue/theme.css';
import App from './App';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Work Flow System',
  description: 'CHID',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body className={inter.className}>
        <PrimeReactProvider>
          <ToastProvider>
            <App>{children}</App>
          </ToastProvider>
        </PrimeReactProvider>
      </body>
    </html>
  );
}
