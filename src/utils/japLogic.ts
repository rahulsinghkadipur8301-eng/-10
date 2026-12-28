export const MALA_SIZE = 108;

export type JapEventSource = 'digital' | 'manual';

export type SyncStatus =
  | 'local-only'
  | 'offline-saved'
  | 'syncing'
  | 'pending-sync'
  | 'cloud-synced';

export interface JapEvent {
  eventId: string;
  mantraId: string;
  /** Signed integer repetitions added by this event (+1 for tap, +(malas*108+extra) for manual, negative for correction). */
  deltaJap: number;
  source: JapEventSource;
  timestamp: string; // ISO string
  istDate: string; // YYYY-MM-DD in Asia/Kolkata
  note?: string;
  /** For undo/correction events, references the original eventId corrected. */
  correctionOf?: string;
  /** Backwards-compatible legacy fields derived during migration/read */
  completedMalas?: number;
  japCount?: number;
  synced?: boolean;
}

/**
 * Primary canonical devotional Jap state.
 * Totals are ALWAYS derived mathematically from `events` so counts can never drift or corrupt.
 */
export interface JapLedgerState {
  schemaVersion: 2;
  events: JapEvent[];
  lastTapMantraId?: string;
  /** Track legacy migration markers to stay strictly idempotent across reloads */
  migratedIds: string[];
}

export interface LegacyMalaCompletionEvent {
  eventId: string;
  mantraId: string;
  completedMalas: number;
  japCount: number;
  source: 'digital' | 'manual';
  timestamp: string;
  istDate: string;
  note?: string;
  synced?: boolean;
}

export interface LegacyJapState {
  currentCounts?: Record<string, number>;
  completionEvents?: LegacyMalaCompletionEvent[];
  pendingSyncQueue?: LegacyMalaCompletionEvent[];
  lastTapMantraId?: string;
}

export interface MantraBreakdown {
  mantraId: string;
  totalJap: number;
  completedMalas: number;
  remainingJap: number;
  /** Exact bead position shown on the 108-bead mala: 0 at 0, 108 at exact 108/216 boundary, 1 at 109. */
  displayBead: number;
  todayJap: number;
  todayCompletedMalas: number;
  weekJap: number;
  monthJap: number;
  digitalJap: number;
  manualJap: number;
  digitalCompletedMalas: number;
  manualCompletedMalas: number;
}

export function getDisplayBead(total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const safe = Math.floor(total);
  return safe % MALA_SIZE || MALA_SIZE;
}

export interface OverallJapStats {
  totalJap: number;
  /** EXACT rule: sum of Math.floor(mantraTotalJap / 108) across all mantras — NOT floor(sumAllJap / 108) */
  completedMalas: number;
  todayJap: number;
  todayCompletedMalas: number;
  weekJap: number;
  monthJap: number;
  digitalJap: number;
  manualJap: number;
  byMantra: Record<string, MantraBreakdown>;
  pendingSyncCount: number;
  syncStatus: SyncStatus;
}

export function createEmptyLedgerState(): JapLedgerState {
  return {
    schemaVersion: 2,
    events: [],
    migratedIds: [],
  };
}

export function getIstDateKey(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

export function getIstWeekStartKey(date: Date = new Date()): string {
  const todayKey = getIstDateKey(date);
  const [y, m, d] = todayKey.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  const day = utc.getUTCDay(); // 0=Sun..6=Sat
  const diff = (day + 6) % 7; // Monday start
  utc.setUTCDate(utc.getUTCDate() - diff);
  return utc.toISOString().slice(0, 10);
}

export function getIstMonthKey(date: Date = new Date()): string {
  return getIstDateKey(date).slice(0, 7);
}

export function createEventId(prefix: string = 'jap'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const timePart = Date.now().toString(36);
  return `${prefix}_${timePart}_${rand}`;
}

export function formatIndianNumber(n: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.max(0, Math.round(n)));
}

/**
 * Pure tap increment (+1 repetition delta event for the selected mantra).
 * Returns whether this tap just crossed an exact 108 boundary for this mantra.
 */
