import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronUp,
  Droplets,
  Flower2,
  Leaf,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { Puja3DScene, type OfferingType, type PujaSceneHandle } from '../components/Puja3DScene';
import { playSoftTempleBell, triggerPujaHaptic } from '../utils/haptics';
import type { QualityTier } from '../three/webglUtils';

export const PujaPage: React.FC = () => {
  const { language, hapticPrefs, updateHapticPrefs } = useApp();
  const copy = UI_COPY[language];
  const sceneRef = useRef<PujaSceneHandle | null>(null);

  const [quality, setQuality] = useState<QualityTier>('standard');
  const [showSettings, setShowSettings] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [counts, setCounts] = useState({ jal: 0, belpatra: 0, flowers: 0, bells: 0 });
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showBriefToast = (msg: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  };

  const handleOffer = (type: OfferingType) => {
    triggerPujaHaptic(hapticPrefs);
    if (type === 'bell') {
      playSoftTempleBell(hapticPrefs.soundEnabled);
    }
    sceneRef.current?.offer(type);
  };

  const handleComplete = (type: OfferingType) => {
    const labels: Record<OfferingType, string> = {
      jal: 'जल अभिषेक अर्पित — हर हर महादेव',
      belpatra: 'त्रिदल बेलपत्र अर्पित किया गया',
      marigold: 'गेंदा पुष्प अर्पित किया गया',
      hibiscus: 'गुड़हल पुष्प अर्पित किया गया',
      jasmine: 'चमेली पुष्प अर्पित किया गया',
      bell: 'मंदिर घंटी नाद',
    };
    showBriefToast(labels[type]);
  };

  return (
    <div className="relative h-screen-dvh w-full overflow-hidden bg-[#160e0a] text-[#FFF2DC]">
      {/* Full-viewport 3D Sanctum Canvas */}
      <Puja3DScene
        ref={sceneRef}
        quality={quality}
        onCountsChange={setCounts}
        onOfferingComplete={handleComplete}
      />

      {/* Minimal Top Bar — NO backdrop-blur over WebGL */}
      <div className="pt-safe pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 py-3">
        <Link
          to="/shiv-charcha"
          className="pointer-events-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DAB775]/45 bg-[#1A130F]/92 px-3.5 text-sm font-medium text-[#FFF2DC] shadow-md"
        >
          <ArrowLeft className="h-4 w-4 text-[#F4D898]" />
          <span>{copy.back}</span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => updateHapticPrefs({ soundEnabled: !hapticPrefs.soundEnabled })}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DAB775]/45 bg-[#1A130F]/92 text-[#F4D898]"
            aria-label={hapticPrefs.soundEnabled ? 'ध्वनि बंद करें' : 'घंटी ध्वनि चालू करें'}
          >
            {hapticPrefs.soundEnabled ? (
              <Volume2 className="h-4 w-4" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-70" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DAB775]/45 bg-[#1A130F]/92 text-[#F4D898]"
            aria-label="3D गुणवत्ता सेटिंग"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inline Toast — crisp opaque surface */}
      {toast && (
        <div
          role="status"
          className="pointer-events-none absolute top-18 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[#F4D898]/55 bg-[#2A1C12] px-4 py-1.5 text-xs font-medium text-[#F4D898] shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Compact Quality Settings Drawer (solid surface, no backdrop-blur) */}
      {showSettings && (
        <div className="absolute top-16 right-4 z-30 w-60 rounded-2xl border border-[#DAB775]/40 bg-[#1F1610] p-4 shadow-2xl">
          <div className="mb-2 text-xs font-bold text-[#F4D898]">ग्राफिक्स गुणवत्ता</div>
          <div className="grid grid-cols-2 gap-2">
            {([
              ['high', 'उच्च (High)'],
              ['standard', 'मानक'],
              ['low', 'कम (Low)'],
              ['2d', '2D दृश्य'],
            ] as Array<[QualityTier, string]>).map(([tier, label]) => (
              <button
                key={tier}
                type="button"
                onClick={() => {
                  setQuality(tier);
                  setShowSettings(false);
                }}
                className={`rounded-xl border px-2.5 py-2 text-xs font-medium ${
                  quality === tier
                    ? 'border-[#F4D898] bg-[#442F1E] text-[#F4D898]'
                    : 'border-[#DAB775]/25 bg-[#17120F] text-[#FFF2DC]/80'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[#FFF2DC]/65">
            पूजा अर्पण स्वतंत्र आध्यात्मिक अनुभव है — यह आपके नाम जप की संख्या को नहीं बदलता।
          </p>
        </div>
      )}

      {/* Collapsible Compact Bottom Offering Dock (positioned cleanly above bottom nav) */}
      <div className="absolute inset-x-0 bottom-[calc(4.4rem+env(safe-area-inset-bottom,0px))] z-20 mx-auto max-w-xl px-3">
        <div className="overflow-hidden rounded-2xl border border-[#DAB775]/40 bg-[#1C140F]/95 shadow-2xl">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-2 text-xs font-semibold text-[#F4D898]"
          >
            <span>
              3D शिव पूजा · जल {counts.jal} · बेलपत्र {counts.belpatra} · पुष्प {counts.flowers}
            </span>
            {dockOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>

          {dockOpen && (
            <div className="border-t border-[#DAB775]/20 px-3 pt-2.5 pb-3">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                <button
                  type="button"
                  onClick={() => handleOffer('jal')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#DAB775]/40 bg-[#3B2616] px-2 py-2 text-[11px] font-semibold text-[#F4D898] active:scale-95"
                >
                  <Droplets className="h-4 w-4 text-[#9be0ff]" />
                  <span>जल अर्पण</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOffer('belpatra')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#DAB775]/35 bg-[#262118] px-2 py-2 text-[11px] font-semibold text-[#FFF2DC] active:scale-95"
                >
                  <Leaf className="h-4 w-4 text-[#7bd361]" />
                  <span>बेलपत्र</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOffer('marigold')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#DAB775]/35 bg-[#262118] px-2 py-2 text-[11px] font-semibold text-[#FFF2DC] active:scale-95"
                >
                  <Flower2 className="h-4 w-4 text-[#f7a71b]" />
                  <span>गेंदा</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOffer('hibiscus')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#DAB775]/35 bg-[#262118] px-2 py-2 text-[11px] font-semibold text-[#FFF2DC] active:scale-95"
                >
                  <Flower2 className="h-4 w-4 text-[#ef536e]" />
                  <span>गुड़हल</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOffer('jasmine')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#DAB775]/35 bg-[#262118] px-2 py-2 text-[11px] font-semibold text-[#FFF2DC] active:scale-95"
                >
                  <Flower2 className="h-4 w-4 text-[#fff8e6]" />
                  <span>चमेली</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleOffer('bell')}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#DAB775]/35 bg-[#262118] px-2 py-2 text-[11px] font-semibold text-[#F4D898] active:scale-95"
                >
                  <Bell className="h-4 w-4 text-[#F4D898]" />
                  <span>घंटी</span>
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#FFF2DC]/70">
                <span>तांबे का लोटा सीधे शिवलिंग पर खींचें या बटन दबाएँ।</span>
                <button
                  type="button"
                  onClick={() => {
                    sceneRef.current?.resetOfferings();
                    showBriefToast('पूजा सामग्री रीसेट की गई।');
                  }}
                  className="inline-flex items-center gap-1 text-[#F4D898] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  रीसेट
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
