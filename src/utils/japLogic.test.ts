import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MALA_SIZE,
  createEmptyLedgerState,
  recordSingleTap,
  undoLastTap,
  resetCurrentSession,
  addManualEntry,
  updateManualEntry,
  deleteJapEvent,
  computeOverallJapStats,
  getMantraBreakdown,
  getMantraTotalJap,
  mergeEventsIdempotent,
  migrateLegacyJapState,
  computeManualJapTotal,
} from './japLogic';

describe('Exact Jap Counting Engine (v2)', () => {
  it('progresses cleanly 0 -> 107 -> 108 -> 109 -> 216 for a single mantra', () => {
    let state = createEmptyLedgerState();
    const now = new Date('2026-12-27T08:00:00Z');

    for (let i = 1; i <= 107; i++) {
      const res = recordSingleTap(state, 'om-namah-shivaya', now);
      state = res.nextState;
      assert.equal(res.completedMala, false);
    }

    let stats = computeOverallJapStats(state, { now });
    let shiva = getMantraBreakdown(stats, 'om-namah-shivaya');
    assert.equal(shiva.totalJap, 107);
    assert.equal(shiva.remainingJap, 107);
    assert.equal(shiva.completedMalas, 0);
    assert.equal(stats.completedMalas, 0);

    // 108th tap completes exactly 1 mala
    const tap108 = recordSingleTap(state, 'om-namah-shivaya', now);
    state = tap108.nextState;
    assert.equal(tap108.completedMala, true);
    assert.equal(tap108.remainingJap, 0);
    assert.equal(tap108.displayBead, 108);
    assert.equal(tap108.completedMalasForMantra, 1);

    stats = computeOverallJapStats(state, { now });
    shiva = getMantraBreakdown(stats, 'om-namah-shivaya');
    assert.equal(shiva.totalJap, 108);
    assert.equal(shiva.remainingJap, 0);
    assert.equal(shiva.displayBead, 108);
    assert.equal(shiva.completedMalas, 1);
    assert.equal(stats.completedMalas, 1);

    // 109th tap -> 1 completed + bead 1/108
    const tap109 = recordSingleTap(state, 'om-namah-shivaya', now);
    state = tap109.nextState;
    assert.equal(tap109.completedMala, false);
    assert.equal(tap109.displayBead, 1);
    stats = computeOverallJapStats(state, { now });
    shiva = getMantraBreakdown(stats, 'om-namah-shivaya');
    assert.equal(shiva.totalJap, 109);
    assert.equal(shiva.remainingJap, 1);
    assert.equal(shiva.displayBead, 1);
    assert.equal(shiva.completedMalas, 1);

    // Reach 216 -> 2 completed + bead 108/108
    for (let i = 110; i <= 216; i++) {
      state = recordSingleTap(state, 'om-namah-shivaya', now).nextState;
    }
    stats = computeOverallJapStats(state, { now });
    shiva = getMantraBreakdown(stats, 'om-namah-shivaya');
    assert.equal(shiva.totalJap, 216);
    assert.equal(shiva.remainingJap, 0);
    assert.equal(shiva.displayBead, 108);
    assert.equal(shiva.completedMalas, 2);
    assert.equal(stats.completedMalas, 2);
  });

  it('enforces exact multi-mantra rule: Shiva 107 + Radhe 1 = 0 overall completed malas', () => {
    let state = createEmptyLedgerState();
    const now = new Date('2026-12-27T08:00:00Z');

    for (let i = 0; i < 107; i++) {
      state = recordSingleTap(state, 'om-namah-shivaya', now).nextState;
    }
    state = recordSingleTap(state, 'radhe-radhe', now).nextState;

    const stats = computeOverallJapStats(state, { now });
    assert.equal(stats.totalJap, 108);
    assert.equal(stats.completedMalas, 0); // NOT floor(108/108) = 1!
    assert.equal(getMantraBreakdown(stats, 'om-namah-shivaya').completedMalas, 0);
    assert.equal(getMantraBreakdown(stats, 'radhe-radhe').completedMalas, 0);
  });

  it('enforces exact multi-mantra rule: Shiva 108 + Radhe 1 = 1 overall completed mala', () => {
    let state = createEmptyLedgerState();
    const now = new Date('2026-12-27T08:00:00Z');

    for (let i = 0; i < 108; i++) {
      state = recordSingleTap(state, 'om-namah-shivaya', now).nextState;
    }
    state = recordSingleTap(state, 'radhe-radhe', now).nextState;

    const stats = computeOverallJapStats(state, { now });
    assert.equal(stats.totalJap, 109);
    assert.equal(stats.completedMalas, 1);
    assert.equal(getMantraBreakdown(stats, 'om-namah-shivaya').completedMalas, 1);
    assert.equal(getMantraBreakdown(stats, 'radhe-radhe').completedMalas, 0);
  });

  it('handles manual entries with malas + extraJap (5 * 108 + 27 = 567) plus edit & delete', () => {
    assert.equal(computeManualJapTotal(5, 27), 567);

    let state = createEmptyLedgerState();
    const now = new Date('2026-12-27T10:00:00Z');
    const added = addManualEntry(
      state,
      { mantraId: 'shri-shivay', malas: 5, extraJap: 27, istDate: '2026-12-27', note: 'morning' },
      false,
      now
    );
    assert.equal(added.error, undefined);
    assert.ok(added.event);
    state = added.nextState;

    let stats = computeOverallJapStats(state, { now });
    let bd = getMantraBreakdown(stats, 'shri-shivay');
    assert.equal(bd.totalJap, 567);
    assert.equal(bd.completedMalas, 5);
    assert.equal(bd.remainingJap, 27);
    assert.equal(bd.manualJap, 567);
    assert.equal(bd.digitalJap, 0);

    // Edit manual entry to 2 malas + 0 extra
    const edited = updateManualEntry(
      state,
      added.event!.eventId,
      { malas: 2, extraJap: 0, istDate: '2026-12-27' },
      now
    );
    assert.equal(edited.error, undefined);
    state = edited.nextState;
    stats = computeOverallJapStats(state, { now });
    assert.equal(stats.totalJap, 216);
    assert.equal(stats.completedMalas, 2);

    // Delete manual entry
    state = deleteJapEvent(state, added.event!.eventId);
    stats = computeOverallJapStats(state, { now });
    assert.equal(stats.totalJap, 0);
    assert.equal(stats.completedMalas, 0);
  });

  it('rolls back cleanly across the 108 boundary on undo and never goes negative', () => {
    let state = createEmptyLedgerState();
    const now = new Date('2026-12-27T08:00:00Z');

    // Undo on empty state is a safe no-op
    assert.equal(undoLastTap(state, 'om-namah-shivaya', now).undone, false);
    assert.equal(getMantraTotalJap(state, 'om-namah-shivaya'), 0);

    for (let i = 0; i < MALA_SIZE; i++) {
      state = recordSingleTap(state, 'om-namah-shivaya', now).nextState;
    }
    assert.equal(computeOverallJapStats(state, { now }).completedMalas, 1);

    const undone = undoLastTap(state, 'om-namah-shivaya', now);
    assert.equal(undone.undone, true);
    state = undone.nextState;

    const stats = computeOverallJapStats(state, { now });
    const shiva = getMantraBreakdown(stats, 'om-namah-shivaya');
    assert.equal(shiva.totalJap, 107);
    assert.equal(shiva.remainingJap, 107);
    assert.equal(shiva.completedMalas, 0);
  });

  it('resets ONLY unfinished remainder, preserving completed malas', () => {
    let state = createEmptyLedgerState();
    const now = new Date('2026-12-27T08:00:00Z');

    for (let i = 0; i < 120; i++) {
      state = recordSingleTap(state, 'sita-ram', now).nextState;
    }
    const reset = resetCurrentSession(state, 'sita-ram', now);
    assert.equal(reset.removedJap, 12);
    const stats = computeOverallJapStats(reset.nextState, { now });
    const sita = getMantraBreakdown(stats, 'sita-ram');
    assert.equal(sita.totalJap, 108);
    assert.equal(sita.completedMalas, 1);
    assert.equal(sita.remainingJap, 0);
  });

  it('splits today counts accurately across IST midnight rollover', () => {
    let state = createEmptyLedgerState();
    // 2026-12-27T18:29:00Z = 2026-12-27 23:59 IST
    const beforeMidnight = new Date('2026-12-27T18:29:00Z');
    // 2026-12-27T18:31:00Z = 2026-12-28 00:01 IST
    const afterMidnight = new Date('2026-12-27T18:31:00Z');

    state = recordSingleTap(state, 'om-namah-shivaya', beforeMidnight).nextState;
    state = recordSingleTap(state, 'om-namah-shivaya', afterMidnight).nextState;

    const stats = computeOverallJapStats(state, { now: afterMidnight });
    assert.equal(stats.totalJap, 2);
    assert.equal(stats.todayJap, 1);
  });

  it('rejects invalid manual entries (future date, extraJap >= 108, 0 total)', () => {
    const state = createEmptyLedgerState();
    const now = new Date('2026-12-27T08:00:00Z');

    assert.ok(addManualEntry(state, { mantraId: 'sita-ram', malas: 0, extraJap: 0, istDate: '2026-12-27' }, false, now).error);
    assert.ok(addManualEntry(state, { mantraId: 'sita-ram', malas: 1, extraJap: 108, istDate: '2026-12-27' }, false, now).error);
    assert.ok(addManualEntry(state, { mantraId: 'sita-ram', malas: 1, extraJap: 0, istDate: '2026-12-29' }, false, now).error);
  });

  it('merges idempotently by eventId and migrates legacy v1 state safely without duplicates', () => {
    const legacy = {
      currentCounts: { 'om-namah-shivaya': 25 },
      completionEvents: [
        {
          eventId: 'leg_1',
          mantraId: 'om-namah-shivaya',
          completedMalas: 2,
          japCount: 216,
          source: 'manual' as const,
          timestamp: '2026-12-26T10:00:00Z',
          istDate: '2026-12-26',
        },
      ],
    };

    const m1 = migrateLegacyJapState(legacy);
    const m2 = migrateLegacyJapState(legacy, m1); // idempotent re-run!
    assert.equal(m1.events.length, 2);
    assert.equal(m2.events.length, 2);

    const stats = computeOverallJapStats(m2);
    assert.equal(stats.totalJap, 241);
    assert.equal(stats.completedMalas, 2);
    assert.equal(getMantraBreakdown(stats, 'om-namah-shivaya').remainingJap, 25);

    const dup = mergeEventsIdempotent(m2.events, m2.events);
    assert.equal(dup.newlyAdded, 0);
    assert.equal(dup.merged.length, 2);
  });

  it('reports honest sync status labels based on network and cloud connection', () => {
    const s = recordSingleTap(createEmptyLedgerState(), 'om-namah-shivaya').nextState;
    assert.equal(computeOverallJapStats(s, { isOnline: false, cloudConnected: false }).syncStatus, 'offline-saved');
    assert.equal(computeOverallJapStats(s, { isOnline: true, cloudConnected: false }).syncStatus, 'local-only');
    assert.equal(computeOverallJapStats(s, { isOnline: true, cloudConnected: true }).syncStatus, 'pending-sync');
    assert.equal(computeOverallJapStats(s, { isOnline: true, cloudConnected: true, isSyncing: true }).syncStatus, 'syncing');
  });
});