export function recordSingleTap(
  state: JapLedgerState,
  mantraId: string,
  now: Date = new Date(),
  synced: boolean = false
): { nextState: JapLedgerState; completedMala: boolean; newEvent: JapEvent; mantraTotalJap: number; remainingJap: number; displayBead: number; completedMalasForMantra: number } {
  const prevTotal = getMantraTotalJap(state, mantraId);
  const event: JapEvent = {
    eventId: createEventId('tap'),
    mantraId,
    deltaJap: 1,
    source: 'digital',
    timestamp: now.toISOString(),
    istDate: getIstDateKey(now),
    synced,
  };

  const nextTotal = prevTotal + 1;
  const completedMala =
    Math.floor(nextTotal / MALA_SIZE) > Math.floor(prevTotal / MALA_SIZE);

  return {
    completedMala,
    newEvent: event,
    mantraTotalJap: nextTotal,
    remainingJap: nextTotal % MALA_SIZE,
    displayBead: getDisplayBead(nextTotal),
    completedMalasForMantra: Math.floor(nextTotal / MALA_SIZE),
    nextState: {
      ...state,
      events: [...state.events, event],
      lastTapMantraId: mantraId,
    },
  };
}

/**
 * Computes exact net integer total for a single mantra (never negative).
 */
export function getMantraTotalJap(state: JapLedgerState, mantraId: string): number {
  let sum = 0;
  for (const ev of state.events) {
    if (ev.mantraId === mantraId) {
      sum += ev.deltaJap;
    }
  }
  return Math.max(0, sum);
}

/**
 * Safe undo for the last active digital tap on a mantra.
 * Uses a signed correction event (or drops the unsynced tap) while guaranteeing non-negative totals.
 * Works cleanly across the 108 boundary (108 -> 107 rolls completedMalas from 1 -> 0).
 */
export function undoLastTap(
  state: JapLedgerState,
  mantraId: string,
  now: Date = new Date()
): { nextState: JapLedgerState; undone: boolean; correctionEvent?: JapEvent } {
  const currentTotal = getMantraTotalJap(state, mantraId);
  if (currentTotal <= 0) {
    return { nextState: state, undone: false };
  }

  // Track already-corrected target IDs so double-undo never corrects the same event twice
  const alreadyCorrected = new Set<string>();
  for (const ev of state.events) {
    if (ev.correctionOf) {
      alreadyCorrected.add(ev.correctionOf);
    }
  }

  // Find latest uncorrected positive digital event for this mantra
  let targetEvent: JapEvent | null = null;
  for (let i = state.events.length - 1; i >= 0; i--) {
    const ev = state.events[i];
    if (
      ev.mantraId === mantraId &&
      ev.source === 'digital' &&
      ev.deltaJap > 0 &&
      !alreadyCorrected.has(ev.eventId)
    ) {
      targetEvent = ev;
      break;
    }
  }

  if (!targetEvent) {
    return { nextState: state, undone: false };
  }

  // If the target event is a single unsynced tap (+1), remove cleanly to keep ledger compact
  if (targetEvent.deltaJap === 1 && !targetEvent.synced) {
    return {
      undone: true,
      nextState: {
        ...state,
        events: state.events.filter((e) => e.eventId !== targetEvent!.eventId),
      },
    };
  }

  // Otherwise append an explicit signed -1 correction event (works for synced taps and legacy bundles)
  const correctionEvent: JapEvent = {
    eventId: createEventId('undo'),
    mantraId,
    deltaJap: -1,
    source: 'digital',
    timestamp: now.toISOString(),
    istDate: targetEvent.istDate,
    correctionOf: targetEvent.deltaJap === 1 ? targetEvent.eventId : undefined,
    note: 'undo',
    synced: false,
  };

  return {
    undone: true,
    correctionEvent,
    nextState: {
      ...state,
      events: [...state.events, correctionEvent],
    },
  };
}

/**
 * Resets ONLY the unfinished remainder (currentTotal % 108) for the given mantra.
 * Completed malas (Math.floor(total / 108) * 108) are strictly preserved!
 */
export function resetCurrentSession(
  state: JapLedgerState,
  mantraId: string,
  now: Date = new Date()
): { nextState: JapLedgerState; removedJap: number } {
  const total = getMantraTotalJap(state, mantraId);
  const remainder = total % MALA_SIZE;
  if (remainder === 0) {
    return { nextState: state, removedJap: 0 };
  }

  const correctionEvent: JapEvent = {
    eventId: createEventId('reset'),
    mantraId,
    deltaJap: -remainder,
    source: 'digital',
    timestamp: now.toISOString(),
    istDate: getIstDateKey(now),
    note: 'session-reset',
    synced: false,
  };

  return {
    removedJap: remainder,
    nextState: {
      ...state,
      events: [...state.events, correctionEvent],
    },
  };
}

