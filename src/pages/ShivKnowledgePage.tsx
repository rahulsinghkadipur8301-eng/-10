import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  HelpCircle,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { KNOWLEDGE_ARTICLES, SHIV_QUIZ, TWELVE_JYOTIRLINGAS } from '../data/content';
import { SACRED_TEXTS } from '../data/stotras';
import { TrishulIcon } from '../components/ShivIcons';

const FONT_SCALE_KEY = 'ds_reader_font_scale_v1';

interface AccordionItemProps {
  id: string;
  open: boolean;
  onToggle: () => void;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  children: React.ReactNode;
}

const AccordionItem: React.FC<AccordionItemProps> = ({
  id,
  open,
  onToggle,
  eyebrow,
  title,
  subtitle,
  icon,
  trailing,
  children,
}) => {
  const triggerId = `acc-trigger-${id}`;
  const panelId = `acc-panel-${id}`;

  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-colors ${
        open
          ? 'border-[#D8B475]/65 bg-[#241A13]'
          : 'border-[#D8B475]/22 bg-[#1E1610] hover:border-[#D8B475]/45'
      }`}
    >
      <div className="flex items-center gap-1 pr-2">
        <button
          id={triggerId}
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-h-[60px] min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left focus-visible:outline-[#EA963F]"
        >
          {icon && (
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D8B475]/12 text-[#F4E6CB]">
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <div className="text-[11px] font-semibold tracking-wide text-[#D8B475]">{eyebrow}</div>
            )}
            <div className="font-devotional text-base font-bold text-[#F4E6CB] sm:text-lg">
              {title}
            </div>
            {subtitle && (
              <div className="mt-0.5 truncate text-xs text-[#C8B296]">{subtitle}</div>
            )}
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[#D8B475] transition-transform duration-200 ${
              open ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>
        {trailing}
      </div>

      {/* Smooth 220ms inline grid-row reveal — NO permanent max-height clipping */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className={`ds-accordion-grid ${open ? 'ds-accordion-open' : ''}`}
      >
        <div className="ds-accordion-inner">
          <div className="border-t border-[#D8B475]/18 px-4 pt-4 pb-6 sm:px-6">{children}</div>
        </div>
      </div>
    </div>
  );
};

export const ShivKnowledgePage: React.FC = () => {
  const { bookmarkedArticles, toggleBookmark, language } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = (searchParams.get('tab') as 'texts' | 'articles' | 'jyotirlinga' | 'quiz') || 'texts';
  const deepLinkId = searchParams.get('id') || null;

  const [tab, setTab] = useState<'texts' | 'articles' | 'jyotirlinga' | 'quiz'>(initialTab);
  const [query, setQuery] = useState('');
  // Collapsed by default unless opened via explicit deep link (?id=...)
  const [openTextId, setOpenTextId] = useState<string | null>(
    initialTab === 'texts' ? deepLinkId : null
  );
  const [openArticleId, setOpenArticleId] = useState<string | null>(
    initialTab === 'articles' ? deepLinkId : null
  );
  const [openJyotirlingaId, setOpenJyotirlingaId] = useState<string | null>(
    initialTab === 'jyotirlinga' ? deepLinkId : null
  );

  const [fontScale, setFontScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(FONT_SCALE_KEY));
      if (Number.isFinite(saved) && saved >= 0.85 && saved <= 1.45) return saved;
    } catch {
      // ignore
    }
    return 1;
  });

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(fontScale));
    } catch {
      // ignore
    }
  }, [fontScale]);

  // Support changing deep link parameters cleanly
  useEffect(() => {
    const tParam = searchParams.get('tab') as 'texts' | 'articles' | 'jyotirlinga' | 'quiz' | null;
    const idParam = searchParams.get('id');
    if (tParam && ['texts', 'articles', 'jyotirlinga', 'quiz'].includes(tParam)) {
      setTab(tParam);
      if (idParam) {
        if (tParam === 'texts') setOpenTextId(idParam);
        if (tParam === 'articles') setOpenArticleId(idParam);
        if (tParam === 'jyotirlinga') setOpenJyotirlingaId(idParam);
      }
    } else if (idParam) {
      setOpenTextId(idParam);
    }
  }, [searchParams]);

  const handleTabChange = (nextTab: typeof tab) => {
    setTab(nextTab);
    setQuery('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', nextTab);
    nextParams.delete('id');
    setSearchParams(nextParams, { replace: true });
  };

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

  const filteredJyotirlingas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TWELVE_JYOTIRLINGAS;
    return TWELVE_JYOTIRLINGAS.filter(
      (j) =>
        j.name.toLowerCase().includes(q) ||
        j.state.toLowerCase().includes(q) ||
        j.summary.toLowerCase().includes(q)
    );
  }, [query]);

  const answeredCount = Object.keys(quizAnswers).length;
  const correctCount = SHIV_QUIZ.filter((q) => quizAnswers[q.id] === q.answerIndex).length;

  const readerPx = Math.round(fontScale * 19);

  return (
    <div className="min-h-screen-dvh bg-[#191510] pb-[calc(6rem+env(safe-area-inset-bottom,0px))] text-[#F4E6CB] animate-ds-fade">
      <header className="pt-safe sticky top-0 z-30 border-b border-[#D8B475]/25 bg-[#191510]">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-4 sm:h-16">
          <Link
            to="/shiv-jap"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#D8B475] hover:text-[#F4E6CB]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{language === 'en' ? 'Shiv Jap' : 'शिव जप'}</span>
          </Link>
          <div className="flex items-center gap-1.5">
            <TrishulIcon className="h-4 w-4 text-[#EA963F]" />
            <h1 className="font-display-eczar text-lg font-bold text-[#F4E6CB] sm:text-xl">
              {language === 'en' ? 'Shiv Knowledge' : 'शिव ज्ञान एवं पाठ'}
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.max(0.85, +(s - 0.1).toFixed(2)))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B475]/35 text-[#F4E6CB] hover:bg-[#D8B475]/12"
              aria-label="A-"
              title="A-"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.min(1.45, +(s + 0.1).toFixed(2)))}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D8B475]/35 text-[#F4E6CB] hover:bg-[#D8B475]/12"
              aria-label="A+"
              title="A+"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-5 px-4 py-5">
        {/* Section Tabs + Search */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label={language === 'en' ? 'Knowledge sections' : 'ज्ञान अनुभाग'}
            className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-[#D8B475]/25 bg-[#221912] p-1"
          >
            {([
              ['texts', language === 'en' ? 'Texts' : 'चालीसा / स्तोत्र'],
              ['articles', language === 'en' ? 'Puja Guide' : 'पूजा ज्ञान'],
              ['jyotirlinga', language === 'en' ? '12 Jyotirlinga' : '12 ज्योतिर्लिंग'],
              ['quiz', language === 'en' ? 'Quiz' : 'प्रश्नोत्तरी'],
            ] as Array<[typeof tab, string]>).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={tab === id}
                onClick={() => handleTabChange(id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-bold transition sm:text-sm ${
                  tab === id
                    ? 'bg-[#D8B475] text-[#1D1408]'
                    : 'text-[#C8B296] hover:text-[#F4E6CB]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab !== 'quiz' && (
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#C8B296]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  language === 'en'
                    ? 'Search (Chalisa, Aarti...)'
                    : 'खोजें (चालीसा, आरती, रुद्राक्ष...)'
                }
                aria-label={language === 'en' ? 'Search library' : 'पुस्तकालय खोजें'}
                className="min-h-[44px] w-full rounded-full border border-[#D8B475]/30 bg-[#221912] pr-4 pl-10 text-sm text-[#F4E6CB] placeholder:text-[#9A886E]"
              />
            </div>
          )}
        </div>

        {/* Inline Accordions: Verified Public-Domain Sacred Texts */}
        {tab === 'texts' && (
          <section className="space-y-3" aria-label="चालीसा एवं स्तोत्र">
            <p className="text-xs text-[#C8B296]">
              {language === 'en'
                ? 'Tap any title to expand the complete traditional text inline.'
                : 'किसी भी शीर्षक पर टैप करके सम्पूर्ण पारंपरिक पाठ वहीं नीचे पढ़ें।'}
            </p>
            {filteredTexts.length === 0 ? (
              <p className="rounded-2xl border border-[#D8B475]/20 bg-[#1E1610] p-6 text-center text-sm text-[#C8B296]">
                {language === 'en' ? 'No matching text found.' : 'कोई मिलता हुआ पाठ नहीं मिला।'}
              </p>
            ) : (
              filteredTexts.map((t) => {
                const open = openTextId === t.id;
                const saved = bookmarkedArticles.includes(t.id);
                return (
                  <AccordionItem
                    key={t.id}
                    id={`text-${t.id}`}
                    open={open}
                    onToggle={() => setOpenTextId((prev) => (prev === t.id ? null : t.id))}
                    eyebrow={t.category}
                    title={t.title}
                    subtitle={t.subtitle}
                    icon={<BookOpen className="h-4.5 w-4.5 text-[#D8B475]" />}
                    trailing={
                      <button
                        type="button"
                        onClick={() => toggleBookmark(t.id)}
                        aria-label={saved ? 'बुकमार्क हटाएँ' : 'बुकमार्क करें'}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#D8B475] transition hover:bg-[#D8B475]/12"
                      >
                        {saved ? (
                          <BookmarkCheck className="h-4.5 w-4.5" />
                        ) : (
                          <Bookmark className="h-4.5 w-4.5 opacity-65" />
                        )}
                      </button>
                    }
                  >
                    <p className="mb-4 text-xs text-[#C8B296]">{t.sourceNote}</p>
                    <div
                      className="space-y-5 font-devotional leading-[1.95] text-[#FFF6E5]"
                      style={{ fontSize: `${readerPx}px` }}
                    >
                      {t.verses.map((v, i) => (
                        <p
                          key={i}
                          className="whitespace-pre-line border-b border-[#D8B475]/12 pb-4 last:border-b-0 last:pb-0"
                        >
                          {v}
                        </p>
                      ))}
                    </div>

                    {t.meaningNote && (
                      <div className="mt-5 rounded-xl border border-[#D8B475]/22 bg-[#16110C] p-4 text-xs leading-relaxed text-[#D8C2A2] sm:text-sm">
                        {t.meaningNote}
                      </div>
                    )}
                  </AccordionItem>
                );
              })
            )}
          </section>
        )}

        {/* Inline Accordions: Puja Knowledge */}
        {tab === 'articles' && (
          <section className="space-y-3" aria-label="पूजा ज्ञान">
            <p className="text-xs text-[#C8B296]">
              {language === 'en'
                ? 'Devotional traditions are presented respectfully as beliefs, not factual guarantees.'
                : 'धार्मिक मान्यताएँ पारंपरिक आस्था एवं आध्यात्मिक समझ के रूप में प्रस्तुत हैं।'}
            </p>
            {filteredArticles.map((art) => {
              const open = openArticleId === art.id;
              const saved = bookmarkedArticles.includes(art.id);
              return (
                <AccordionItem
                  key={art.id}
                  id={`art-${art.id}`}
                  open={open}
                  onToggle={() => setOpenArticleId((prev) => (prev === art.id ? null : art.id))}
                  eyebrow={`${art.category} · ${art.readMinutes} ${language === 'en' ? 'min' : 'मिनट'}`}
                  title={art.title}
                  subtitle={art.summary}
                  icon={<BookOpen className="h-4.5 w-4.5 text-[#D8B475]" />}
                  trailing={
                    <button
                      type="button"
                      onClick={() => toggleBookmark(art.id)}
                      aria-label={saved ? 'बुकमार्क हटाएँ' : 'सहेजें'}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#D8B475] transition hover:bg-[#D8B475]/12"
                    >
                      {saved ? (
                        <BookmarkCheck className="h-4.5 w-4.5" />
                      ) : (
                        <Bookmark className="h-4.5 w-4.5 opacity-65" />
                      )}
                    </button>
                  }
                >
                  <div
                    className="space-y-3 leading-[1.85] text-[#F4E6CB]/92"
                    style={{ fontSize: `${Math.round(fontScale * 16)}px` }}
                  >
                    {art.content.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                  <p className="mt-4 text-xs text-[#C8B296]/80">
                    {language === 'en' ? 'Source:' : 'स्रोत:'} {art.source}
                  </p>
                </AccordionItem>
              );
            })}
          </section>
        )}

        {/* Inline Accordions: 12 Jyotirlingas */}
        {tab === 'jyotirlinga' && (
          <section className="space-y-2.5" aria-label="12 ज्योतिर्लिंग">
            {filteredJyotirlingas.map((j, idx) => {
              const open = openJyotirlingaId === j.id;
              return (
                <AccordionItem
                  key={j.id}
                  id={`jyo-${j.id}`}
                  open={open}
                  onToggle={() => setOpenJyotirlingaId((prev) => (prev === j.id ? null : j.id))}
                  eyebrow={`#${idx + 1} · ${j.state}`}
                  title={j.name}
                  icon={<MapPin className="h-4 w-4 text-[#EA963F]" />}
                >
                  <p
                    className="leading-relaxed text-[#F4E6CB]/92"
                    style={{ fontSize: `${Math.round(fontScale * 16)}px` }}
                  >
                    {j.summary}
                  </p>
                  {j.note && (
                    <p className="mt-3 rounded-lg bg-[#16110C] px-3 py-2 text-xs text-[#D8B475]/90">
                      * {j.note}
                    </p>
                  )}
                </AccordionItem>
              );
            })}
          </section>
        )}

        {/* Offline Devotional Quiz */}
        {tab === 'quiz' && (
          <section className="space-y-4" aria-label="प्रश्नोत्तरी">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8B475]/25 bg-[#221912] px-4 py-3.5">
              <div className="text-sm font-semibold text-[#F4E6CB]">
                {language === 'en'
                  ? `Progress: ${answeredCount} / ${SHIV_QUIZ.length} · Correct: ${correctCount}`
                  : `प्रगति: ${answeredCount} / ${SHIV_QUIZ.length} · सही उत्तर: ${correctCount}`}
              </div>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={() => setQuizAnswers({})}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#D8B475]/40 px-4 text-xs font-bold text-[#F4E6CB] hover:bg-[#D8B475]/12"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{language === 'en' ? 'Restart' : 'फिर से शुरू करें'}</span>
                </button>
              )}
            </div>

            {SHIV_QUIZ.map((q, qi) => {
              const chosen = quizAnswers[q.id];
              const answered = chosen !== undefined;
              return (
                <article
                  key={q.id}
                  className="rounded-2xl border border-[#D8B475]/25 bg-[#221912] p-5"
                >
                  <div className="flex items-start gap-2.5 text-base font-bold text-[#F4E6CB]">
                    <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D8B475]" />
                    <span>
                      {qi + 1}. {q.question}
                    </span>
                  </div>
                  <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, oi) => {
                      const isCorrect = oi === q.answerIndex;
                      const isPicked = oi === chosen;
                      let cls =
                        'border-[#D8B475]/30 bg-[#191510] text-[#F4E6CB] hover:border-[#D8B475]/65';
                      if (answered) {
                        if (isCorrect) cls = 'border-emerald-400 bg-emerald-950/70 text-emerald-200';
                        else if (isPicked) cls = 'border-rose-400 bg-rose-950/70 text-rose-200';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oi }))}
                          className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <p className="mt-3 rounded-xl bg-[#16110C] p-3 text-xs leading-relaxed text-[#D8C2A2] sm:text-sm">
                      {q.explanation}
                    </p>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
};
