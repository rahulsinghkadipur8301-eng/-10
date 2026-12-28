import React, { useEffect, useState } from 'react';

interface LaunchScreenProps {
  onDone: () => void;
}

export const LaunchScreen: React.FC<LaunchScreenProps> = ({ onDone }) => {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const startExit = window.setTimeout(() => setExiting(true), 320);
    const finish = window.setTimeout(() => onDone(), 580);
    return () => {
      window.clearTimeout(startExit);
      window.clearTimeout(finish);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 text-center select-none ${
        exiting ? 'animate-ds-splash-exit pointer-events-none' : ''
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 34%, #FFFDF8 0%, #FFF7E6 50%, #F9E3BD 86%, #F2C382 100%)',
      }}
      onClick={() => {
        setExiting(true);
        window.setTimeout(onDone, 220);
      }}
      role="status"
      aria-label="डिंपल सिंह — वार्ड 10"
    >
      <div className="relative mb-6">
        <div
          className="absolute -inset-3 rounded-full opacity-55 animate-ds-aura"
          style={{
            background:
              'radial-gradient(circle, rgba(242,140,24,0.45) 0%, rgba(242,140,24,0) 70%)',
          }}
        />
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-full p-1.5 bg-gradient-to-br from-[#FFFDF8] via-[#F9DFB4] to-[#F28C18] shadow-[0_14px_36px_rgba(120,10,27,0.18)]">
          <img
            src="/assets/portrait.webp"
            alt="डिंपल सिंह"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full rounded-full object-cover object-[50%_18%] border-2 border-[#FFF7E6]"
          />
        </div>
      </div>

      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#590C16]">
        डिंपल सिंह
      </h1>
      <div className="w-16 h-1 rounded-full bg-[#F28C18] my-2.5" />
      <p className="text-base sm:text-lg font-semibold text-[#780A1B]">वार्ड 10</p>

      <div className="mt-8 flex items-center gap-2 text-xs text-[#6B4A3A]">
        <img
          src="/branding/BJP_Original_Logo.svg"
          alt="BJP Logo"
          className="w-5 h-5 object-contain"
        />
        <span>वार्ड 10 · भाजपा</span>
      </div>
    </div>
  );
};
