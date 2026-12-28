import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Sparkles,
  Trophy,
  BarChart3,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { DEVOTIONAL_TAGLINES } from '../data/content';
import { formatIndianNumber } from '../utils/japLogic';
import { TenSecondPortrait } from '../components/TenSecondPortrait';
import { TrishulIcon } from '../components/ShivIcons';

const MANTRA_IMAGE_MAP: Record<string, string> = {
  'om-namah-shivaya': '/assets/shrine.jpg',
  'shri-shivay': '/assets/temple.webp',
  'radhe-radhe': '/assets/radha.webp',
  'sita-ram': '/assets/ram.webp',
};

export const ShivCharchaHomePage: React.FC = () => {
  const { language, mantras, setSelectedMantraId, japStats, dailySankalpMalas, programmes } = useApp();
  const copy = UI_COPY[language];
  const dailyQuote = DEVOTIONAL_TAGLINES[new Date().getDate() % DEVOTIONAL_TAGLINES.length];

  return (
    <div className="min-h-screen-dvh bg-[#110F0C] pb-safe-nav text-[#FFF7DD] animate-ds-fade">
      {/* Top Devotional Header with reserved 10-second portrait box */}
      <header className="pt-safe sticky top-0 z-30 border-b border-[#E3BC72]/25 bg-[#15120E]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[76px]">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-[#E3BC72] hover:bg-[#2A2015]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.navHome}</span>
          </Link>

          <div className="flex items-center gap-2 text-base font-bold text-[#F8E2B1] sm:text-lg">
            <TrishulIcon className="h-4.5 w-4.5 text-[#EFA04A]" />
            <span>{copy.shivJapTitle}</span>
          </div>

          <TenSecondPortrait />
        </div>
      </header>

      {/* Hero Banner using kit shrine art with subtle breathing camera motion */}
      <section className="relative overflow-hidden border-b border-[#E3BC72]/20 bg-[#15120E]">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="/assets/shrine.jpg"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-center opacity-70 animate-ds-temple-breathe"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#110D07]/95 via-[#110D07]/72 to-[#110D07]/35"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
          <p className="text-xs font-bold tracking-[0.18em] text-[#EFA04A] uppercase">
            ॐ नमः शिवाय
          </p>
          <h1 className="font-display-eczar mt-2 text-5xl font-bold text-[#F8E2B1] drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)] sm:text-6xl">
            {copy.shivJapTitle}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#FFF7DD]/90 sm:text-base">
            108 मनके। एक माला। मन की शांति के लिए आपका निजी साधना साथी।
          </p>
          <p className="mt-1.5 text-xs font-medium text-[#E3BC72]">{dailyQuote}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/shiv-jap/jap"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-gradient-to-r from-[#F6DF9C] to-[#D6AA55] px-7 text-base font-bold text-[#241605] shadow-lg transition hover:brightness-105"
            >
              <Sparkles className="h-4 w-4" />
              <span>{copy.startNaamJap}</span>
            </Link>
            <Link
              to="/shiv-jap/knowledge"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#F8E2B1]/60 bg-[#1B140E]/85 px-6 text-sm font-bold text-[#F8E2B1] transition hover:bg-[#2E2216]"
            >
              <BookOpen className="h-4 w-4 text-[#EFA04A]" />
              <span>{copy.openKnowledge}</span>
            </Link>
          </div>

          <p className="mt-4 text-xs text-[#C8B296]">
            बिना पंजीकरण · निजी एवं ऑफ़लाइन जप रिकॉर्ड
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6">
        {/* Real Personal Stats */}
        <section className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <Link
            to="/shiv-jap/my-jap"
            className="rounded-2xl border border-[#4C3B28] bg-[#1D1813] p-3.5 transition hover:border-[#E3BC72]/60 sm:p-5"
          >
            <small className="block text-[11px] font-medium text-[#C8B296] sm:text-xs">
              {copy.todayJap}
            </small>
            <strong className="mt-1 block tabular-nums text-2xl font-bold text-[#F8E2B1] sm:text-3xl">
              {formatIndianNumber(japStats.todayJap)}
            </strong>
            <small className="text-[11px] text-[#C8B296]">
              {formatIndianNumber(japStats.todayCompletedMalas)} माला पूर्ण
            </small>
          </Link>

          <Link
            to="/shiv-jap/my-jap"
            className="rounded-2xl border border-[#4C3B28] bg-[#1D1813] p-3.5 transition hover:border-[#E3BC72]/60 sm:p-5"
          >
            <small className="block text-[11px] font-medium text-[#C8B296] sm:text-xs">
              {copy.totalJap}
            </small>
            <strong className="mt-1 block tabular-nums text-2xl font-bold text-[#F8E2B1] sm:text-3xl">
              {formatIndianNumber(japStats.totalJap)}
            </strong>
            <small className="text-[11px] text-[#C8B296]">
              {formatIndianNumber(japStats.completedMalas)} माला पूर्ण
            </small>
          </Link>

          <Link
            to="/shiv-jap/my-jap"
            className="rounded-2xl border border-[#4C3B28] bg-[#1D1813] p-3.5 transition hover:border-[#E3BC72]/60 sm:p-5"
          >
            <small className="block text-[11px] font-medium text-[#C8B296] sm:text-xs">
              दैनिक संकल्प
            </small>
            <strong className="mt-1 block tabular-nums text-2xl font-bold text-[#F8E2B1] sm:text-3xl">
              {formatIndianNumber(japStats.todayCompletedMalas)} / {dailySankalpMalas}
            </strong>
            <small className="text-[11px] text-[#C8B296]">माला</small>
          </Link>
        </section>

        {/* Mantra Selector Row */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F8E2B1]">मंत्र चुनें और जप करें</h2>
            <Link to="/shiv-jap/jap" className="text-xs font-semibold text-[#E3BC72] hover:underline">
              सभी {mantras.length} मंत्र →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mantras.slice(0, 4).map((m) => (
              <Link
                key={m.id}
                to="/shiv-jap/jap"
                onClick={() => setSelectedMantraId(m.id)}
                className="group overflow-hidden rounded-2xl border border-[#634C30] bg-[#241A12] transition hover:border-[#E3BC72]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={MANTRA_IMAGE_MAP[m.id] ?? '/assets/temple.webp'}
                    alt={m.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="flex min-h-[52px] items-center justify-center px-2 py-2 text-center font-devotional text-sm font-bold text-[#FFF2DC]">
                  {m.name}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Knowledge & Records Row (NO Jal Abhishek) */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            to="/shiv-jap/my-jap"
            className="flex items-center justify-between rounded-2xl border border-[#4C3B28] bg-[#1D1813] p-5 transition hover:border-[#E3BC72]/65"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#E3BC72]">
                <BarChart3 className="h-4 w-4" />
                {copy.japNavMy}
              </div>
              <p className="mt-1 text-lg font-bold text-[#FFF7DD]">
                {formatIndianNumber(japStats.totalJap)} जप · {formatIndianNumber(japStats.completedMalas)} माला
              </p>
              <p className="mt-0.5 text-xs text-[#C8B296]">
                {copy.syncLabels[japStats.syncStatus]}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-[#E3BC72]" />
          </Link>

          <Link
            to="/shiv-jap/top-10"
            className="flex items-center justify-between rounded-2xl border border-[#4C3B28] bg-[#1D1813] p-5 transition hover:border-[#E3BC72]/65"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#EFA04A]">
                <Trophy className="h-4 w-4" />
                {copy.japNavTop10}
              </div>
              <p className="mt-1 text-lg font-bold text-[#FFF7DD]">स्वैच्छिक साधक सूची</p>
              <p className="mt-0.5 text-xs text-[#C8B296]">डिफ़ॉल्ट रूप से निजी</p>
            </div>
            <ChevronRight className="h-5 w-5 text-[#E3BC72]" />
          </Link>
        </section>

        {/* Shiv Knowledge Library Feature (Replaced Jal Abhishek slot) */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#F8E2B1]">
              <BookOpen className="h-5 w-5 text-[#EFA04A]" />
              महादेव को जानें — शिव ज्ञान पुस्तकालय
            </h2>
            <Link to="/shiv-jap/knowledge" className="text-xs font-semibold text-[#E3BC72] hover:underline">
              पूरा पुस्तकालय →
            </Link>
          </div>

          <div className="grid grid-cols-1 overflow-hidden rounded-[22px] border border-[#58432C] bg-[#211A13] md:grid-cols-2">
            <div className="min-h-[200px] overflow-hidden">
              <img
                src="/assets/temple.webp"
                alt="शिव मंदिर प्रतीकात्मक दर्शन"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div className="flex flex-col justify-center p-6">
              <h3 className="font-display-eczar text-2xl font-bold text-[#F8E2B1] sm:text-3xl">
                शिव का स्वरूप एवं स्तोत्र
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#D7C6AE]">
                शिव चालीसा, शिव आरती, रुद्राष्टकम्, लिंगाष्टकम्, 12 ज्योतिर्लिंग, रुद्राक्ष और सोमवार व्रत मार्गदर्शन — बिना इंटरनेट के पढ़ने योग्य।
              </p>
              <div className="mt-5">
                <Link
                  to="/shiv-jap/knowledge"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#F6DF9C] to-[#D6AA55] px-6 text-sm font-bold text-[#241605]"
                >
                  <span>शिव ज्ञान पढ़ें</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'शिव चालीसा', tab: 'texts', id: 'shiv-chalisa' },
              { label: 'शिव आरती', tab: 'texts', id: 'shiv-aarti' },
              { label: 'रुद्राष्टकम्', tab: 'texts', id: 'rudrashtakam' },
              { label: 'लिंगाष्टकम्', tab: 'texts', id: 'lingashtakam' },
              { label: '12 ज्योतिर्लिंग', tab: 'jyotirlinga', id: '' },
              { label: 'प्रश्नोत्तरी', tab: 'quiz', id: '' },
            ].map((item) => (
              <Link
                key={item.label}
                to={`/shiv-jap/knowledge?tab=${item.tab}${item.id ? `&id=${item.id}` : ''}`}
                className="flex min-h-[56px] items-center justify-center rounded-2xl border border-[#4B3B29] bg-[#211A13] px-3 py-3 text-center text-sm font-bold text-[#F8E2B1] transition hover:border-[#E3BC72] hover:bg-[#312418]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Honest Programme Schedule */}
        <section className="rounded-2xl border border-[#4C3B28] bg-[#1D1813] p-5">
          <div className="mb-3 flex items-center gap-2 text-base font-bold text-[#F8E2B1]">
            <Calendar className="h-4 w-4 text-[#EFA04A]" />
            <h2>आगामी कार्यक्रम</h2>
          </div>
          {programmes.length === 0 ? (
            <p className="text-sm text-[#C8B296]">
              अभी कोई सत्यापित आगामी कार्यक्रम तिथि प्रकाशित नहीं है। अधिकृत तिथि एवं स्थान व्यवस्थापक द्वारा घोषित होते ही यहाँ दिखेंगे।
            </p>
          ) : (
            <div className="space-y-3">
              {programmes.map((p) => (
                <div key={p.id} className="rounded-xl border border-[#4C3B28] bg-[#14100C] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-[#FFF7DD]">{p.title}</h3>
                    <span className="text-xs text-[#E3BC72]">{p.date}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#C8B296]">
                    {p.venue} · {p.time}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="text-center text-[11px] leading-relaxed text-[#C8B296]/75">
          नोट: धार्मिक अभिव्यक्तियाँ व्यक्तिगत आस्था पर आधारित हैं; ये किसी चिकित्सीय, कानूनी या वित्तीय परिणाम की गारंटी नहीं हैं।
        </p>
      </main>
    </div>
  );
};
