import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Image as ImageIcon, BarChart3, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { TrishulIcon, RudrakshaMalaIcon } from './ShivIcons';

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
      to: '/shiv-jap',
      label: copy.navShivJap,
      icon: TrishulIcon,
      match: (p: string) => p.startsWith('/shiv-jap'),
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
      className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-[#071E35]/15 bg-[#FBF8F0] shadow-[0_-4px_20px_rgba(7,30,53,0.14)] md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4">
        {items.map((item) => {
          const active = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition ${
                active ? 'font-bold text-[#751D2E]' : 'font-medium text-[#4B433C]'
              }`}
            >
              {active && (
                <span className="absolute top-0 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-b-full bg-[#EFA04A]" />
              )}
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.4]' : 'stroke-[1.85]'}`} />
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
      to: '/shiv-jap',
      label: copy.japNavHome,
      icon: TrishulIcon,
      match: (p: string) => p === '/shiv-jap',
    },
    {
      to: '/shiv-jap/jap',
      label: copy.japNavJap,
      icon: RudrakshaMalaIcon,
      match: (p: string) => p === '/shiv-jap/jap',
    },
    {
      to: '/shiv-jap/my-jap',
      label: copy.japNavMy,
      icon: BarChart3,
      match: (p: string) => p === '/shiv-jap/my-jap' || p === '/shiv-jap/top-10',
    },
    {
      to: '/shiv-jap/knowledge',
      label: copy.japNavKnowledge,
      icon: BookOpen,
      match: (p: string) => p.startsWith('/shiv-jap/knowledge'),
    },
  ];

  return (
    <nav
      aria-label="शिव जप नेविगेशन"
      className="pb-safe fixed right-0 bottom-0 left-0 z-40 border-t border-[#E3BC72]/30 bg-[#14100C] shadow-[0_-4px_24px_rgba(0,0,0,0.5)]"
    >
      <div className="mx-auto grid h-16 max-w-2xl grid-cols-4">
        {items.map((item) => {
          const active = item.match(location.pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition ${
                active ? 'font-bold text-[#F8E2B1]' : 'text-[#C8B296] hover:text-[#FFF7DD]'
              }`}
            >
              {active && (
                <span className="absolute top-0 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-b-full bg-gradient-to-r from-[#BFA16C] via-[#F8E2B1] to-[#BFA16C]" />
              )}
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
              <span className="text-[11px] leading-none whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
