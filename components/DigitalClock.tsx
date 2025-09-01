'use client';

import { Button } from 'primereact/button';
import { useEffect, useState } from 'react';

const DigitalClock = () => {
  const [time, setTime] = useState<Date>(new Date());
  const [is24Hour, setIs24Hour] = useState<boolean>(true);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formattedTime = () => {
    if (!mounted) return '';

    const hours = is24Hour
      ? time.getHours().toString().padStart(2, '0')
      : (time.getHours() % 12 || 12).toString().padStart(2, '0');
    const minutes = time.getMinutes().toString().padStart(2, '0');
    const seconds = time.getSeconds().toString().padStart(2, '0');
    const amPm = !is24Hour && time.getHours() >= 12 ? 'PM' : 'AM';

    return is24Hour
      ? `${hours}:${minutes}:${seconds}`
      : `${hours}:${minutes}:${seconds} ${amPm}`;
  };

  return (
    <div className='card'>
      <div className='flex flex-col items-center justify-center border py-8 rounded-lg border-primary  my-4 shadow-lg'>
        <div className='text-6xl font-semibold tracking-tight'>
          {formattedTime()}
        </div>
        <div className='mt-4 flex items-center'>
          <Button
            outlined={is24Hour ? false : true}
            severity='success'
            rounded
            onClick={() => setIs24Hour(true)}
            className='mx-5 font-bold focus:outline-none focus:shadow-none focus:border-none'
          >
            24-Hour Format
          </Button>
          <div className='mx-4'></div>
          <Button
            outlined={!is24Hour ? false : true}
            severity='success'
            rounded
            onClick={() => setIs24Hour(false)}
            className='font-bold focus:outline-none focus:shadow-none focus:border-none'
          >
            12-Hour Format
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DigitalClock;
