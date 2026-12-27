export type HapticStrength = 'off' | 'light' | 'normal' | 'strong';

export interface HapticPreferences {
  strength: HapticStrength;
  completionOnly: boolean;
  soundEnabled: boolean;
}

export const DEFAULT_HAPTIC_PREFS: HapticPreferences = {
  strength: 'normal',
  completionOnly: false,
  soundEnabled: false,
};

let lastCompletionPulseAt = 0;

export function supportsVibration(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function scalePattern(pattern: number[], strength: HapticStrength): number[] {
  if (strength === 'off') return [];
  const factor = strength === 'light' ? 0.65 : strength === 'strong' ? 1.4 : 1;
  return pattern.map((ms, idx) => (idx % 2 === 0 ? Math.max(8, Math.round(ms * factor)) : ms));
}

function triggerPattern(pattern: number[], strength: HapticStrength): boolean {
  if (strength === 'off' || !supportsVibration()) return false;
  try {
    return navigator.vibrate(scalePattern(pattern, strength));
  } catch {
    return false;
  }
}

export function triggerStartHaptic(prefs: HapticPreferences): boolean {
  if (prefs.completionOnly) return false;
  return triggerPattern([40, 60, 40], prefs.strength);
}

export function triggerTapHaptic(prefs: HapticPreferences): boolean {
  if (prefs.completionOnly) return false;
  // Never let a quick tap pulse cut off the 108 completion celebration pulse
  if (Date.now() - lastCompletionPulseAt < 380) return false;
  return triggerPattern([15], prefs.strength);
}

export function triggerCompletionHaptic(prefs: HapticPreferences): boolean {
  lastCompletionPulseAt = Date.now();
  return triggerPattern([100, 70, 150], prefs.strength);
}

export function triggerPujaHaptic(prefs: HapticPreferences): boolean {
  if (prefs.completionOnly) return false;
  return triggerPattern([25], prefs.strength);
}

/* Optional gesture-gated procedural Web Audio synthesizer (zero external MP3 assets, off by default) */
let audioCtx: AudioContext | null = null;

function ensureAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

export function playSoftTempleBell(enabled: boolean): void {
  if (!enabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const freqs = [528, 1056, 1584];
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = i === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(f, now);

    const peak = i === 0 ? 0.14 : i === 1 ? 0.05 : 0.025;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (i === 0 ? 2.1 : 1.1));

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 2.2);
  });
}

export function playSoftTapChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(432, now);
  osc.frequency.exponentialRampToValueAtTime(480, now + 0.08);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.14);
}
