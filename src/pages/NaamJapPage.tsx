import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Box,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Undo2,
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
  triggerTapHaptic,
  type HapticStrength,
} from '../utils/haptics';
import { PhotoMala108 } from '../components/PhotoMala108';
import { FloatingProfileOverlay } from '../components/FloatingProfileOverlay';
import { FirstTimeJapSheet } from '../components/FirstTimeJapSheet';
import { NativeBottomSheet } from '../components/NativeBottomSheet';

const PROFILE_OVERLAY_DISMISSED_KEY = 'ds_jap_profile_overlay_dismissed_v1';

const LazyRudrakshaMala3D = React.lazy(() =>
  import('../components/RudrakshaMala3D').then((m) => ({ default: m.RudrakshaMala3D }))
);

function resolveBackdrop(mantraId: string, bgImage: string): string {
  if (mantraId === 'radhe-radhe' || mantraId === 'hare-krishna' || mantraId === 'om-namo-bhagavate') {
    return '/assets/radha.webp';
  }
  if (mantraId === 'sita-ram' || mantraId === 'jai-shri-ram' || mantraId === 'om-gam-ganapataye') {
    return '/assets/ram.webp';
  }
  if (mantraId === 'om-namah-shivaya') return '/assets/shrine.jpg';
  if (bgImage.includes('radha')) return '/assets/radha.webp';
  if (bgImage.includes('ram')) return '/assets/ram.webp';
  return '/assets/temple.webp';
}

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
    needsFirstTimeSheet,
    activeJapProfile,
    addCustomMantra,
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

  // Default to ultra-fast, photo-textured 108-bead concentric mala (optional WebGL 3D toggle)
  const [use3DMode, setUse3DMode] = useState(false);
  const [tapPulseKey, setTapPulseKey] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showManualSheet, setShowManualSheet] = useState(false);
  const [customMantraName, setCustomMantraName] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [profileOverlayOpen, setProfileOverlayOpen] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(PROFILE_OVERLAY_DISMISSED_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleDismissOverlay = useCallback(() => {
    setProfileOverlayOpen(false);
    try {
      sessionStorage.setItem(PROFILE_OVERLAY_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  }, []);

  const handleReopenOverlay = useCallback(() => {
    setShowSettings(false);
    setProfileOverlayOpen(true);
    try {
      sessionStorage.removeItem(PROFILE_OVERLAY_DISMISSED_KEY);
    } catch {
      // ignore
    }
  }, []);

  // Manual entry sheet state
  const [manualMalas, setManualMalas] = useState('1');
  const [manualExtra, setManualExtra] = useState('0');
  const [manualDate, setManualDate] = useState(getIstDateKey());
  const [manualNote, setManualNote] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const feedbackTimer = useRef<number | null>(null);
  const wakeLockRef = useRef<{ release: () => Promise<void> } | null>(null);

  // Open first-time sheet once when user enters Jap screen without a profile
  useEffect(() => {
    if (needsFirstTimeSheet && !activeJapProfile) {
      setSheetOpen(true);
    }
  }, [needsFirstTimeSheet, activeJapProfile]);

  const showNotice = useCallback((msg: string) => {
    if (feedbackTimer.current) window.clearTimeout(feedbackTimer.current);
    setFeedback(msg);
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 2600);
  }, []);

  useEffect(() => {
    const requestWakeLock = async () => {
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
        };
        if (nav.wakeLock && document.visibilityState === 'visible') {
          wakeLockRef.current = await nav.wakeLock.request('screen');
        }
      } catch {
        // unsupported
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
      showNotice(`108 / 108 · ${formatIndianNumber(res.completedMalasForMantra)} माला पूर्ण 🙏`);
      window.setTimeout(() => setCelebrating(false), 1600);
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
      showNotice(`अधूरी माला रीसेट (${removed}) — पूर्ण मालाएँ सुरक्षित हैं।`);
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

  const backdropSrc = resolveBackdrop(activeMantra.id, activeMantra.bgImage);

  return (
    <div className="relative flex min-h-screen-dvh w-full flex-col overflow-hidden bg-[#110F0C] pb-safe-nav text-[#FFF7DD]">
      {/* Shrine Theme Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {backdropSrc === '/assets/shrine.jpg' ? (
          <picture>
            <source media="(max-width: 768px)" srcSet="/assets/shrine-mobile.jpg" />
            <img
              src="/assets/shrine.jpg"
              alt=""
              aria-hidden="true"
              decoding="async"
              className="h-full w-full object-cover object-center opacity-55 animate-ds-temple-breathe will-change-transform"
            />
          </picture>
        ) : (
          <img
            src={backdropSrc}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-55 animate-ds-temple-breathe will-change-transform"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#110D08]/80 via-[#110D08]/60 to-[#110D08]/92"
        />
      </div>

      {/* Top Bar with 10s reserved portrait */}
      <header className="pt-safe relative z-20 border-b border-[#E3BC72]/20 bg-[#17120D]/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:h-[76px]">
          <Link
            to="/shiv-jap"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#E3BC72]/35 bg-[#241A12] px-3 text-sm font-semibold text-[#FFF7DD]"
          >
            <ArrowLeft className="h-4 w-4 text-[#F8E2B1]" />
            <span className="hidden sm:inline">{copy.back}</span>
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-center gap-2">
            <select
              value={activeMantra.id}
              onChange={(e) => setSelectedMantraId(e.target.value)}
              aria-label="मंत्र चुनें"
              className="h-11 w-full max-w-[260px] truncate rounded-full border border-[#755C3D] bg-[#21190F] px-3.5 text-center text-sm font-bold text-[#F8E2B1] outline-none sm:max-w-sm sm:text-base"
            >
              {mantras.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#1B130E] text-[#FFF7DD]">
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateHapticPrefs({ soundEnabled: !hapticPrefs.soundEnabled })}
              aria-label={hapticPrefs.soundEnabled ? 'ध्वनि बंद करें' : 'ध्वनि चालू करें'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E3BC72]/30 bg-[#241A12] text-[#F8E2B1]"
            >
              {hapticPrefs.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 opacity-70" />}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label="सेटिंग"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E3BC72]/30 bg-[#241A12] text-[#F8E2B1]"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout: Centered 108-bead Mala + Stats Sidebar on Desktop */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-6 px-4 py-5 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-10 lg:px-8">
        <div className="flex flex-col items-center">
          {/* Optional 3D Mode vs Default Photo-Textured 108 Beads */}
          {use3DMode ? (
            <div className="relative flex w-full max-w-[440px] flex-col items-center">
              <React.Suspense
                fallback={
                  <PhotoMala108
                    mantraName={activeMantra.name}
                    displayBead={mantraStats.displayBead}
                    completedMalas={mantraStats.completedMalas}
                    justCompletedMala={celebrating}
                    onTap={handleTap}
                  />
                }
              >
                <div className="relative aspect-square w-full">
                  <LazyRudrakshaMala3D
                    remainingJap={mantraStats.displayBead}
                    accent={activeMantra.accent}
                    tapPulseKey={tapPulseKey}
                    quality="standard"
                    onTap={handleTap}
                  />
                  <button
                    type="button"
                    onClick={handleTap}
                    aria-label={`${activeMantra.name} — ${mantraStats.displayBead} / 108`}
                    className="absolute inset-[22%] z-20 flex flex-col items-center justify-center rounded-full bg-[#18110B]/88 text-center"
                  >
                    <span className="font-devotional text-lg font-bold text-[#F8E2B1]">
                      {activeMantra.name}
                    </span>
                    <span className="mt-1 tabular-nums text-5xl font-bold text-[#FFF7DD]">
                      {mantraStats.displayBead}
                      <span className="text-xl text-[#C8B296]"> / 108</span>
                    </span>
                    <span className="mt-1 text-xs font-bold text-[#E3BC72]">
                      {formatIndianNumber(mantraStats.completedMalas)} माला पूर्ण
                    </span>
                  </button>
                </div>
              </React.Suspense>
            </div>
          ) : (
            <PhotoMala108
              mantraName={activeMantra.name}
              displayBead={mantraStats.displayBead}
              completedMalas={mantraStats.completedMalas}
              justCompletedMala={celebrating}
              onTap={handleTap}
            />
          )}

          {/* Thumb-Friendly Chant Controls */}
          <div className="mt-4 flex w-full max-w-[440px] items-center gap-2.5">
            <button
              type="button"
              onClick={handleUndo}
              aria-label="अंतिम जप वापस लें"
              className="flex h-[62px] w-[54px] shrink-0 items-center justify-center rounded-2xl border border-[#755C3D] bg-[#21190F]/95 text-[#F8E2B1] transition hover:bg-[#2F2416]"
            >
              <Undo2 className="h-5 w-5" />
            </button>

            <button
              type="button"
              data-action="chant"
              onClick={handleTap}
              className="flex h-[64px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#F6DF9C] via-[#E3BC72] to-[#C9963B] text-xl font-extrabold text-[#241605] shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition active:scale-[0.985]"
            >
              <span>{copy.tapToChant} +1</span>
            </button>

            <button
              type="button"
              onClick={() => setShowManualSheet(true)}
              aria-label={copy.recordMala}
              className="flex h-[62px] w-[54px] shrink-0 items-center justify-center rounded-2xl border border-[#755C3D] bg-[#21190F]/95 text-[#F8E2B1] transition hover:bg-[#2F2416]"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-2.5 text-center text-xs text-[#C8B296]">
            108 रुद्राक्ष · प्रत्येक स्पर्श पर एक मनका · {copy.syncLabels[japStats.syncStatus]}
          </p>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className="mt-2.5 rounded-full border border-[#E3BC72]/45 bg-[#241A12]/95 px-4 py-1.5 text-xs font-semibold text-[#F8E2B1]"
            >
              {feedback}
            </div>
          )}
        </div>

        {/* Side / Bottom Stats Column (grid minmax prevents any card overlap) */}
        <aside className="grid w-full min-w-0 grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-1 lg:gap-3">
          <div className="min-w-0 rounded-2xl border border-[#4C3B28] bg-[#1E1710]/94 p-3 text-center sm:p-4 lg:p-5 lg:text-left">
            <small className="block break-words text-[11px] leading-snug text-[#C8B296] lg:text-xs">
              {copy.todayJap}
            </small>
            <strong className="mt-1 block tabular-nums text-xl font-bold text-[#F8E2B1] sm:text-2xl lg:text-3xl">
              {formatIndianNumber(mantraStats.todayJap)}
            </strong>
            <small className="hidden text-xs text-[#C8B296] lg:block">इस मंत्र के जप</small>
          </div>

          <div className="min-w-0 rounded-2xl border border-[#4C3B28] bg-[#1E1710]/94 p-3 text-center sm:p-4 lg:p-5 lg:text-left">
            <small className="block break-words text-[11px] leading-snug text-[#C8B296] lg:text-xs">
              {copy.totalJap}
            </small>
            <strong className="mt-1 block tabular-nums text-xl font-bold text-[#F8E2B1] sm:text-2xl lg:text-3xl">
              {formatIndianNumber(mantraStats.totalJap)}
            </strong>
            <small className="hidden text-xs text-[#C8B296] lg:block">इस मंत्र का कुल योग</small>
          </div>

          <div className="min-w-0 rounded-2xl border border-[#4C3B28] bg-[#1E1710]/94 p-3 text-center sm:p-4 lg:p-5 lg:text-left">
            <small className="block break-words text-[11px] leading-snug text-[#C8B296] lg:text-xs">
              {copy.completedMalasLabel}
            </small>
            <strong className="mt-1 block tabular-nums text-xl font-bold text-[#F8E2B1] sm:text-2xl lg:text-3xl">
              {formatIndianNumber(mantraStats.completedMalas)}
            </strong>
            <small className="hidden text-xs text-[#C8B296] lg:block">
              {activeJapProfile?.displayName || 'निजी ऑफ़लाइन रिकॉर्ड'}
            </small>
          </div>

          <div className="col-span-3 hidden flex-col gap-2.5 lg:col-span-1 lg:flex">
            <Link
              to="/shiv-jap/my-jap"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#8A7045] bg-[#21190F]/90 text-sm font-bold text-[#F8E2B1] transition hover:bg-[#2F2416]"
            >
              मेरा जप देखें →
            </Link>
            <Link
              to="/shiv-jap/knowledge"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#8A7045] bg-[#21190F]/90 text-sm font-bold text-[#F8E2B1] transition hover:bg-[#2F2416]"
            >
              शिव ज्ञान →
            </Link>
          </div>
        </aside>
      </main>

      {/* Dismissible Floating Profile Overlay (session-scoped, independent of Jap state) */}
      <FloatingProfileOverlay open={profileOverlayOpen} onClose={handleDismissOverlay} />

      {/* First-Time Optional Profile Sheet (hidden while profile overlay is dismissed only when user explicitly closed sheet) */}
      <FirstTimeJapSheet open={sheetOpen && !profileOverlayOpen} onClose={() => setSheetOpen(false)} />

      {/* Manual Mala Entry Sheet */}
      <NativeBottomSheet
        open={showManualSheet}
        onClose={() => setShowManualSheet(false)}
        title={copy.recordMala}
        dark
      >
        <form onSubmit={handleSaveManual} className="space-y-3">
          {manualError && (
            <p className="rounded-xl bg-[#751D2E]/40 p-2.5 text-xs text-[#FFE5E5]">{manualError}</p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#E8D5B3]">पूर्ण माला (×108)</label>
              <input
                type="number"
                min={0}
                max={1008}
                value={manualMalas}
                onChange={(e) => setManualMalas(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-[#6E563B] bg-[#261D15] px-3 text-sm text-[#FFF7DD]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#E8D5B3]">अतिरिक्त जप (0–107)</label>
              <input
                type="number"
                min={0}
                max={107}
                value={manualExtra}
                onChange={(e) => setManualExtra(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-[#6E563B] bg-[#261D15] px-3 text-sm text-[#FFF7DD]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#E8D5B3]">तिथि (IST)</label>
            <input
              type="date"
              max={getIstDateKey()}
              value={manualDate}
              onChange={(e) => setManualDate(e.target.value)}
              className="min-h-[46px] w-full rounded-xl border border-[#6E563B] bg-[#261D15] px-3 text-sm text-[#FFF7DD]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#E8D5B3]">टिप्पणी (वैकल्पिक)</label>
            <input
              type="text"
              maxLength={80}
              value={manualNote}
              onChange={(e) => setManualNote(e.target.value)}
              placeholder="प्रातः साधना"
              className="min-h-[46px] w-full rounded-xl border border-[#6E563B] bg-[#261D15] px-3 text-sm text-[#FFF7DD]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[48px] w-full rounded-full bg-gradient-to-r from-[#F6DF9C] to-[#D6AA55] text-sm font-bold text-[#241605]"
          >
            जप दर्ज करें (+{formatIndianNumber(Number(manualMalas || 0) * 108 + Number(manualExtra || 0))})
          </button>
        </form>
      </NativeBottomSheet>

      {/* Settings Bottom Sheet */}
      <NativeBottomSheet
        open={showSettings}
        onClose={() => setShowSettings(false)}
        title="जप सेटिंग"
        dark
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-[#4C3B28] bg-[#241A12] p-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F8E2B1]">
              <Box className="h-4 w-4 text-[#EFA04A]" />
              <span>3D WebGL माला दृश्य (वैकल्पिक)</span>
            </div>
            <button
              type="button"
              onClick={() => setUse3DMode((v) => !v)}
              className={`min-h-[34px] rounded-full px-3.5 text-xs font-bold ${
                use3DMode ? 'bg-[#EFA04A] text-[#17120F]' : 'border border-[#755C3D] text-[#C8B296]'
              }`}
            >
              {use3DMode ? 'चालू' : 'फ़ोटो माला'}
            </button>
          </div>

          {supportsVibration() && (
            <div className="rounded-xl border border-[#4C3B28] bg-[#241A12] p-3">
              <p className="mb-2 text-xs font-semibold text-[#C8B296]">स्पर्श कंपन (Haptics)</p>
              <div className="grid grid-cols-3 gap-2">
                {(['light', 'normal', 'strong'] as HapticStrength[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateHapticPrefs({ strength: st })}
                    className={`min-h-[36px] rounded-lg text-xs font-bold ${
                      hapticPrefs.strength === st
                        ? 'bg-[#E3BC72] text-[#1C140B]'
                        : 'border border-[#4C3B28] text-[#C8B296]'
                    }`}
                  >
                    {st === 'light' ? 'हल्का' : st === 'normal' ? 'मध्यम' : 'स्पष्ट'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#4C3B28] bg-[#241A12] p-3">
            <label className="mb-1.5 block text-xs font-semibold text-[#E8D5B3]">
              नया निजी मंत्र जोड़ें
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customMantraName}
                onChange={(e) => setCustomMantraName(e.target.value)}
                placeholder="अपना मंत्र लिखें"
                maxLength={50}
                className="min-h-[40px] flex-1 rounded-lg border border-[#6E563B] bg-[#18120C] px-3 text-sm text-[#FFF7DD]"
              />
              <button
                type="button"
                onClick={() => {
                  if (customMantraName.trim()) {
                    addCustomMantra(customMantraName.trim());
                    setCustomMantraName('');
                    showNotice('नया मंत्र जोड़ा गया।');
                  }
                }}
                className="min-h-[40px] rounded-lg bg-[#E3BC72] px-3.5 text-xs font-bold text-[#1C140B]"
              >
                जोड़ें
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReopenOverlay}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D8B475]/40 bg-[#241A12] text-xs font-bold text-[#F4E6CB]"
          >
            <span>डिंपल सिंह — प्रोफ़ाइल जानकारी देखें</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#751D2E] bg-[#751D2E]/25 text-xs font-bold text-[#FFD5D5]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>केवल अधूरी माला रीसेट करें</span>
          </button>
        </div>
      </NativeBottomSheet>
    </div>
  );
};
