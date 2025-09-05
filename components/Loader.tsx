"use client"
import dynamic from 'next/dynamic';

const LottiePlayer = dynamic(() =>
  import('@lottiefiles/react-lottie-player').then(mod => mod.Player), {
    ssr: false
  }
);

import animationData from '@/assets/loader.json';

export const Loader = () => (
  <div className='spinner flex h-screen justify-center items-center bg-opacity-50 bg-gradient-to-r from-primary to-secondary'>
    <LottiePlayer autoplay loop src={animationData} style={{ height: 200, width: 200 }} />
  </div>
);