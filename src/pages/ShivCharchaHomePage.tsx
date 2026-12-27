import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Droplets,
  Flame,
  Sparkles,
  Trophy,
  BarChart3,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { DEVOTIONAL_TAGLINES } from '../data/content';
import { formatIndianNumber } from '../utils/japLogic';

export const ShivCharchaHomePage: React.FC = () => {
  const { language, mantras, setSelectedMantraId, japStats, programmes } = useApp();
  const copy = UI_COPY[language];
  const dailyQuote = DEVOTIONAL_TAGLINES[new Date().getDate() % DEVOTIONAL_TAGLINES.length];

  return (
    <div className="min-h-screen-dvh bg-[#17120F] pb-safe-nav text-[#FFF2DC] animate-ds-fade">
      {/* Top Devotional Header */}
      <header className="pt-safe sticky top-0 z-30 border-b border-[#DAB775]/25 bg-[#17120F]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DAB775]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{copy.navHome}</span>
          </Link>
          <div className="flex items-center gap-2 text-base font-bold text-[#F4D898]">
            <Flame className="h-4 w-4 text-[#F4D898]" />
            <span>{copy.shivCharchaTitle}</span>
          </div>
          <Link
            to="/shiv-charcha/puja"
            className="rounded-full border border-[#DAB775]/45 bg-[#2B1D13] px-3 py-1 text-xs font-semibold text-[#F4D898]"
          >
            3D पूजा
          </Link>
        </div>
      </header>

      {/* Hero Banner matching Reference 02 */}
      <section className="relative overflow-hidden border-b border-[#DAB775]/20">
        <img
          src="/images/temple.webp"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#17120F] via-[#17120F]/65 to-[#17120F]/35"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-10 text-center sm:px-6 sm:py-14">
          <h1 className="font-devotional text-4xl font-extrabold text-[#F4D898] sm:text-5xl">
            {copy.shivCharchaTitle}
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#FFF2DC]/90 sm:text-base">
            नाम जप · 3D जल अभिषेक पूजा · शिव ज्ञान · स्तोत्र पुस्तकालय
          </p>
          <p className="mt-2 text-xs text-[#DAB775]">{dailyQuote}</p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/shiv-charcha/jap"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-b from-[#fff0c4] via-[#e7be6a] to-[#b98229] px-7 py-2.5 text-base font-bold text-[#231606] shadow-lg transition hover:brightness-105"
            >
              <Sparkles className="h-4 w-4" />
              <span>{copy.startNaamJap}</span>
            </Link>
            <Link
              to="/shiv-charcha/puja"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#F4D898]/60 bg-[#2C1E14] px-6 py-2.5 text-sm font-bold text-[#F4D898] transition hover:bg-[#3a281b]"
            >
              <Droplets className="h-4 w-4 text-[#9be0ff]" />
              <span>{copy.openPuja}</span>
            </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-7 sm:px-6">
        {/* Mantra Selector Row */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F4D898]">मंत्र चुनें और जप करें</h2>
            <Link to="/shiv-charcha/my-jap" className="text-xs font-semibold text-[#DAB775] hover:underline">
              सभी {mantras.length} मंत्र →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {mantras.slice(0, 4).map((m) => (
              <Link
                key={m.id}
                to="/shiv-charcha/jap"
                onClick={() => setSelectedMantraId(m.id)}
                className="group relative overflow-hidden rounded-2xl border border-[#DAB775]/35 bg-[#231811]"
              >
                <img
                  src={m.bgImage}
                  alt={m.name}
                  className="aspect-[16/10] w-full object-cover opacity-75 transition group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17120F]/95 via-[#17120F]/25 to-transparent" />
                <div className="absolute inset-x-2 bottom-2 text-center font-devotional text-sm font-bold text-[#F4D898]">
                  {m.name}
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Honest Summary Cards (personal exact counts + opt-in Top 10) */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            to="/shiv-charcha/my-jap"
            className="flex items-center justify-between rounded-2xl border border-[#DAB775]/30 bg-[#231811] p-5 transition hover:border-[#F4D898]/60"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#DAB775]">
                <BarChart3 className="h-4 w-4" />
                {copy.japNavMy}
              </div>
              <div className="mt-1 tabular-nums text-2xl font-extrabold text-[#FFF8E6]">
                {formatIndianNumber(japStats.totalJap)} जप
              </div>
              <div className="mt-0.5 text-xs text-[#C8B296]">
                पूर्ण मालाएँ: {formatIndianNumber(japStats.completedMalas)} ({copy.syncLabels[japStats.syncStatus]})
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#DAB775]" />
          </Link>

          <Link
            to="/shiv-charcha/puja"
            className="flex items-center justify-between rounded-2xl border border-[#DAB775]/30 bg-[#231811] p-5 transition hover:border-[#F4D898]/60"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9be0ff]">
                <Droplets className="h-4 w-4" />
                3D जल अभिषेक एवं पूजा
              </div>
              <div className="mt-1 text-lg font-bold text-[#FFF8E6]">जल · बेलपत्र · पुष्प · घंटी</div>
              <div className="mt-0.5 text-xs text-[#C8B296]">
                स्वतंत्र पूजा अनुभव (जप संख्या नहीं बदलती)
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#DAB775]" />
          </Link>

          <Link
            to="/shiv-charcha/top-10"
            className="flex items-center justify-between rounded-2xl border border-[#DAB775]/30 bg-[#231811] p-5 transition hover:border-[#F4D898]/60"
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F4D898]">
                <Trophy className="h-4 w-4" />
                {copy.japNavTop10}
              </div>
              <div className="mt-1 text-lg font-bold text-[#FFF8E6]">स्वैच्छिक साधक सूची</div>
              <div className="mt-0.5 text-xs text-[#C8B296]">डिफ़ॉल्ट रूप से निजी</div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#DAB775]" />
          </Link>
        </section>

        {/* Quick Knowledge Library Links */}
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#F4D898]">
              <BookOpen className="h-5 w-5" />
              शिव भक्ति पुस्तकालय
            </h2>
            <Link to="/shiv-charcha/knowledge" className="text-xs font-semibold text-[#DAB775] hover:underline">
              पूरा पुस्तकालय →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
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
                to={`/shiv-charcha/knowledge?tab=${item.tab}${item.id ? `&id=${item.id}` : ''}`}
                className="flex min-h-[58px] items-center justify-center rounded-2xl border border-[#DAB775]/30 bg-[#251A13] px-3 py-3 text-center text-sm font-bold text-[#F4D898] transition hover:border-[#F4D898] hover:bg-[#332419]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        {/* Honest Programme Schedule Section */}
        <section className="rounded-2xl border border-[#DAB775]/25 bg-[#201610] p-5">
          <div className="mb-3 flex items-center gap-2 text-base font-bold text-[#F4D898]">
            <Calendar className="h-4 w-4" />
            <h2>आगामी शिव चर्चा कार्यक्रम</h2>
          </div>
          {programmes.length === 0 ? (
            <p className="text-sm text-[#C8B296]">
              अभी कोई सत्यापित आगामी कार्यक्रम तिथि प्रकाशित नहीं है। अधिकृत तिथि एवं स्थान व्यवस्थापक द्वारा घोषित होते ही यहाँ दिखेंगे।
            </p>
          ) : (
            <div className="space-y-3">
              {programmes.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-[#DAB775]/20 bg-[#17120F] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-[#FFF8E6]">{p.title}</h3>
                    <span className="text-xs text-[#F4D898]">{p.date}</span>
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
          नोट: धार्मिक अभिव्यक्तियाँ एवं पूजा परंपराएँ व्यक्तिगत आस्था पर आधारित हैं; ये किसी चिकित्सीय, कानूनी या वित्तीय परिणाम की गारंटी नहीं हैं।
        </p>
      </main>
    </div>
  );
};