export function validateManualEntry(
  malas: number,
  extraJap: number,
  istDate: string,
  todayKey: string
): string | null {
  if (!Number.isInteger(malas) || malas < 0) {
    return 'कृपया सही पूर्ण माला संख्या (0 या अधिक) दर्ज करें।';
  }
  if (!Number.isInteger(extraJap) || extraJap < 0 || extraJap >= MALA_SIZE) {
    return 'अतिरिक्त जप 0 से 107 के बीच होना चाहिए।';
  }
  const addedJap = malas * MALA_SIZE + extraJap;
  if (addedJap <= 0) {
    return 'कृपया कम से कम 1 जप या 1 माला दर्ज करें।';
  }
  if (malas > 1008) {
    return 'एक बार में अधिकतम 1,008 माला दर्ज की जा सकती हैं।';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(istDate)) {
    return 'कृपया सही तिथि चुनें।';
  }
  if (istDate > todayKey) {
    return 'भविष्य की तिथि के लिए जप दर्ज नहीं किया जा सकता।';
  }
  return null;
}

export function computeManualJapTotal(malas: number, extraJap: number): number {
  const m = Math.max(0, Math.floor(Number.isFinite(malas) ? malas : 0));
  const e = Math.max(0, Math.floor(Number.isFinite(extraJap) ? extraJap : 0));
  return m * MALA_SIZE + e;
}

export function addManualEntry(
  state: JapLedgerState,
  params: {
    mantraId: string;
    malas: number;
    extraJap?: number;
    istDate: string;
    note?: string;
  },
  synced: boolean = false,
  now: Date = new Date()
): { nextState: JapLedgerState; event?: JapEvent; error?: string } {
  const extra = params.extraJap ?? 0;
  const err = validateManualEntry(params.malas, extra, params.istDate, getIstDateKey(now));
  if (err) return { nextState: state, error: err };

  const addedJap = params.malas * MALA_SIZE + extra;
  const event: JapEvent = {
    eventId: createEventId('manual'),
    mantraId: params.mantraId,
    deltaJap: addedJap,
    source: 'manual',
    timestamp: now.toISOString(),
    istDate: params.istDate,
    note: params.note?.trim() || undefined,
    synced,
  };

  return {
    event,
    nextState: {
      ...state,
      events: [...state.events, event],
    },
  };
}

export function updateManualEntry(
  state: JapLedgerState,
  eventId: string,
  params: { malas: number; extraJap?: number; istDate: string; note?: string },
  now: Date = new Date()
): { nextState: JapLedgerState; error?: string } {
  const existing = state.events.find((e) => e.eventId === eventId && e.source === 'manual');
  if (!existing) {
    return { nextState: state, error: 'यह प्रविष्टि नहीं मिली।' };
  }
  const extra = params.extraJap ?? 0;
  const err = validateManualEntry(params.malas, extra, params.istDate, getIstDateKey(now));
  if (err) return { nextState: state, error: err };

  const nextDelta = params.malas * MALA_SIZE + extra;
  return {
    nextState: {
      ...state,
      events: state.events.map((ev) =>
        ev.eventId === eventId
          ? {
              ...ev,
              deltaJap: nextDelta,
              istDate: params.istDate,
              note: params.note?.trim() || undefined,
              synced: false,
            }
          : ev
      ),
    },
  };
}

export function deleteJapEvent(state: JapLedgerState, eventId: string): JapLedgerState {
  return {
    ...state,
    events: state.events.filter((e) => e.eventId !== eventId),
  };
}

/**
 * Exact multi-mantra calculation engine.
 * - Per-mantra completedMalas = Math.floor(mantraTotalJap / 108)
 * - Per-mantra remainingJap = mantraTotalJap % 108
 * - Overall completedMalas = SUM(per-mantra completedMalas) — NEVER Math.floor(sumAllJap / 108)
 */
