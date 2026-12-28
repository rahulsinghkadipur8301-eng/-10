import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Flame, ChevronRight, Bell, Pause, Play, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { PWAInstallBanner } from '../components/PWAInstallBanner';
import { SiteFooter } from '../components/SiteFooter';

interface HomePageProps {
  wallPaused: boolean;
  onToggleWall: () => void;
}

const HOME_PREVIEW_PHOTOS = [
  { id: 'g-group', src: '/assets/group.webp' },
  { id: 'g-raksha', src: '/assets/rakhi.webp' },
  { id: 'g-welcome', src: '/assets/welcome.webp' },
];

export const HomePage: React.FC<HomePageProps> = ({ wallPaused, onToggleWall }) => {
  const { language, notices } = useApp();
  const copy = UI_COPY[language];

  return (
    <main className="relative z-10 min-h-[100dvh] bg-transparent">
      {/* HERO: 3 reserved grid columns on desktop (identity | isolated portrait | CTAs).
          Strictly stacked on mobile/tablet (<lg / <900px) so ZERO text overlaps portrait. */}
      <section className="relative flex min-h-[calc(100svh-var(--wall-top)-var(--ds-nav-h))] flex-col justify-end overflow-x-clip lg:min-h-[calc(100svh-var(--wall-top))]">
        {/* Subtle bottom atmospheric grounding behind portrait base only */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#071E35]/78 via-[#071E35]/35 to-transparent"
        />

        <div className="relative mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-2.5 px-4 pt-3 pb-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end lg:gap-4 lg:px-10 lg:pt-4 lg:pb-0">
          {/* Column 1: Identity */}
          <div className="z-20 flex flex-col items-center justify-center text-center lg:self-center lg:pb-14">
            <div className="inline-flex items-center gap-2.5 text-sm font-bold tracking-wide text-[#EFA04A] drop-shadow-[0_2px_8px_rgba(7,30,53,0.95)] sm:text-base lg:text-lg">
              <span className="h-[1px] w-6 bg-[#EFA04A]" aria-hidden="true" />
              <span>{copy.roleKicker}</span>
              <span className="h-[1px] w-6 bg-[#EFA04A]" aria-hidden="true" />
            </div>

            <h1 className="font-display-eczar ds-hero-shadow mt-2 text-[clamp(2.55rem,6vw,4.9rem)] leading-[1.08] font-bold tracking-[-0.015em] text-[#FFF7DD]">
              {copy.brandName}
            </h1>

            <p className="mt-1.5 text-base font-bold text-[#FFF7DD] drop-shadow-[0_2px_10px_rgba(7,30,53,0.9)] sm:text-lg lg:text-xl">
              {copy.wardLabel}
            </p>

            {/* Subtle rotating civic line */}
            <div className="relative mt-3 h-7 w-full max-w-xs overflow-hidden text-sm font-semibold text-[#F3C48D] sm:text-base">
              <span className="ds-rotator-item absolute inset-0 flex items-center justify-center">
                {copy.rotatorLine1}
              </span>
              <span className="ds-rotator-item-delay absolute inset-0 flex items-center justify-center opacity-0">
                {copy.rotatorLine2}
              </span>
            </div>
          </div>

          {/* Column 2: Centered Isolated Original Transparent Portrait (NEVER overlapped by text) */}
          <div className="relative z-10 flex w-full items-end justify-center self-end">
            {/* Soft radial warmth solely behind shoulders — keeps original face lighting untouched */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 h-[68%] w-[82%] max-w-[460px] rounded-full bg-[#EFA04A]/14 blur-3xl"
            />
            <img
              src="/assets/portrait.webp"
              alt={copy.portraitAlt}
              fetchPriority="high"
              className="portrait-bottom-blend relative z-10 block h-auto w-[min(86%,390px)] max-h-[42svh] object-contain object-bottom lg:w-full lg:max-h-[calc(100svh-var(--wall-top)-12px)] lg:max-w-[540px]"
            />
          </div>

          {/* Column 3: Civic Jan Samvad & Shiv Jap Actions */}
          <div className="z-20 flex flex-col items-center justify-center pb-2 text-center lg:self-center lg:pb-14">
            <div className="hidden items-center gap-2.5 text-sm font-bold text-[#EFA04A] lg:inline-flex lg:text-base">
              <span className="h-[1px] w-6 bg-[#EFA04A]" aria-hidden="true" />
              <span>{copy.rotatorLine1}</span>
              <span className="h-[1px] w-6 bg-[#EFA04A]" aria-hidden="true" />
            </div>

            <h2 className="font-display-eczar ds-hero-shadow mt-1 hidden text-[clamp(2.1rem,4vw,3.9rem)] leading-[1.1] font-bold text-[#FFF7DD] lg:block">
              {copy.janSamvadTitle}
            </h2>

            <p className="mt-2 hidden max-w-[290px] text-sm font-semibold leading-relaxed text-[#FFF7DD]/92 drop-shadow-[0_2px_10px_rgba(7,30,53,0.9)] lg:block lg:text-base">
              {copy.janSamvadHeroNote}
            </p>

            <div className="mt-1.5 flex w-full max-w-md flex-nowrap items-center justify-center gap-2.5 sm:flex-wrap sm:gap-3 lg:mt-5">
              <Link
                to="/jan-samvad"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#EFA04A] px-4 text-sm font-bold text-[#071E35] shadow-[0_8px_24px_rgba(7,30,53,0.45)] transition hover:bg-[#f6b164] sm:min-h-[52px] sm:flex-initial sm:gap-2 sm:px-6 sm:text-base"
              >
                <span>{copy.janSamvadCta}</span>
                <ChevronRight className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
              </Link>
              <Link
                to="/shiv-jap"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#FFF7DD]/75 bg-[#071E35]/80 px-4 text-sm font-bold text-[#FFF7DD] transition hover:bg-[#071E35] sm:min-h-[52px] sm:flex-initial sm:gap-2 sm:px-6 sm:text-base"
              >
                <Flame className="h-4 w-4 shrink-0 text-[#EFA04A]" />
                <span>{copy.navShivJap}</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={onToggleWall}
              aria-pressed={wallPaused}
              className="mt-2 inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[#FFF7DD]/35 bg-[#071E35]/78 px-4 text-xs font-semibold text-[#FFF7DD]/92 transition hover:bg-[#071E35] lg:mt-3 lg:min-h-[40px]"
            >
              {wallPaused ? <Play className="h-3.5 w-3.5 text-[#EFA04A]" /> : <Pause className="h-3.5 w-3.5 text-[#EFA04A]" />}
              <span>{wallPaused ? copy.playWall : copy.pauseWall}</span>
            </button>
          </div>
        </div>
      </section>

      {/* BELOW-THE-FOLD SECTIONS over the slightly faded GlobalPhotoWall */}
      <div className="relative z-10 mx-auto max-w-6xl space-y-10 px-4 pt-10 pb-8 sm:px-6 lg:space-y-12 lg:pt-14">

        {/* PWA Install Banner (auto-hidden when installed) */}
        <PWAInstallBanner />

        {/* Section 1: Flagship Services (Jan Samvad & Shiv Jap) */}
        <section>
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#EFA04A] uppercase">
                {copy.wardLabel}
              </p>
              <h2 className="font-display-eczar mt-1 text-3xl font-bold text-[#FFF7DD] drop-shadow-[0_2px_10px_rgba(7,30,53,0.85)] sm:text-4xl">
                {language === 'en' ? 'Services' : 'सेवाएँ'}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2">
            {/* Jan Samvad Civic Card */}
            <article className="flex h-full flex-col justify-between rounded-[24px] border border-[#071E35]/12 bg-[#FBF8F0]/96 p-6 text-[#282522] shadow-[0_14px_38px_rgba(4,16,30,0.34)] sm:p-8">
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#751D2E]/10 text-[#751D2E]">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="font-display-eczar text-3xl font-bold text-[#071E35]">
                  {copy.janSamvadTitle}
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#4E463F] sm:text-[15px]">
                  {copy.janSamvadDesc}
                </p>
              </div>
              <div className="mt-6">
                <Link
                  to="/jan-samvad"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#751D2E] px-6 text-sm font-bold text-[#FFF7DD] shadow-md transition hover:bg-[#5b1523]"
                >
                  <span>{copy.janSamvadCta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>

            {/* Shiv Jap Devotional Card (NO Jal Abhishek) */}
            <article className="relative flex h-full min-h-[250px] flex-col justify-between overflow-hidden rounded-[24px] border border-[#E3BC72]/35 bg-[#18120C] p-6 text-[#FFF7DD] shadow-[0_14px_38px_rgba(4,16,30,0.42)] sm:p-8">
              <img
                src="/assets/shrine.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#14100C]/95 via-[#14100C]/78 to-[#14100C]/35"
              />
              <div className="relative z-10">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3BC72]/18 text-[#F8E2B1]">
                  <Flame className="h-6 w-6" />
                </div>
                <h3 className="font-display-eczar text-3xl font-bold text-[#F8E2B1]">
                  {copy.shivJapTitle}
                </h3>
                <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#FFF7DD]/88 sm:text-[15px]">
                  {copy.shivJapDesc}
                </p>
              </div>
              <div className="relative z-10 mt-6 flex flex-wrap gap-2.5">
                <Link
                  to="/shiv-jap/jap"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-[#F6DF9C] to-[#D6AA55] px-6 text-sm font-bold text-[#241605] shadow-md transition hover:brightness-105"
                >
                  <span>{copy.startNaamJap}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/shiv-jap/knowledge"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#F8E2B1]/55 bg-[#14100C]/70 px-5 text-sm font-bold text-[#FFF7DD] transition hover:bg-[#2A2015]"
                >
                  <span>{copy.openKnowledge}</span>
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Section 2: Original Ward 10 Gallery Preview */}
        <section>
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display-eczar text-3xl font-bold text-[#FFF7DD] drop-shadow-[0_2px_10px_rgba(7,30,53,0.85)] sm:text-4xl">
                {copy.galleryTitle}
              </h2>
              <p className="mt-1 text-sm text-[#FFF7DD]/82">{copy.gallerySub}</p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full bg-[#FBF8F0]/14 px-4 text-sm font-bold text-[#EFA04A] transition hover:bg-[#FBF8F0]/22"
            >
              <span>{copy.viewAllGallery}</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {HOME_PREVIEW_PHOTOS.map((item) => {
              const loc = copy.galleryItems[item.id];
              return (
                <Link
                  key={item.id}
                  to="/gallery"
                  className="group overflow-hidden rounded-[20px] border border-[#071E35]/10 bg-[#FBF8F0]/96 text-[#282522] shadow-[0_10px_28px_rgba(4,16,30,0.32)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(4,16,30,0.42)]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#071E35]/10">
                    <img
                      src={item.src}
                      alt={loc?.alt || ''}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-bold text-[#071E35]">
                      {loc?.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#5A5047]">
                      {loc?.caption}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Section 3: Public Notices */}
        {notices.length > 0 && (
          <section className="rounded-[24px] border border-[#071E35]/10 bg-[#FBF8F0]/96 p-6 text-[#282522] shadow-[0_12px_32px_rgba(4,16,30,0.32)] sm:p-7">
            <div className="mb-4 flex items-center gap-2.5 text-lg font-bold text-[#071E35]">
              <Bell className="h-5 w-5 text-[#EFA04A]" />
              <h2 className="font-display-eczar text-2xl">{copy.publicNoticesTitle}</h2>
            </div>
            <div className={`grid grid-cols-1 gap-3 ${notices.length > 1 ? 'md:grid-cols-2' : ''}`}>
              {notices.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl border border-[#071E35]/10 bg-white px-4 py-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#071E35]">{n.title}</span>
                    <span className="text-xs font-medium text-[#751D2E]">{n.publishedAt}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E463F]">{n.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Proper Full-Width Footer */}
      <SiteFooter />
    </main>
  );
};
