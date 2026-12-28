import React from 'react';
import { formatIndianNumber } from '../utils/japLogic';

interface PhotoMala108Props {
  mantraName: string;
  displayBead: number; // 0..108 (108 at exact boundary!)
  completedMalas: number;
  justCompletedMala: boolean;
  onTap: () => void;
}

interface BeadCoord {
  index: number;
  leftPct: number;
  topPct: number;
  sizePct: number;
}

// Compute 108 bead coordinates once at module load instead of on every mount
const BEADS_108: readonly BeadCoord[] = Array.from({ length: 108 }, (_, i) => {
  const ring = i < 54 ? 0 : 1;
  const j = i % 54;
  const angle = (j / 54) * Math.PI * 2 - Math.PI / 2;
  const r = ring === 0 ? 0.455 : 0.355;
  return {
    index: i + 1,
    leftPct: (0.5 + r * Math.cos(angle)) * 100,
    topPct: (0.5 + r * Math.sin(angle)) * 100,
    sizePct: (ring === 0 ? 0.048 : 0.039) * 100,
  };
});

interface MalaBeadProps {
  bead: BeadCoord;
  done: boolean;
  current: boolean;
}

const MalaBead = React.memo<MalaBeadProps>(({ bead, done, current }) => (
  <i
    data-bead={bead.index}
    style={{
      left: `${bead.leftPct}%`,
      top: `${bead.topPct}%`,
      width: `${bead.sizePct}%`,
      transform: 'translate(-50%, -50%)',
    }}
    className={`photo-mala-bead absolute aspect-square rounded-full ${
      current ? 'photo-mala-bead-current z-20' : done ? 'photo-mala-bead-done' : ''
    }`}
  />
));

MalaBead.displayName = 'MalaBead';

/**
 * Exact 108 individually visible beads in two concentric rings of 54,
 * textured with real photographic `/assets/bead.webp` (zero WebGL overhead).
 * Individual beads are memoized so each chant tap only updates the changed bead(s).
 */
export const PhotoMala108: React.FC<PhotoMala108Props> = ({
  mantraName,
  displayBead,
  completedMalas,
  justCompletedMala,
  onTap,
}) => {
  const progressPct = Math.max(0, Math.min(100, (displayBead / 108) * 100));
  const isFull = displayBead === 108;

  return (
    <div
      className={`relative mx-auto aspect-square w-[min(92vw,42dvh,430px)] select-none lg:w-[min(100%,465px)] ${
        isFull || justCompletedMala ? 'animate-ds-complete-glow' : ''
      }`}
      aria-label="108 रुद्राक्ष मनकों की माला"
    >
      {/* Concentric inner & outer cords */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4.5%] rounded-full border-2 border-[#9E7047]/80 shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[14.5%] rounded-full border-2 border-[#9E7047]/70 shadow-[inset_0_2px_8px_rgba(0,0,0,0.6)]"
      />

      {/* 108 individual photo-textured beads */}
      <div
        className="pointer-events-none absolute inset-0 z-10 [contain:layout_style]"
        aria-hidden="true"
      >
        {BEADS_108.map((b) => (
          <MalaBead
            key={b.index}
            bead={b}
            done={b.index <= displayBead}
            current={displayBead > 0 && b.index === displayBead}
          />
        ))}
      </div>

      {/* Central Interactive Tap Medallion */}
      <button
        type="button"
        onClick={onTap}
        aria-label={`${mantraName} — ${displayBead} / 108`}
        className={`absolute inset-[20%] z-20 flex flex-col items-center justify-center rounded-full border px-3 text-center shadow-[0_0_28px_rgba(0,0,0,0.65)] transition active:scale-[0.98] ${
          isFull
            ? 'border-[#F8D381] bg-[radial-gradient(circle,#2E2112_0%,#150E09_100%)]'
            : 'border-[#BE965C]/50 bg-[radial-gradient(circle,#20180F_0%,#120D09_100%)]'
        }`}
      >
        <span className="font-devotional text-[clamp(22px,3.4vw,36px)] leading-none text-[#E3BC72]">
          ॐ
        </span>
        <span className="mt-1 line-clamp-2 max-w-[92%] text-[clamp(13px,2.3vw,21px)] font-bold leading-tight text-[#F8E2B1]">
          {mantraName}
        </span>
        <span
          aria-live="polite"
          className="mt-1 tabular-nums text-[clamp(38px,6.8vw,66px)] font-bold leading-none text-[#FFF7DD]"
        >
          {displayBead}
          <span className="text-[0.42em] font-semibold text-[#C8B296]"> / 108</span>
        </span>
        <span
          className={`mt-1.5 text-xs font-bold sm:text-sm ${
            isFull ? 'text-[#FFDC88]' : 'text-[#E9D0A0]'
          }`}
        >
          {formatIndianNumber(completedMalas)} माला पूर्ण
        </span>
        <div className="mt-2 h-1.5 w-3/5 overflow-hidden rounded-full bg-[#463222]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D6AA55] to-[#F8E2B1] transition-[width] duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </button>
    </div>
  );
};
