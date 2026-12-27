import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Layers,
  Lock,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Undo2,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import {
  MALA_SIZE,
  formatIndianNumber,
  getIstDateKey,
  getMantraBreakdown,
} from '../utils/japLogic';
import {
  playSoftTapChime,
  playSoftTempleBell,
  supportsVibration,
  triggerCompletionHaptic,
  triggerStartHaptic,
  triggerTapHaptic,
  type HapticStrength,
} from '../utils/haptics';
import { RudrakshaMala3D } from '../components/RudrakshaMala3D';
import { NativeBottomSheet } from '../components/NativeBottomSheet';
import type { QualityTier } from '../three/webglUtils';

const THEME_STYLES: Record<string, string> = {
  'shiva-temple':
    'radial-gradient(circle at 50% 34%, rgba(218,183,117,0.22), rgba(23,18,15,0.88) 65%)',
  kailash:
    'radial-gradient(circle at 50% 34%, rgba(164,198,235,0.24), rgba(16,22,30,0.9) 68%)',
  'radha-krishna':
    'radial-gradient(circle at 50% 34%, rgba(242,140,177,0.24), rgba(28,14,22,0.9) 68%)',
  'sita-ram':
    'radial-gradient(circle at 50% 34%, rgba(245,176,65,0.25), rgba(30,18,10,0.9) 68%)',
};