export function computeOverallJapStats(
  state: JapLedgerState,
  options?: {
    now?: Date;
    isOnline?: boolean;
    cloudConnected?: boolean;
    isSyncing?: boolean;
  }
): OverallJapStats {
  const now = options?.now ?? new Date();
  const isOnline = options?.isOnline ?? true;
  const cloudConnected = options?.cloudConnected ?? false;
  const isSyncing = options?.isSyncing ?? false;

  const todayKey = getIstDateKey(now);
  const weekStartKey = getIstWeekStartKey(now);
  const monthKey = getIstMonthKey(now);

  const rawByMantra: Record<
    string,
    {
      totalJap: number;
      todayJap: number;
      weekJap: number;
      monthJap: number;
      digitalJap: number;
      manualJap: number;
    }
  > = {};

  let pendingSyncCount = 0;

  for (const ev of state.events) {
    if (!ev.synced) {
      pendingSyncCount += 1;
    }

    let bucket = rawByMantra[ev.mantraId];
    if (!bucket) {
      bucket = {
        totalJap: 0,
        todayJap: 0,
        weekJap: 0,
        monthJap: 0,
        digitalJap: 0,
        manualJap: 0,
      };
      rawByMantra[ev.mantraId] = bucket;
    }

    bucket.totalJap += ev.deltaJap;
    if (ev.source === 'digital') {
      bucket.digitalJap += ev.deltaJap;
    } else {
      bucket.manualJap += ev.deltaJap;
    }

    if (ev.istDate === todayKey) {
      bucket.todayJap += ev.deltaJap;
    }
    if (ev.istDate >= weekStartKey && ev.istDate <= todayKey) {
      bucket.weekJap += ev.deltaJap;
    }
    if (ev.istDate.startsWith(monthKey)) {
      bucket.monthJap += ev.deltaJap;
    }
  }

  const byMantra: Record<string, MantraBreakdown> = {};
  let totalJap = 0;
  let completedMalas = 0;
  let todayJap = 0;
  let todayCompletedMalas = 0;
  let weekJap = 0;
  let monthJap = 0;
  let digitalJap = 0;
  let manualJap = 0;

  for (const [mantraId, raw] of Object.entries(rawByMantra)) {
    const safeTotal = Math.max(0, raw.totalJap);
    const safeToday = Math.max(0, raw.todayJap);
    const safeWeek = Math.max(0, raw.weekJap);
    const safeMonth = Math.max(0, raw.monthJap);
    const safeDigital = Math.max(0, raw.digitalJap);
    const safeManual = Math.max(0, raw.manualJap);

    const mCompleted = Math.floor(safeTotal / MALA_SIZE);
    const mRemaining = safeTotal % MALA_SIZE;
    const mTodayCompleted = Math.floor(safeToday / MALA_SIZE);

    byMantra[mantraId] = {
      mantraId,
      totalJap: safeTotal,
      completedMalas: mCompleted,
      remainingJap: mRemaining,
      displayBead: getDisplayBead(safeTotal),
      todayJap: safeToday,
      todayCompletedMalas: mTodayCompleted,
      weekJap: safeWeek,
      monthJap: safeMonth,
      digitalJap: safeDigital,
      manualJap: safeManual,
      digitalCompletedMalas: Math.floor(safeDigital / MALA_SIZE),
      manualCompletedMalas: Math.floor(safeManual / MALA_SIZE),
    };

    totalJap += safeTotal;
    completedMalas += mCompleted; // CRITICAL: sum of per-mantra floors
    todayJap += safeToday;
    todayCompletedMalas += mTodayCompleted;
    weekJap += safeWeek;
    monthJap += safeMonth;
    digitalJap += safeDigital;
    manualJap += safeManual;
  }

  let syncStatus: SyncStatus;
  if (!isOnline) {
    syncStatus = 'offline-saved';
  } else if (isSyncing) {
    syncStatus = 'syncing';
  } else if (!cloudConnected) {
    syncStatus = 'local-only';
  } else if (pendingSyncCount > 0) {
    syncStatus = 'pending-sync';
  } else {
    syncStatus = 'cloud-synced';
  }

  return {
    totalJap,
    completedMalas,
    todayJap,
    todayCompletedMalas,
    weekJap,
    monthJap,
    digitalJap,
    manualJap,
    byMantra,
    pendingSyncCount,
    syncStatus,
  };
}

export function getMantraBreakdown(
  stats: OverallJapStats,
  mantraId: string
): MantraBreakdown {
  return (
    stats.byMantra[mantraId] ?? {
      mantraId,
      totalJap: 0,
      completedMalas: 0,
      remainingJap: 0,
      displayBead: 0,
      todayJap: 0,
      todayCompletedMalas: 0,
      weekJap: 0,
      monthJap: 0,
      digitalJap: 0,
      manualJap: 0,
      digitalCompletedMalas: 0,
      manualCompletedMalas: 0,
    }
  );
}

/**
 * Idempotent merge of events by unique eventId so reconnects and imports never double-count.
 */
