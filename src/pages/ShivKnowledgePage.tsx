import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  HelpCircle,
  MapPin,
  Minus,
  Plus,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KNOWLEDGE_ARTICLES, SHIV_QUIZ, TWELVE_JYOTIRLINGAS } from '../data/content';
import { SACRED_TEXTS } from '../data/stotras';

export const ShivKnowledgePage: React.FC = () => {
  const { bookmarkedArticles, toggleBookmark } = useApp();
  const [searchParams] = useSearchParams();

  const initialTab = (searchParams.get('tab') as 'texts' | 'articles' | 'jyotirlinga' | 'quiz') || 'texts';
  const initialTextId = searchParams.get('id') || SACRED_TEXTS[0].id;

  const [tab, setTab] = useState<'texts' | 'articles' | 'jyotirlinga' | 'quiz'>(initialTab);
  const [query, setQuery] = useState('');
  const [activeTextId, setActiveTextId] = useState(initialTextId);
  const [fontScale, setFontScale] = useState(1); // 0.9 to 1.45
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  const activeText = useMemo(
    () => SACRED_TEXTS.find((t) => t.id === activeTextId) ?? SACRED_TEXTS[0],
    [activeTextId]
  );

  const filteredTexts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SACRED_TEXTS;
    return SACRED_TEXTS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.subtitle.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return KNOWLEDGE_ARTICLES;
    return KNOWLEDGE_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="min-h-screen-dvh bg-[#17120F] pb-safe-nav text-[#FFF2DC] animate-ds-fade">
      <header className="pt-safe sticky top-0 z-30 border-b border-[#DAB775]/25 bg-[#17120F]">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link
            to="/shiv-charcha"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DAB775]"
          >
            <ArrowLeft className="h-4 w-4" /> शिव चर्चा
          </Link>
          <h1 className="text-lg font-bold text-[#F4D898]">शिव ज्ञान एवं पाठ</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.max(0.85, +(s - 0.1).toFixed(2)))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DAB775]/35 text-[#F4D898]"
              aria-label="फ़ॉन्ट छोटा करें"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.min(1.45, +(s + 0.1).toFixed(2)))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DAB775]/35 text-[#F4D898]"
              aria-label="फ़ॉन्ट बड़ा करें"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 py-5">
        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-1">
            {([
              ['texts', 'चालीसा / स्तोत्र'],
              ['articles', 'पूजा ज्ञान'],
              ['jyotirlinga', '12 ज्योतिर्लिंग'],
              ['quiz', 'प्रश्नोत्तरी'],
            ] as Array<[typeof tab, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  tab === id ? 'bg-[#F4D898] text-[#221506]' : 'text-[#C8B296] hover:text-[#FFF8E6]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {(tab === 'texts' || tab === 'articles') && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#C8B296]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="खोजें (चालीसा, आरती, रुद्राक्ष...)"
                className="h-10 w-full rounded-full border border-[#DAB775]/30 bg-[#221811] pr-3 pl-9 text-xs text-[#FFF8E6]"
              />
            </div>
          )}
        </div>

        {/* Verified Public-Domain Sacred Texts Reader */}
        {tab === 'texts' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <aside className="space-y-2 lg:col-span-4">
              {filteredTexts.map((t) => {
                const active = t.id === activeText.id;
                const saved = bookmarkedArticles.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTextId(t.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition ${
                      active
                        ? 'border-[#F4D898] bg-[#2F2117]'
                        : 'border-[#DAB775]/20 bg-[#221811] hover:border-[#DAB775]/45'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="text-[10px] font-semibold text-[#DAB775]">{t.category}</div>
                      <div className="font-devotional text-sm font-bold text-[#FFF8E6]">{t.title}</div>
                      <div className="truncate text-[11px] text-[#C8B296]">{t.subtitle}</div>
                    </div>
                    {saved && <BookmarkCheck className="h-4 w-4 shrink-0 text-[#F4D898]" />}
                  </button>
                );
              })}
            </aside>

            <article className="rounded-2xl border border-[#DAB775]/30 bg-[#211711] p-5 sm:p-7 lg:col-span-8">
              <div className="flex items-start justify-between gap-3 border-b border-[#DAB775]/20 pb-4">
                <div>
                  <span className="text-[11px] font-semibold text-[#DAB775]">
                    {activeText.category} · {activeText.sourceNote}
                  </span>
                  <h2 className="mt-1 font-devotional text-2xl font-extrabold text-[#F4D898] sm:text-3xl">
                    {activeText.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#C8B296]">{activeText.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeText.id)}
                  aria-label="बुकमार्क"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DAB775]/35 bg-[#17120F] text-[#F4D898]"
                >
                  {bookmarkedArticles.includes(activeText.id) ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div
                className="mt-5 space-y-5 font-devotional leading-relaxed text-[#FFF6E5]"
                style={{ fontSize: `${Math.round(fontScale * 17)}px` }}
              >
                {activeText.verses.map((v, i) => (
                  <p key={i} className="whitespace-pre-line border-b border-[#DAB775]/10 pb-4 last:border-b-0">
                    {v}
                  </p>
                ))}
              </div>

              {activeText.meaningNote && (
                <div className="mt-5 rounded-xl border border-[#DAB775]/25 bg-[#17120F] p-4 text-xs leading-relaxed text-[#D8C2A2]">
                  {activeText.meaningNote}
                </div>
              )}

              <p className="mt-4 text-[11px] text-[#C8B296]/70">
                ऑडियो पाठ: अधिकृत व सत्यापित ऑडियो फ़ाइलें प्रशासक पैनल से जोड़े जाने के बाद उपलब्ध होंगी।
              </p>
            </article>
          </div>
        )}

        {/* Devotional Knowledge Articles */}
        {tab === 'articles' && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredArticles.map((art) => (
              <article
                key={art.id}
                className="rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#DAB775]">
                      <BookOpen className="h-3.5 w-3.5" />
                      {art.category} · {art.readMinutes} मिनट
                    </div>
                    <h2 className="mt-1 font-devotional text-lg font-bold text-[#F4D898]">
                      {art.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(art.id)}
                    aria-label="सहेजें"
                    className="p-1.5 text-[#F4D898]"
                  >
                    {bookmarkedArticles.includes(art.id) ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4 opacity-70" />
                    )}
                  </button>
                </div>
                <div
                  className="mt-3 space-y-2 text-[#FFF2DC]/90"
                  style={{ fontSize: `${Math.round(fontScale * 14)}px` }}
                >
                  {art.content.map((p, idx) => (
                    <p key={idx} className="leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>
                <p className="mt-3 text-[10px] text-[#C8B296]/75">स्रोत: {art.source}</p>
              </article>
            ))}
          </div>
        )}

        {/* 12 Jyotirlingas */}
        {tab === 'jyotirlinga' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TWELVE_JYOTIRLINGAS.map((j, idx) => (
              <div
                key={j.id}
                className="rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#DAB775]">#{idx + 1}</span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#C8B296]">
                    <MapPin className="h-3 w-3" /> {j.state}
                  </span>
                </div>
                <h2 className="mt-1 font-devotional text-xl font-bold text-[#F4D898]">{j.name}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#FFF2DC]/85">{j.summary}</p>
                {j.note && <p className="mt-2 text-[10px] text-[#DAB775]/80">* {j.note}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Interactive Quiz */}
        {tab === 'quiz' && (
          <div className="space-y-4">
            {SHIV_QUIZ.map((q, qi) => {
              const chosen = quizAnswers[q.id];
              const answered = chosen !== undefined;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#DAB775]/25 bg-[#221811] p-5"
                >
                  <div className="flex items-start gap-2 font-bold text-[#F4D898]">
                    <HelpCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      {qi + 1}. {q.question}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, oi) => {
                      const isCorrect = oi === q.answerIndex;
                      const isPicked = oi === chosen;
                      let cls = 'border-[#DAB775]/30 bg-[#17120F] text-[#FFF2DC]';
                      if (answered) {
                        if (isCorrect) cls = 'border-emerald-400 bg-emerald-950/70 text-emerald-200';
                        else if (isPicked) cls = 'border-rose-400 bg-rose-950/70 text-rose-200';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                          className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p className="mt-3 text-xs leading-relaxed text-[#D8C2A2]">{q.explanation}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