export const NaamJapPage: React.FC = () => {
  const {
    language,
    mantras,
    selectedMantraId,
    setSelectedMantraId,
    japStats,
    tapJap,
    undoJap,
    resetJap,
    recordManualEntry,
    hapticPrefs,
    updateHapticPrefs,
  } = useApp();
  const copy = UI_COPY[language];

  const activeMantra = useMemo(
    () => mantras.find((m) => m.id === selectedMantraId) ?? mantras[0],
    [mantras, selectedMantraId]
  );

  const mantraStats = useMemo(
    () => getMantraBreakdown(japStats, activeMantra.id),
    [japStats, activeMantra.id]
  );

  const [tapPulseKey, setTapPulseKey] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [focusLock, setFocusLock] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showManualSheet, setShowManualSheet] = useState(false);
  const [quality, setQuality] = useState<QualityTier>('standard');

  // Manual entry sheet state
  const [manualMalas, setManualMalas] = useState('1');
  const [manualExtra, setManualExtra] = useState('0');
  const [manualDate, setManualDate] = useState(getIstDateKey());
  const [manualNote, setManualNote] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const feedbackTimer = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  const showNotice = useCallback((msg: string) => {
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    setFeedback(msg);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  // Gentle start haptic on session entry
  useEffect(() => {
    triggerStartHaptic(hapticPrefs);
    // Request Screen Wake Lock while actively chanting
    const requestWakeLock = async () => {
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        if (nav.wakeLock && document.visibilityState === 'visible') {
          wakeLockRef.current = await nav.wakeLock.request('screen');
        }
      } catch {
        // unsupported or denied — graceful no-op
      }
    };
    requestWakeLock();

    const onVisChange = () => {
      if (document.visibilityState === 'hidden') {
        wakeLockRef.current?.release().catch(() => undefined);
        wakeLockRef.current = null;
      } else {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      wakeLockRef.current?.release().catch(() => undefined);
      wakeLockRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTap = useCallback(() => {
    const res = tapJap(activeMantra.id);
    setTapPulseKey((k) => k + 1);
    if (res.completedMala) {
      triggerCompletionHaptic(hapticPrefs);
      playSoftTempleBell(hapticPrefs.soundEnabled);
      setCelebrating(true);
      showNotice(`108 पूर्ण — कुल ${formatIndianNumber(res.completedMalasForMantra)} माला`);
      window.setTimeout(() => setCelebrating(false), 1800);
    } else {
      triggerTapHaptic(hapticPrefs);
      playSoftTapChime(hapticPrefs.soundEnabled);
    }
  }, [activeMantra.id, hapticPrefs, showNotice, tapJap]);

  const handleUndo = () => {
    const ok = undoJap(activeMantra.id);
    if (ok) showNotice('अंतिम जप वापस लिया गया।');
  };

  const handleReset = () => {
    const removed = resetJap(activeMantra.id);
    if (removed > 0) {
      showNotice(`चालू अधूरी माला रीसेट (${removed} जप) — पूर्ण मालाएँ सुरक्षित हैं।`);
    }
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const malas = Number(manualMalas || 0);
    const extra = Number(manualExtra || 0);
    const res = recordManualEntry({
      mantraId: activeMantra.id,
      malas,
      extraJap: extra,
      istDate: manualDate,
      note: manualNote,
    });
    if (res.error) {
      setManualError(res.error);
      return;
    }
    setManualError(null);
    setShowManualSheet(false);
    setManualMalas('1');
    setManualExtra('0');
    setManualNote('');
    showNotice(`मैनुअल जप जोड़ा गया (+${formatIndianNumber(malas * MALA_SIZE + extra)})।`);
  };

  const accentText =
    activeMantra.accent === 'rose'
      ? 'text-[#f9b5cd]'
      : activeMantra.accent === 'amber'
        ? 'text-[#ffd080]'
        : 'text-[#F4D898]';

  const buttonGrad =
    activeMantra.accent === 'rose'
      ? 'from-[#f49ab9] via-[#e26d97] to-[#b53e6a] text-[#280b17]'
      : activeMantra.accent === 'amber'
        ? 'from-[#ffe19c] via-[#f5b041] to-[#c96a16] text-[#2a1404]'
        : 'from-[#fff0c4] via-[#e7be6a] to-[#b98229] text-[#231606]';

  return (
    <div
      className="relative flex min-h-screen-dvh w-full flex-col overflow-hidden bg-[#140e0b] text-[#FFF2DC]"
      onClick={() => {
        if (focusLock) handleTap();
      }}
    >
      {/* Background artwork per mantra theme (solid dark vignette, no blur over WebGL) */}
      <img
        src={activeMantra.bgImage}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: THEME_STYLES[activeMantra.themeId] || THEME_STYLES['shiva-temple'] }}
      />

      {/* Top Navigation & Mantra Picker (hidden behind minimal unlock button when Focus Lock active) */}
      <header
        className="pt-safe relative z-20 flex items-center justify-between gap-2 px-4 py-3"
        onClick={(e) => e.stopPropagation()}
      >
        <Link
          to="/shiv-charcha"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#DAB775]/45 bg-[#1B130E]/95 px-3 text-sm font-medium text-[#FFF2DC]"
        >
          <ArrowLeft className="h-4 w-4 text-[#F4D898]" />
          <span className="hidden sm:inline">{copy.back}</span>
        </Link>

        {!focusLock ? (
          <select
            value={activeMantra.id}
            onChange={(e) => setSelectedMantraId(e.target.value)}
            aria-label="मंत्र चुनें"
            className="h-10 max-w-[205px] flex-1 truncate rounded-full border border-[#DAB775]/45 bg-[#1B130E]/95 px-3 text-center text-sm font-semibold text-[#F4D898] outline-none sm:max-w-xs"
          >
            {mantras.map((m) => (
              <option key={m.id} value={m.id} className="bg-[#1B130E] text-[#FFF2DC]">
                {m.name}
              </option>
            ))}
          </select>
        ) : (
          <span className="rounded-full border border-[#F4D898]/50 bg-[#2A1D12] px-3 py-1 text-xs font-semibold text-[#F4D898]">
            फोकस मोड — कहीं भी स्पर्श करें
          </span>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFocusLock((v) => !v)}
            className={`flex h-10 w-10 items-center justify-center rounded-full border ${
              focusLock
                ? 'border-[#F4D898] bg-[#46301b] text-[#F4D898]'
                : 'border-[#DAB775]/40 bg-[#1B130E]/95 text-[#FFF2DC]'
            }`}
            aria-label={focusLock ? 'फोकस लॉक खोलें' : 'फोकस लॉक चालू करें'}
            title="फोकस लॉक / कहीं भी स्पर्श करें"
          >
            {focusLock ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => updateHapticPrefs({ soundEnabled: !hapticPrefs.soundEnabled })}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DAB775]/40 bg-[#1B130E]/95 text-[#F4D898]"
            aria-label={hapticPrefs.soundEnabled ? 'ध्वनि बंद करें' : 'ध्वनि चालू करें'}
          >
            {hapticPrefs.soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-70" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DAB775]/40 bg-[#1B130E]/95 text-[#F4D898]"
            aria-label="जप सेटिंग"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content Layout: 3D Mala Centerpiece + Clear Side / Footer Counters */}
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-3 px-4 pb-[calc(5.1rem+env(safe-area-inset-bottom,0px))] lg:flex-row lg:gap-10">
        {/* Center: 3D Grooved 108 + Meru Rudraksha Mala */}
        <div
          className="relative flex w-full max-w-[390px] flex-col items-center"
          onClick={(e) => {
            if (!focusLock) e.stopPropagation();
          }}
        >
          {celebrating && (
            <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-[#F4D898] bg-[#3C2812] px-3 py-1 text-xs font-bold text-[#F4D898]">
              <Sparkles className="h-3.5 w-3.5" />
              एक माला पूर्ण (108 जप)
            </div>
          )}

          <RudrakshaMala3D
            remainingJap={mantraStats.remainingJap}
            tapPulseKey={tapPulseKey}
            accent={activeMantra.accent}
            quality={quality}
            onTap={handleTap}
          >
            <div className="px-6 text-center">
              <div className={`font-devotional text-2xl font-bold leading-snug sm:text-[26px] ${accentText}`}>
                {activeMantra.name}
              </div>
              <div className="mt-2 tabular-nums text-4xl font-extrabold tracking-tight text-[#FFF8E6] sm:text-[42px]">
                {mantraStats.remainingJap}{' '}
                <span className="text-xl font-semibold text-[#F4D898]/80">/ {MALA_SIZE}</span>
              </div>
              <div className="mt-1 text-xs font-medium text-[#F4D898]">
                {copy.completedMalasLabel}:{' '}
                <strong className="tabular-nums text-sm text-[#FFF8E6]">
                  {formatIndianNumber(mantraStats.completedMalas)}
                </strong>
              </div>
            </div>
          </RudrakshaMala3D>

          {feedback && (
            <div
              role="status"
              className="mt-1 rounded-full border border-[#DAB775]/45 bg-[#2A1D13] px-3.5 py-1 text-xs font-medium text-[#F4D898]"
            >
              {feedback}
            </div>
          )}

          {/* Primary Tap Button + Undo/Reset */}
          <div className="mt-2 flex w-full max-w-[330px] items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-[#DAB775]/40 bg-[#221811] text-[#F4D898] active:scale-95"
              aria-label="एक जप वापस लें"
              title="वापस लें (Undo)"
            >
              <Undo2 className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleTap}
              className={`h-13 flex-1 rounded-2xl bg-gradient-to-b font-devotional text-xl font-bold shadow-lg transition-transform active:scale-[0.97] ${buttonGrad}`}
            >
              {copy.tapToChant} (+1)
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-[#DAB775]/40 bg-[#221811] text-[#F4D898] active:scale-95"
              aria-label="अधूरी माला रीसेट करें"
              title="चालू माला रीसेट"
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Right / Bottom Permanent Stats Column (distinct Selected Mantra vs All-Mantra totals!) */}
        {!focusLock && (
          <aside
            className="grid w-full max-w-sm grid-cols-2 gap-2.5 lg:grid-cols-1"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-2xl border border-[#DAB775]/35 bg-[#1D150F]/95 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#F4D898]">
                <CalendarDays className="h-3.5 w-3.5" />
                {copy.todayJap} ({activeMantra.shortLabel})
              </div>
              <div className="mt-1 tabular-nums text-xl font-extrabold text-[#FFF8E6]">
                {formatIndianNumber(mantraStats.todayJap)}
              </div>
              <div className="text-[11px] text-[#FFF2DC]/70">
                पूर्ण मालाएँ: {formatIndianNumber(mantraStats.todayCompletedMalas)}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DAB775]/35 bg-[#1D150F]/95 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#F4D898]">
                <Layers className="h-3.5 w-3.5" />
                {copy.totalJap} ({activeMantra.shortLabel})
              </div>
              <div className="mt-1 tabular-nums text-xl font-extrabold text-[#FFF8E6]">
                {formatIndianNumber(mantraStats.totalJap)}
              </div>
              <div className="text-[11px] text-[#FFF2DC]/70">
                पूर्ण मालाएँ: {formatIndianNumber(mantraStats.completedMalas)}
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border border-[#DAB775]/30 bg-[#18110C]/95 p-3 lg:col-span-1">
              <div className="text-[11px] font-semibold text-[#DAB775]">
                {copy.allMantrasTotalLabel}
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="tabular-nums text-lg font-bold text-[#FFF8E6]">
                  {formatIndianNumber(japStats.totalJap)} जप
                </span>
                <span className="tabular-nums text-xs font-semibold text-[#F4D898]">
                  {formatIndianNumber(japStats.completedMalas)} पूर्ण मालाएँ
                </span>
              </div>
              <div className="mt-1 text-[10px] text-[#FFF2DC]/60">
                {copy.syncLabels[japStats.syncStatus]}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowManualSheet(true)}
              className="col-span-2 inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl border border-[#DAB775]/45 bg-[#2B1D13] text-sm font-semibold text-[#F4D898] hover:bg-[#3A2719] lg:col-span-1"
            >
              <Plus className="h-4 w-4" />
              {copy.recordMala}
            </button>
          </aside>
        )}
      </main>

      {/* Manual Mala + Extra Jap Bottom Sheet */}
      <NativeBottomSheet
        open={showManualSheet}
        onClose={() => setShowManualSheet(false)}
        title="मैनुअल माला / जप दर्ज करें"
        dark
      >
        <form onSubmit={handleSaveManual} className="space-y-3.5 text-[#FFF2DC]">
          <p className="text-xs text-[#F4D898]">
            चयनित मंत्र: <strong>{activeMantra.name}</strong>
          </p>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs">
              <span className="mb-1 block text-[#FFF2DC]/80">पूर्ण मालाएँ (×108)</span>
              <input
                type="number"
                min={0}
                max={1008}
                value={manualMalas}
                onChange={(e) => setManualMalas(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#140E0B] px-3 text-base font-bold text-[#FFF8E6]"
              />
            </label>
            <label className="block text-xs">
              <span className="mb-1 block text-[#FFF2DC]/80">अतिरिक्त जप (0–107)</span>
              <input
                type="number"
                min={0}
                max={107}
                value={manualExtra}
                onChange={(e) => setManualExtra(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#140E0B] px-3 text-base font-bold text-[#FFF8E6]"
              />
            </label>
          </div>
          <div className="rounded-xl bg-[#2A1D13] px-3 py-2 text-center text-xs text-[#F4D898]">
            कुल जोड़ा जाने वाला जप:{' '}
            <strong className="tabular-nums">
              {formatIndianNumber(
                Math.max(0, Number(manualMalas || 0)) * MALA_SIZE +
                  Math.max(0, Number(manualExtra || 0))
              )}
            </strong>
          </div>
          <label className="block text-xs">
            <span className="mb-1 block text-[#FFF2DC]/80">तिथि</span>
            <input
              type="date"
              max={getIstDateKey()}
              value={manualDate}
              onChange={(e) => setManualDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#140E0B] px-3 text-sm text-[#FFF8E6]"
            />
          </label>
          <label className="block text-xs">
            <span className="mb-1 block text-[#FFF2DC]/80">टिप्पणी (वैकल्पिक)</span>
            <input
              type="text"
              maxLength={80}
              placeholder="जैसे: प्रातःकालीन साधना"
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#DAB775]/35 bg-[#140E0B] px-3 text-sm text-[#FFF8E6]"
            />
          </label>
          {manualError && <p className="text-xs font-medium text-rose-400">{manualError}</p>}
          <button
            type="submit"
            className="h-12 w-full rounded-xl bg-[#F4D898] text-sm font-bold text-[#241608]"
          >
            जप सुरक्षित करें
          </button>
        </form>
      </NativeBottomSheet>

      {/* Haptics, Audio & 3D Quality Settings Sheet */}
      <NativeBottomSheet
        open={showSettings}
        onClose={() => setShowSettings(false)}
        title="जप एवं कंपन सेटिंग्स"
        dark
      >
        <div className="space-y-4 text-[#FFF2DC]">
          <div>
            <div className="mb-2 text-xs font-semibold text-[#F4D898]">
              कंपन तीव्रता (Vibration / Haptics)
            </div>
            <div className="grid grid-cols-4 gap-2">
              {([
                ['off', 'बंद'],
                ['light', 'हल्का'],
                ['normal', 'सामान्य'],
                ['strong', 'गहरा'],
              ] as Array<[HapticStrength, string]>).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateHapticPrefs({ strength: mode })}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    hapticPrefs.strength === mode
                      ? 'border-[#F4D898] bg-[#452F1A] text-[#F4D898]'
                      : 'border-[#DAB775]/25 bg-[#17120F] text-[#FFF2DC]/80'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {!supportsVibration() && (
              <p className="mt-1.5 text-[11px] text-[#FFF2DC]/60">
                इस ब्राउज़र/डिवाइस पर हार्डवेयर कंपन समर्थित नहीं है (iPhone Safari सहित) — दृश्य प्रतिक्रिया चालू रहेगी।
              </p>
            )}
          </div>

          <label className="flex items-center justify-between rounded-xl border border-[#DAB775]/25 bg-[#17120F] px-3 py-2.5 text-sm">
            <span>केवल 108 पूर्ण होने पर कंपन</span>
            <input
              type="checkbox"
              checked={hapticPrefs.completionOnly}
              onChange={(e) => updateHapticPrefs({ completionOnly: e.target.checked })}
              className="h-4 w-4 accent-[#F4D898]"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-[#DAB775]/25 bg-[#17120F] px-3 py-2.5 text-sm">
            <span>सौम्य घंटी / जप ध्वनि</span>
            <input
              type="checkbox"
              checked={hapticPrefs.soundEnabled}
              onChange={(e) => updateHapticPrefs({ soundEnabled: e.target.checked })}
              className="h-4 w-4 accent-[#F4D898]"
            />
          </label>

          <div>
            <div className="mb-2 text-xs font-semibold text-[#F4D898]">3D रुद्राक्ष माला गुणवत्ता</div>
            <div className="grid grid-cols-4 gap-2">
              {([
                ['high', 'उच्च'],
                ['standard', 'मानक'],
                ['low', 'कम'],
                ['2d', '2D'],
              ] as Array<[QualityTier, string]>).map(([tier, label]) => (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setQuality(tier)}
                  className={`rounded-xl border py-2 text-xs font-semibold ${
                    quality === tier
                      ? 'border-[#F4D898] bg-[#452F1A] text-[#F4D898]'
                      : 'border-[#DAB775]/25 bg-[#17120F] text-[#FFF2DC]/80'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </NativeBottomSheet>
    </div>
  );
};
