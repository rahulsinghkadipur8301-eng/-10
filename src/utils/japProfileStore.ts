/**
 * Atomic IndexedDB multi-profile devotional store adapted from `reference/jap-offline-store.mjs`.
 * Strictly isolated from Civic Jan Samvad data. Uses opaque local profile IDs.
 * Stores:
 *  - profiles: keyPath 'id'
 *  - snapshots: keyPath ['profileId', 'mantraId']
 *  - events: keyPath ['profileId', 'eventId']
 *  - meta: activeProfile pointer & setup state
 */
import type { JapEvent, JapLedgerState } from './japLogic';
import { getDisplayBead, MALA_SIZE } from './japLogic';

const DB_NAME = 'ds_private_jap_v3';
const DB_VERSION = 1;

export interface LocalJapProfile {
  id: string;
  displayName: string;
  /** Optional mobile entered strictly for local backup reference until real OTP cloud backup is connected */
  backupPhoneHint?: string;
  isGuest: boolean;
  lastMantraId: string;
  createdAt: string;
  haptics: boolean;
}

export interface ProfileSnapshot {
  profileId: string;
  mantraId: string;
  total: number;
  digitalStack: string[];
  lastEventId: string | null;
}

function idbReq<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
    tx.onerror = () => reject(tx.error || new Error('IndexedDB transaction failed'));
  });
}