export function mergeEventsIdempotent(
  existing: JapEvent[],
  incoming: JapEvent[],
  markSynced: boolean = false
): { merged: JapEvent[]; newlyAdded: number } {
  const seen = new Set(existing.map((e) => e.eventId));
  const merged = [...existing];
  let newlyAdded = 0;

  for (const ev of incoming) {
    if (!seen.has(ev.eventId)) {
      seen.add(ev.eventId);
      merged.push(markSynced ? { ...ev, synced: true } : ev);
      newlyAdded += 1;
    }
  }

  return { merged, newlyAdded };
}

/**
 * Non-destructive, idempotent migration from legacy Turn 1 localStorage format (`ds_devotional_jap_v1`).
 * Preserves every existing completion event AND unfinished bead counts safely.
 */
export function migrateLegacyJapState(
  rawLegacy: LegacyJapState | null | undefined,
  existingLedger: JapLedgerState = createEmptyLedgerState(),
  now: Date = new Date()
): JapLedgerState {
  if (!rawLegacy || typeof rawLegacy !== 'object') return existingLedger;

  const seenEvents = new Set(existingLedger.events.map((e) => e.eventId));
  const migratedSet = new Set(existingLedger.migratedIds);
  const nextEvents = [...existingLedger.events];

  // 1. Migrate legacy completion events
  if (Array.isArray(rawLegacy.completionEvents)) {
    for (const ev of rawLegacy.completionEvents) {
      if (!ev || !ev.eventId || seenEvents.has(ev.eventId)) continue;
      const delta =
        typeof ev.japCount === 'number' && ev.japCount > 0
          ? Math.floor(ev.japCount)
          : Math.max(0, Math.floor(ev.completedMalas ?? 0)) * MALA_SIZE;
      if (delta <= 0) continue;

      seenEvents.add(ev.eventId);
      migratedSet.add(ev.eventId);
      nextEvents.push({
        eventId: ev.eventId,
        mantraId: ev.mantraId || 'om-namah-shivaya',
        deltaJap: delta,
        source: ev.source === 'manual' ? 'manual' : 'digital',
        timestamp: ev.timestamp || now.toISOString(),
        istDate: ev.istDate || getIstDateKey(now),
        note: ev.note,
        synced: false,
      });
    }
  }

  // 2. Migrate unfinished per-mantra bead remainders once per mantra
  if (rawLegacy.currentCounts && typeof rawLegacy.currentCounts === 'object') {
    for (const [mantraId, countRaw] of Object.entries(rawLegacy.currentCounts)) {
      const marker = `legacy-remainder-${mantraId}`;
      const count = Math.floor(Number(countRaw));
      if (!Number.isFinite(count) || count <= 0 || migratedSet.has(marker)) continue;

      migratedSet.add(marker);
      seenEvents.add(marker);
      nextEvents.push({
        eventId: marker,
        mantraId,
        deltaJap: count,
        source: 'digital',
        timestamp: now.toISOString(),
        istDate: getIstDateKey(now),
        note: 'migrated-remainder',
        synced: false,
      });
    }
  }

  return {
    schemaVersion: 2,
    events: nextEvents,
    lastTapMantraId: rawLegacy.lastTapMantraId ?? existingLedger.lastTapMantraId,
    migratedIds: Array.from(migratedSet),
  };
}

/**
 * Computes daily aggregated jap totals for the past N IST days (for charts).
 */
export function getDailySeries(
  state: JapLedgerState,
  days: number = 7,
  now: Date = new Date()
): Array<{ istDate: string; label: string; totalJap: number; digitalJap: number; manualJap: number }> {
  const byDay: Record<string, { digital: number; manual: number }> = {};
  for (const ev of state.events) {
    if (!byDay[ev.istDate]) byDay[ev.istDate] = { digital: 0, manual: 0 };
    if (ev.source === 'digital') byDay[ev.istDate].digital += ev.deltaJap;
    else byDay[ev.istDate].manual += ev.deltaJap;
  }

  const todayKey = getIstDateKey(now);
  const [y, m, d] = todayKey.split('-').map(Number);
  const result: Array<{ istDate: string; label: string; totalJap: number; digitalJap: number; manualJap: number }> = [];

  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(y, m - 1, d - i));
    const key = dt.toISOString().slice(0, 10);
    const label = `${dt.getUTCDate()}/${dt.getUTCMonth() + 1}`;
    const raw = byDay[key] ?? { digital: 0, manual: 0 };
    const dig = Math.max(0, raw.digital);
    const man = Math.max(0, raw.manual);
    result.push({
      istDate: key,
      label,
      totalJap: dig + man,
      digitalJap: dig,
      manualJap: man,
    });
  }

  return result;
}
