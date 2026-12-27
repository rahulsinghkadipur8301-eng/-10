import React from 'react';
import { Link } from 'react-router-dom';
import { Users, ChevronRight, Bell, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { GALLERY_PHOTOS } from '../data/content';
import { PWAInstallBanner } from '../components/PWAInstallBanner';

export const HomePage: React.FC = () => {
  const { language, notices } = useApp();
  const copy = UI_COPY[language];
  const personalPhotos = GALLERY_PHOTOS.filter((p) => p.domain === 'personal').slice(0, 3);

  return (
    <main className="bg-[#FFF7E6] animate-ds-fade">
      {/* HERO — Exact Reference 03 warm ivory & saffron wave framing, balanced across desktop & mobile */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF9EE] via-[#FFF4DF] to-[#F7E3BE]">
        {/* Top subtle saffron edge accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#F28C18]/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 bottom-4 h-64 w-64 rounded-full bg-[#F5B041]/14 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-end gap-4 px-4 pt-5 sm:px-6 md:grid-cols-12 md:gap-8 md:pt-8">
          {/* Brand Title Block (desktop left, mobile compact centered) */}
          <div className="z-10 flex flex-col justify-center pb-2 text-center md:col-span-6 md:self-center md:pb-12 md:text-left lg:col-span-5">
            <h1 className="text-[2.15rem] leading-[1.08] font-extrabold tracking-tight text-[#590C16] sm:text-5xl lg:text-[3.4rem]">
              {copy.brandName}
            </h1>
            <p className="mt-2 text-base font-bold text-[#6E1A22] sm:text-xl">
              {copy.brandSub}
            </p>
            <div className="mx-auto mt-3 h-[4px] w-28 rounded-full bg-gradient-to-r from-[#F28C18] to-[#F5B041] md:mx-0" />
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#4E342A] sm:text-[15px] md:mx-0">
              {copy.janSamvadDesc}
            </p>
          </div>

          {/* Original Namaste Portrait — natural warm framing, zero face distortion/cropping */}
          <div className="relative flex justify-center md:col-span-6 md:justify-end lg:col-span-7">
            <div className="relative w-full max-w-[340px] sm:max-w-[410px] md:max-w-[470px] lg:max-w-[520px]">
              <img
                src="/images/dimple-portrait.webp"
                alt={copy.portraitAlt}
                width={520}
                height={520}
                className="relative z-10 block aspect-[4/4] w-full rounded-t-3xl object-cover object-top shadow-[0_12px_32px_rgba(89,12,22,0.12)] md:aspect-[5/4.4] md:rounded-t-[2rem]"
              />
            </div>
          </div>
        </div>

        {/* Flowing saffron bottom wave matching Reference 03 */}
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="relative z-20 -mt-1 block h-8 w-full sm:h-11"
        >
          <path
            d="M0,28 C280,68 580,-10 920,34 C1140,62 1320,24 1440,36 L1440,72 L0,72 Z"
            fill="#F28C18"
            opacity="0.88"
          />
          <path
            d="M0,44 C320,8 680,76 1040,42 C1220,26 1360,52 1440,48 L1440,72 L0,72 Z"
            fill="#FFF7E6"
          />
        </svg>
      </section>

      {/* Mobile Prominent Install Button Banner (auto-hides in standalone mode) */}
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        <PWAInstallBanner />
      </div>

      {/* EQUAL-HEIGHT FLAGSHIP PORTAL CARDS (Jan Samvad & Shiv Charcha) */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
          {/* Card 1: जनसंवाद (Civic Assistance) */}
          <div className="flex h-full flex-col items-center justify-between rounded-[24px] border-2 border-[#780A1B]/18 bg-gradient-to-b from-[#FFFDF8] to-[#F9ECD5] p-6 text-center shadow-[0_6px_22px_rgba(89,12,22,0.06)] transition hover:shadow-[0_10px_28px_rgba(89,12,22,0.11)] sm:p-8">
            <div className="flex flex-col items-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#780A1B]/10 text-[#780A1B]">
                <Users className="h-7 w-7 stroke-[2]" />
              </div>
              <h2 className="text-3xl font-extrabold text-[#590C16] sm:text-4xl">
                {copy.janSamvadTitle}
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#5B3E31]">
                {copy.janSamvadDesc}
              </p>
            </div>
            <Link
              to="/jan-samvad"
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#780A1B] px-7 py-3 text-base font-bold text-[#FFF7E6] shadow-md transition hover:bg-[#590C16]"
            >
              <span>{copy.janSamvadCta}</span>
              <ChevronRight className="h-5 w-5" />
            </Link>
          </div>

          {/* Card 2: शिव चर्चा (Devotional — honest CTAs pointing directly to real Puja, Knowledge & Naam Jap) */}
          <div className="relative flex h-full min-h-[260px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#1E1510] p-6 text-[#FFF2DC] shadow-[0_10px_28px_rgba(23,18,15,0.22)] sm:p-8">
            <img
              src="/images/temple.webp"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-x-[-1] object-cover object-left opacity-80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#17120F]/92 via-[#17120F]/72 to-[#17120F]/35"
            />

            <div className="relative z-10 flex h-full flex-col justify-between">
              <div className="max-w-sm">
                <h2 className="font-devotional text-3xl font-extrabold text-[#F4D898] sm:text-4xl">
                  {copy.shivCharchaTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#FFF2DC]/90">
                  {copy.shivCharchaDesc}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  to="/shiv-charcha/jap"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#F4D898] px-5 py-2 text-sm font-bold text-[#221506] shadow transition hover:bg-[#ffe7b3]"
                >
                  <span>{copy.startNaamJap}</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/shiv-charcha/puja"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#F4D898]/60 bg-[#2C1E14]/95 px-4 py-2 text-sm font-semibold text-[#FFF2DC] transition hover:bg-[#3e2b1d]"
                >
                  <span>{copy.openPuja}</span>
                </Link>
                <Link
                  to="/shiv-charcha/knowledge"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FFF7E6] px-4 py-2 text-sm font-semibold text-[#590C16] transition hover:bg-[#f6e8ce]"
                >
                  <span>{copy.openKnowledge}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GALLERY PREVIEW (Localized Titles, Captions & Alt Text) */}
      <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#590C16]">{copy.galleryTitle}</h2>
            <p className="mt-0.5 text-xs text-[#6B4A3A]">{copy.gallerySub}</p>
          </div>
          <Link
            to="/gallery"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-[#780A1B] hover:underline"
          >
            <span>{copy.viewAllGallery}</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {personalPhotos.map((photo) => {
            const loc = copy.galleryItems[photo.id];
            return (
              <Link
                key={photo.id}
                to="/gallery"
                className="group overflow-hidden rounded-2xl border border-[#780A1B]/12 bg-[#FFFDF8] shadow-sm transition hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#F9ECD5]">
                  <img
                    src={photo.src}
                    alt={loc?.alt || photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="text-sm font-bold text-[#590C16]">{loc?.title || photo.title}</h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#6B4A3A]">
                    {loc?.caption || photo.caption}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PUBLIC NOTICES */}
      {notices.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-8 sm:px-6">
          <div className="rounded-2xl border border-[#780A1B]/15 bg-[#FFFDF8] p-5">
            <div className="mb-3 flex items-center gap-2 text-base font-bold text-[#590C16]">
              <Bell className="h-4 w-4 text-[#F28C18]" />
              <h2>{copy.publicNoticesTitle}</h2>
            </div>
            <div className="space-y-2.5">
              {notices.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  className="rounded-xl border border-[#780A1B]/10 bg-[#FFF7E6] px-4 py-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#590C16]">{n.title}</span>
                    <span className="text-[11px] font-medium text-[#7A594A]">{n.publishedAt}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B352A]">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="border-t border-[#780A1B]/15 bg-[#F9ECD5] px-4 py-6 text-center text-xs text-[#5B3E31] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row sm:text-left">
          <div className="flex items-center gap-2.5">
            <img
              src="/branding/BJP_Original_Logo.svg"
              alt="BJP Official Logo"
              className="h-7 w-7 object-contain"
            />
            <div>
              <div className="font-bold text-[#590C16]">{copy.footerRights}</div>
              <div className="mt-0.5 text-[11px] text-[#6B4A3A]">{copy.privacyNote}</div>
            </div>
          </div>
          <Link
            to="/admin"
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#6B4A3A] hover:text-[#590C16]"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin</span>
          </Link>
        </div>
      </footer>
    </main>
  );
};
