import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Globe, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import type { Language } from '../data/content';

export const CivicHeader: React.FC = () => {
  const { language, setLanguage } = useApp();
  const copy = UI_COPY[language];
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: copy.navHome },
    { to: '/jan-samvad', label: copy.navJanSamvad },
    { to: '/shiv-charcha', label: copy.navShivCharcha },
    { to: '/gallery', label: copy.navGallery },
  ];

  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  const langOptions: { code: Language; label: string }[] = [
    { code: 'hi', label: 'हिन्दी' },
    { code: 'mr', label: 'मराठी' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFF7E6]/96 backdrop-blur-md pt-safe">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-[68px] flex items-center justify-between gap-4">
        {/* Official BJP SVG Logo + Brand Lockup */}
        <Link
          to="/"
          className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#780A1B] rounded-lg"
        >
          <img
            src="/branding/BJP_Original_Logo.svg"
            alt="BJP Official Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0"
          />
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2.5 min-w-0 leading-tight">
            <span className="text-lg sm:text-[22px] font-extrabold text-[#590C16] whitespace-nowrap">
              {copy.brandName}
            </span>
            <span className="hidden sm:inline text-[#780A1B]/35 font-light" aria-hidden="true">
              |
            </span>
            <span className="text-[11px] sm:text-sm font-semibold text-[#590C16]/85 whitespace-nowrap">
              {copy.brandSub}
            </span>
          </div>
        </Link>

        {/* Desktop Nav Pills (Exact Reference 03 Style) */}
        <nav
          aria-label="मुख्य नेविगेशन"
          className="hidden md:flex items-center gap-2 shrink-0"
        >
          {navItems.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#780A1B] text-[#FFF7E6] shadow-sm'
                    : 'text-[#30221E] hover:bg-[#F9ECD5] hover:text-[#780A1B]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="ml-2 pl-3 border-l border-[#780A1B]/15 flex items-center gap-1">
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`px-2 py-1 rounded text-xs font-semibold transition whitespace-nowrap ${
                  language === opt.code
                    ? 'bg-[#F28C18]/20 text-[#590C16]'
                    : 'text-[#6B4A3A] hover:text-[#590C16]'
                }`}
                aria-label={`Language ${opt.label}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </nav>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'मेन्यू बंद करें' : 'मेन्यू खोलें'}
          aria-expanded={menuOpen}
          className="md:hidden min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-[#590C16] hover:bg-[#F9ECD5] transition shrink-0"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Thin Flowing Saffron Accent Line (Reference 03 Signature) */}
      <div
        className="w-full h-[3px]"
        style={{
          background:
            'linear-gradient(90deg, #F28C18 0%, #F9B855 45%, #F28C18 75%, #C9660B 100%)',
        }}
      />

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-[#FFFDF8] border-b border-[#780A1B]/15 px-4 py-4 shadow-lg animate-ds-fade">
          <div className="grid grid-cols-2 gap-2 mb-4">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-semibold text-center transition min-h-[44px] flex items-center justify-center ${
                  isActive(item.to)
                    ? 'bg-[#780A1B] text-[#FFF7E6]'
                    : 'bg-[#F9ECD5] text-[#30221E]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#780A1B]/10">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#590C16]">
              <Globe className="w-4 h-4" />
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => {
                    setLanguage(opt.code);
                    setMenuOpen(false);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg ${
                    language === opt.code
                      ? 'bg-[#780A1B] text-white'
                      : 'bg-[#F9ECD5] text-[#30221E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <Link
              to="/admin"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B4A3A] hover:text-[#590C16] px-2 py-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
