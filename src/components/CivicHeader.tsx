import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe, ShieldCheck, Pause, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import type { Language } from '../data/content';

interface CivicHeaderProps {
  onHeightChange?: (h: number) => void;
  wallPaused?: boolean;
  onToggleWall?: () => void;
}

export const CivicHeader: React.FC<CivicHeaderProps> = ({
  onHeightChange,
  wallPaused = false,
  onToggleWall,
}) => {
  const { language, setLanguage } = useApp();
  const copy = UI_COPY[language];
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || !onHeightChange) return;
    const measure = () => onHeightChange(el.getBoundingClientRect().height);
    measure();
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [onHeightChange]);

  const navItems = [
    { to: '/', label: copy.navHome },
    { to: '/jan-samvad', label: copy.navJanSamvad },
    { to: '/shiv-jap', label: copy.navShivJap },
    { to: '/gallery', label: copy.navGallery },
  ];

  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  const langOptions: { code: Language; label: string }[] = [
    { code: 'hi', label: 'हिंदी' },
    { code: 'mr', label: 'मराठी' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#071E35]/12 bg-[#FBF8F0] text-[#071E35] shadow-[0_2px_14px_rgba(7,30,53,0.08)] pt-safe"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        {/* Official unmodified BJP SVG Logo + Brand Lockup */}
        <Link
          to="/"
          className="flex min-w-0 shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-[#EFA04A] sm:gap-3"
        >
          <img
            src="/branding/BJP_Original_Logo.svg"
            alt="BJP Official Logo"
            className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
          />
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="font-display-eczar truncate text-xl font-bold text-[#071E35] sm:text-[23px]">
              {copy.brandName}
            </span>
            <span className="truncate py-0.5 text-[11px] font-semibold leading-[1.35] tracking-wide text-[#751D2E] sm:text-xs">
              {copy.brandSub}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="मुख्य नेविगेशन" className="hidden items-center gap-1.5 md:flex">
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#071E35] text-[#FFF7DD] shadow-sm'
                    : 'text-[#282522] hover:bg-[#071E35]/8 hover:text-[#751D2E]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="ml-2 flex items-center gap-1 border-l border-[#071E35]/15 pl-3">
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`min-h-[36px] rounded-full px-2.5 text-xs font-bold transition whitespace-nowrap ${
                  language === opt.code
                    ? 'bg-[#EFA04A]/25 text-[#071E35] ring-1 ring-[#EFA04A]/60'
                    : 'text-[#5D534A] hover:bg-[#071E35]/6 hover:text-[#071E35]'
                }`}
                aria-label={`Language ${opt.label}`}
              >
                {opt.label}
              </button>
            ))}
            {onToggleWall && (
              <button
                type="button"
                onClick={onToggleWall}
                aria-pressed={wallPaused}
                aria-label={wallPaused ? copy.playWall : copy.pauseWall}
                title={wallPaused ? copy.playWall : copy.pauseWall}
                className="ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#071E35]/18 bg-white text-[#071E35] transition hover:bg-[#071E35]/8"
              >
                {wallPaused ? (
                  <Play className="h-3.5 w-3.5 text-[#751D2E]" />
                ) : (
                  <Pause className="h-3.5 w-3.5 text-[#751D2E]" />
                )}
              </button>
            )}
          </div>
        </nav>

        {/* Mobile Tools */}
        <div className="flex shrink-0 items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={() => setLanguage(language === 'hi' ? 'mr' : language === 'mr' ? 'en' : 'hi')}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#071E35]/20 bg-white px-3 text-xs font-bold text-[#071E35]"
            aria-label="भाषा बदलें"
          >
            <Globe className="h-3.5 w-3.5 text-[#751D2E]" />
            <span>{language === 'hi' ? 'हिंदी' : language === 'mr' ? 'मराठी' : 'EN'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'मेन्यू बंद करें' : 'मेन्यू खोलें'}
            aria-expanded={menuOpen}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#071E35] transition hover:bg-[#071E35]/8"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Subtle Saffron Divider */}
      <div
        className="h-[2.5px] w-full"
        style={{
          background:
            'linear-gradient(90deg, #751D2E 0%, #EFA04A 38%, #EFA04A 65%, #751D2E 100%)',
        }}
      />

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="border-b border-[#071E35]/15 bg-[#FBF8F0] px-4 py-4 shadow-xl md:hidden animate-ds-fade">
          <div className="grid grid-cols-2 gap-2.5">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={`flex min-h-[48px] items-center justify-center rounded-xl px-4 text-sm font-bold transition ${
                  isActive(item.to)
                    ? 'bg-[#071E35] text-[#FFF7DD]'
                    : 'bg-[#071E35]/6 text-[#282522]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[#071E35]/12 pt-3">
            <div className="flex items-center gap-1.5">
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.code);
                    setMenuOpen(false);
                  }}
                  className={`min-h-[36px] rounded-full px-3 text-xs font-bold ${
                    language === opt.code
                      ? 'bg-[#751D2E] text-[#FFF7DD]'
                      : 'bg-[#071E35]/8 text-[#282522]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-[#5D534A] hover:text-[#071E35]"
            >
              <ShieldCheck className="h-4 w-4 text-[#751D2E]" />
              <span>Admin</span>
            </Link>
          </div>

          {onToggleWall && (
            <button
              type="button"
              onClick={onToggleWall}
              aria-pressed={wallPaused}
              className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#071E35]/15 bg-white px-4 text-xs font-bold text-[#071E35]"
            >
              {wallPaused ? (
                <Play className="h-3.5 w-3.5 text-[#751D2E]" />
              ) : (
                <Pause className="h-3.5 w-3.5 text-[#751D2E]" />
              )}
              <span>{wallPaused ? copy.playWall : copy.pauseWall}</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};