export async function openPrivateJapDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return null;
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('profiles')) {
          db.createObjectStore('profiles', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('snapshots')) {
          db.createObjectStore('snapshots', { keyPath: ['profileId', 'mantraId'] });
        }
        if (!db.objectStoreNames.contains('events')) {
          db.createObjectStore('events', { keyPath: ['profileId', 'eventId'] });
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadActiveProfileContext(): Promise<{
  profile: LocalJapProfile | null;
  allProfiles: LocalJapProfile[];
  events: JapEvent[];
  setupDismissed: boolean;
} | null> {
  const db = await openPrivateJapDB();
  if (!db) return null;
  try {
    const tx = db.transaction(['profiles', 'events', 'meta'], 'readonly');
    const completion = txDone(tx);
    const activeId = (await idbReq(tx.objectStore('meta').get('activeProfile'))) as string | undefined;
    const setupDismissed = Boolean(await idbReq(tx.objectStore('meta').get('setupDismissed')));
    const allProfiles = ((await idbReq(tx.objectStore('profiles').getAll())) as LocalJapProfile[]) || [];
    const profile = activeId ? allProfiles.find((p) => p.id === activeId) ?? null : null;
    let events: JapEvent[] = [];
    if (profile) {
      const rawEvents = (await idbReq(tx.objectStore('events').getAll())) as Array<
        JapEvent & { profileId?: string }
      >;
      events = rawEvents
        .filter((e) => e.profileId === profile.id)
        .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    }
    await completion;
    return { profile, allProfiles, events, setupDismissed };
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export async function createLocalJapProfile(params: {
  displayName?: string;
  backupPhoneHint?: string;
  isGuest: boolean;
  lastMantraId?: string;
  seedEvents?: JapEvent[];
}): Promise<LocalJapProfile | null> {
  const db = await openPrivateJapDB();
  if (!db) return null;
  try {
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `prof_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const profile: LocalJapProfile = {
      id,
      displayName: (params.displayName || '').trim().slice(0, 80) || (params.isGuest ? 'अनाम साधक' : 'साधक'),
      backupPhoneHint: params.backupPhoneHint?.replace(/\D/g, '').slice(-10) || undefined,
      isGuest: params.isGuest,
      lastMantraId: params.lastMantraId || 'om-namah-shivaya',
      createdAt: new Date().toISOString(),
      haptics: true,
    };

    const tx = db.transaction(['profiles', 'snapshots', 'events', 'meta'], 'readwrite');
    const completion = txDone(tx);
    tx.objectStore('profiles').add(profile);
    tx.objectStore('meta').put(profile.id, 'activeProfile');
    tx.objectStore('meta').put(true, 'setupDismissed');

    if (params.seedEvents && params.seedEvents.length > 0) {
      const snaps = new Map<string, ProfileSnapshot>();
      const evStore = tx.objectStore('events');
      for (const ev of params.seedEvents) {
        evStore.put({ ...ev, profileId: profile.id });
        const snap = snaps.get(ev.mantraId) ?? {
          profileId: profile.id,
          mantraId: ev.mantraId,
          total: 0,
          digitalStack: [],
          lastEventId: null,
        };
        snap.total = Math.max(0, snap.total + ev.deltaJap);
        if (ev.source === 'digital' && ev.deltaJap === 1) snap.digitalStack.push(ev.eventId);
        if (ev.deltaJap < 0) snap.digitalStack.pop();
        snap.lastEventId = ev.eventId;
        snaps.set(ev.mantraId, snap);
      }
      const snapStore = tx.objectStore('snapshots');
      for (const s of snaps.values()) {
        snapStore.put(s);
      }
    }

    await completion;
    return profile;
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export async function setActiveProfileId(profileId: string): Promise<JapEvent[]> {
  const db = await openPrivateJapDB();
  if (!db) return [];
  try {
    const tx = db.transaction(['profiles', 'events', 'meta'], 'readwrite');
    const completion = txDone(tx);
    const p = (await idbReq(tx.objectStore('profiles').get(profileId))) as LocalJapProfile | undefined;
    if (!p) {
      await completion;
      return [];
    }
    tx.objectStore('meta').put(profileId, 'activeProfile');
    const rawEvents = (await idbReq(tx.objectStore('events').getAll())) as Array<
      JapEvent & { profileId?: string }
    >;
    await completion;
    return rawEvents
      .filter((e) => e.profileId === profileId)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  } catch {
    return [];
  } finally {
    db.close();
  }
}

export async function markSetupDismissed(): Promise<void> {
  const db = await openPrivateJapDB();
  if (!db) return;
  try {
    const tx = db.transaction(['meta'], 'readwrite');
    const completion = txDone(tx);
    tx.objectStore('meta').put(true, 'setupDismissed');
    await completion;
  } catch {
    // ignore
  } finally {
    db.close();
  }
}

/**
 * Atomically records a single devotional event + updates snapshot + updates active profile lastMantraId.
 * Idempotent on [profileId, eventId].
 */
export async function atomicRecordProfileEvent(
  profileId: string,
  ev: JapEvent
): Promise<{ ok: boolean; duplicate?: boolean; displayBead?: number; malas?: number }> {
  const db = await openPrivateJapDB();
  if (!db) return { ok: false };
  try {
    const tx = db.transaction(['profiles', 'snapshots', 'events', 'meta'], 'readwrite');
    const completion = txDone(tx);
    const profiles = tx.objectStore('profiles');
    const snapshots = tx.objectStore('snapshots');
    const events = tx.objectStore('events');

    const profile = (await idbReq(profiles.get(profileId))) as LocalJapProfile | undefined;
    if (!profile) {
      tx.abort();
      await completion.catch(() => undefined);
      return { ok: false };
    }

    const existing = await idbReq(events.get([profileId, ev.eventId]));
    const prior = ((await idbReq(snapshots.get([profileId, ev.mantraId]))) as ProfileSnapshot | undefined) ?? {
      profileId,
      mantraId: ev.mantraId,
      total: 0,
      digitalStack: [],
      lastEventId: null,
    };

    if (existing) {
      await completion;
      return {
        ok: true,
        duplicate: true,
        displayBead: getDisplayBead(prior.total),
        malas: Math.floor(prior.total / MALA_SIZE),
      };
    }

    events.add({ ...ev, profileId });
    const nextTotal = Math.max(0, prior.total + ev.deltaJap);
    const nextStack = [...prior.digitalStack];
    if (ev.source === 'digital' && ev.deltaJap === 1) {
      nextStack.push(ev.eventId);
    } else if (ev.deltaJap < 0 && ev.source === 'digital') {
      if (ev.correctionOf) {
        const idx = nextStack.lastIndexOf(ev.correctionOf);
        if (idx >= 0) nextStack.splice(idx, 1);
      } else if (ev.deltaJap === -1 && nextStack.length > 0) {
        nextStack.pop();
      } else {
        // session remainder reset
        const removeCount = Math.min(nextStack.length, Math.abs(ev.deltaJap));
        nextStack.splice(nextStack.length - removeCount, removeCount);
      }
    }

    snapshots.put({
      profileId,
      mantraId: ev.mantraId,
      total: nextTotal,
      digitalStack: nextStack,
      lastEventId: ev.eventId,
    });
    profiles.put({ ...profile, lastMantraId: ev.mantraId });
    tx.objectStore('meta').put(profileId, 'activeProfile');

    await completion;
    return {
      ok: true,
      displayBead: getDisplayBead(nextTotal),
      malas: Math.floor(nextTotal / MALA_SIZE),
    };
  } catch {
    return { ok: false };
  } finally {
    db.close();
  }
}

export async function syncProfileEvents(
  profileId: string,
  ledger: JapLedgerState
): Promise<void> {
  const db = await openPrivateJapDB();
  if (!db) return;
  try {
    const tx = db.transaction(['snapshots', 'events'], 'readwrite');
    const completion = txDone(tx);
    const eventsStore = tx.objectStore('events');
    const snapStore = tx.objectStore('snapshots');

    // Clear and rewrite only this profile's events & snapshots safely
    const allEv = (await idbReq(eventsStore.getAll())) as Array<JapEvent & { profileId?: string }>;
    for (const e of allEv) {
      if (e.profileId === profileId) {
        eventsStore.delete([profileId, e.eventId]);
      }
    }
    const allSnap = (await idbReq(snapStore.getAll())) as ProfileSnapshot[];
    for (const s of allSnap) {
      if (s.profileId === profileId) {
        snapStore.delete([profileId, s.mantraId]);
      }
    }

    const snaps = new Map<string, ProfileSnapshot>();
    for (const ev of ledger.events) {
      eventsStore.put({ ...ev, profileId });
      const snap = snaps.get(ev.mantraId) ?? {
        profileId,
        mantraId: ev.mantraId,
        total: 0,
        digitalStack: [],
        lastEventId: null,
      };
      snap.total = Math.max(0, snap.total + ev.deltaJap);
      if (ev.source === 'digital' && ev.deltaJap === 1) snap.digitalStack.push(ev.eventId);
      if (ev.deltaJap === -1 && snap.digitalStack.length > 0) snap.digitalStack.pop();
      snap.lastEventId = ev.eventId;
      snaps.set(ev.mantraId, snap);
    }
    for (const s of snaps.values()) {
      snapStore.put(s);
    }

    await completion;
  } catch {
    // ignore
  } finally {
    db.close();
  }
}

export async function updateLocalProfileMeta(
  profileId: string,
  patch: Partial<Pick<LocalJapProfile, 'displayName' | 'backupPhoneHint' | 'lastMantraId' | 'haptics'>>
): Promise<LocalJapProfile | null> {
  const db = await openPrivateJapDB();
  if (!db) return null;
  try {
    const tx = db.transaction(['profiles'], 'readwrite');
    const completion = txDone(tx);
    const store = tx.objectStore('profiles');
    const existing = (await idbReq(store.get(profileId))) as LocalJapProfile | undefined;
    if (!existing) {
      await completion;
      return null;
    }
    const updated: LocalJapProfile = { ...existing, ...patch };
    store.put(updated);
    await completion;
    return updated;
  } catch {
    return null;
  } finally {
    db.close();
  }
}
