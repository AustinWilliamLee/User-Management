'use client';

// import Footer from '@/components/Footer';
import { Loader } from '@/components/Loader';
import Navigation from '@/components/Navigation';
import { useEffect, useState } from 'react';

export default function Partial({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timeout);
  }, []);

  if (loading) return <Loader />;

  return (
    <>
      <Navigation />
      <section className='flex flex-col p-10 ml-20 gap-5'>
        {children}
        {/* <Footer /> */}
      </section>
    </>
  );
}
