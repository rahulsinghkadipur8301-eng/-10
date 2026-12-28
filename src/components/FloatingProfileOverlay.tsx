import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface FloatingProfileOverlayProps {
  open: boolean;
  onClose: () => void;
}

const EXIT_DURATION_MS = 280;

/**
 * Large, premium, non-blocking, dismissible floating bottom profile overlay
 * strictly for /shiv-jap/jap. Operates completely independently of Jap state.
 */
export const FloatingProfileOverlay: React.FC<FloatingProfileOverlayProps> = React.memo(
  ({ open, onClose }) => {
    const [mounted, setMounted] = useState(open);
    const [closing, setClosing] = useState(false);

    useEffect(() => {
      if (open) {
        setMounted(true);
        setClosing(false);
        return;
      }
      if (mounted) {
        setClosing(true);
        const timer = window.setTimeout(() => {
          setMounted(false);
          setClosing(false);
        }, EXIT_DURATION_MS);
        return () => window.clearTimeout(timer);
      }
    }, [open, mounted]);

    useEffect(() => {
      if (!mounted || closing) return;
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [mounted, closing, onClose]);

    if (!mounted) return null;

    return createPortal(
      <aside
        role="region"
        aria-label="डिंपल सिंह — वार्ड क्रमांक 10 प्रोफ़ाइल जानकारी"
        className={`ds-profile-overlay fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-50 mx-auto w-[95%] max-w-[440px] md:bottom-[4.75rem] md:max-w-[680px] ${
          closing ? 'ds-profile-overlay-exit' : 'ds-profile-overlay-enter'
        }`}
      >
        <div className="relative grid h-[clamp(188px,26svh,232px)] grid-cols-[45%_55%] overflow-hidden rounded-[18px] border border-[#D8B475]/80 bg-[#221710] shadow-[0_18px_46px_rgba(0,0,0,0.68),0_2px_0_rgba(216,180,117,0.2)_inset] md:h-[244px] md:rounded-[22px]">
          {/* Subtle top antique-gold hairline accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[#D8B475] to-transparent opacity-80"
          />

          {/* Prominent Golden Close Button (>=44x44px touch target) */}
          <button
            type="button"
            onClick={onClose}
            aria-label="प्रोफ़ाइल जानकारी बंद करें"
            className="absolute top-2.5 right-2.5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#D8B475] text-[#1A1107] shadow-[0_4px_14px_rgba(0,0,0,0.45)] transition hover:bg-[#E7C689] active:scale-95 focus-visible:outline-[#FFF7DD] md:top-3.5 md:right-3.5"
          >
            <X className="h-5 w-5 stroke-[2.5]" />
          </button>

          {/* Left 45%: Original Unmodified Transparent Portrait */}
          <div className="relative flex h-full items-end justify-center overflow-hidden bg-gradient-to-t from-[#160E09] via-[#261A12] to-[#322217] pl-1 pt-2">
            <img
              src="/assets/portrait.webp"
              alt="डिंपल सिंह — नमस्ते मुद्रा में मूल छायाचित्र"
              className="portrait-bottom-blend block h-[96%] w-full object-contain object-bottom"
              draggable={false}
            />
          </div>

          {/* Right 55%: Clean Ivory & Antique Gold Typography (zero overlap on face/hands) */}
          <div className="flex h-full flex-col justify-center px-3.5 py-4 pr-12 text-left md:px-7 md:pr-16">
            <h2 className="font-display-eczar text-[clamp(1.45rem,5.4vw,2rem)] leading-[1.12] font-bold text-[#F4E6CB] md:text-[2.35rem]">
              डिंपल सिंह
            </h2>
            <p className="mt-1 text-base font-bold text-[#D8B475] md:mt-1.5 md:text-xl">
              नगरसेविका
            </p>
            <p className="mt-0.5 text-sm font-semibold text-[#F4E6CB]/95 md:text-base">
              वार्ड क्रमांक 10
            </p>
            <div className="my-2.5 h-[1px] w-14 bg-[#D8B475]/55 md:my-3" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[#F4E6CB]/82 md:text-sm">
              जनसंवाद एवं वार्ड से संबंधित जानकारी
            </p>
          </div>
        </div>
      </aside>,
      document.body
    );
  }
);

FloatingProfileOverlay.displayName = 'FloatingProfileOverlay';
