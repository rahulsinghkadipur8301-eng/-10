import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

/**
 * Small top-right reserved portrait thumbnail on Shiv Jap entry.
 * - Shows original transparent `/assets/portrait.webp` at opacity 1 for 9.5s, then 0.5s fade ending at 10.0s.
 * - Instant hide at 10s under prefers-reduced-motion.
 * - Reserved box guarantees ZERO layout shift after fade completes.
 * - Controlled by a session-visit ref in AppContext so chanting, mantra/language switches, or subpage navigation NEVER restart it.
 */
export const TenSecondPortrait: React.FC = () => {
  const { devotionalPortraitActive, devotionalPortraitExpiresAt, finishDevotionalPortrait } = useApp();
  const [phase, setPhase] = useState<'visible' | 'fading' | 'hidden'>(() =>
    devotionalPortraitActive ? 'visible' : 'hidden'
  );
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (!devotionalPortraitActive || !devotionalPortraitExpiresAt) {
      setPhase('hidden');
      return;
    }

    reducedMotionRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const remainingMs = devotionalPortraitExpiresAt - Date.now();
    if (remainingMs <= 0) {
      setPhase('hidden');
      finishDevotionalPortrait();
      return;
    }

    setPhase('visible');

    const fadeDelay = reducedMotionRef.current ? remainingMs : Math.max(0, remainingMs - 500);
    const fadeTimer = window.setTimeout(() => {
      if (!reducedMotionRef.current) {
        setPhase('fading');
      }
    }, fadeDelay);

    const hideTimer = window.setTimeout(() => {
      setPhase('hidden');
      finishDevotionalPortrait();
    }, remainingMs);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [devotionalPortraitActive, devotionalPortraitExpiresAt, finishDevotionalPortrait]);

  return (
    <div
      aria-hidden="true"
      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[#E3BC72]/35 bg-[#FBF8F0]/10 sm:h-16 sm:w-16 lg:h-[72px] lg:w-[72px]"
      style={{
        visibility: phase === 'hidden' ? 'hidden' : 'visible',
        opacity: phase === 'visible' ? 1 : 0,
        transition: reducedMotionRef.current ? 'none' : 'opacity 0.5s ease',
        pointerEvents: 'none',
      }}
    >
      <img
        src="/assets/portrait.webp"
        alt=""
        className="h-full w-full object-contain object-bottom pt-1"
      />
    </div>
  );
};
