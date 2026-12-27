import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  Users,
  Flame,
  Image as ImageIcon,
  Flower2,
  Droplets,
  BarChart3,
  Trophy,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';

export const CivicBottomNav: React.FC = () => {
  const { language } = useApp();
  const copy = UI_COPY[language];
  const location = useLocation();

  const items = [
    { to: '/', label: copy.navHome, icon: Home, match: (p: string) => p === '/' },
    {
      to: '/jan-samvad',
      label: copy.navJanSamvad,
      icon: Users,
      match: (p: string) => p.startsWith('/jan-samvad'),
    },
    {
      to: '/shiv-charcha',
      label: copy.navShivCharcha,
      icon: Flame,
      match: (p: string) => p.startsWith('/shiv-charcha'),
    },
    {
      to: '/gallery',
      label: copy.navGallery,
      icon: ImageIcon,
      match: (p: string) => p.startsWith('/gallery'),
    },
  ];

  return (
    <nav
      aria-label="मोबाइल नेविगेशन"
      className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-[#780A1B]/15 bg-[#FFFDF8] shadow-[0_-4px_20px_rgba(89,12,22,0.08)] md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4">
        {items.map((item) => {
          const active = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition ${
                active ? 'font-bold text-[#780A1B]' : 'font-medium text-[#5B3E31]'
              }`}
            >
              {active && (
                <span className="absolute top-0 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-b-full bg-[#780A1B]" />
              )}
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export const DevotionalBottomNav: React.FC = () => {
  const { language } = useApp();
  const copy = UI_COPY[language];
  const location = useLocation();

  const items = [
    {
      to: '/shiv-charcha/jap',
      label: copy.japNavJap,
      icon: Flower2,
      match: (p: string) => p === '/shiv-charcha/jap',
    },
    {
      to: '/shiv-charcha/puja',
      label: copy.japNavPuja,
      icon: Droplets,
      match: (p: string) => p === '/shiv-charcha/puja',
    },
    {
      to: '/shiv-charcha/my-jap',
      label: copy.japNavMy,
      icon: BarChart3,
      match: (p: string) => p === '/shiv-charcha/my-jap',
    },
    {
      to: '/shiv-charcha/top-10',
      label: copy.japNavTop10,
      icon: Trophy,
      match: (p: string) => p === '/shiv-charcha/top-10',
    },
    {
      to: '/shiv-charcha/knowledge',
      label: copy.japNavKnowledge,
      icon: BookOpen,
      match: (p: string) => p.startsWith('/shiv-charcha/knowledge'),
    },
  ];

  return (
    <nav
      aria-label="शिव चर्चा नेविगेशन"
      // Opaque dark bar (no backdrop-blur over WebGL <canvas>)
      className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-[#DAB775]/35 bg-[#17120F] shadow-[0_-4px_24px_rgba(0,0,0,0.45)]"
    >
      <div className="mx-auto grid h-16 max-w-3xl grid-cols-5">
        {items.map((item) => {
          const active = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition ${
                active ? 'font-bold text-[#F4D898]' : 'text-[#C8B296] hover:text-[#FFF2DC]'
              }`}
            >
              {active && (
                <span className="absolute top-0 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-b-full bg-gradient-to-r from-[#B87943] via-[#F4D898] to-[#B87943]" />
              )}
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
              <span className="text-[10px] leading-none whitespace-nowrap sm:text-[11px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
