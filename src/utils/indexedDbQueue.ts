import type { JapEvent, JapLedgerState } from './japLogic';
import { createEmptyLedgerState } from './japLogic';

const DB_NAME = 'ds_ward10_devotional_db';
const DB_VERSION = 1;
const STORE_LEDGER = 'ledger';
const STORE_QUEUE = 'sync_queue';
const FALLBACK_LEDGER_KEY = 'ds_devotional_ledger_v2';
const FALLBACK_QUEUE_KEY = 'ds_devotional_idb_queue_fallback_v2';

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

let cachedDbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (cachedDbPromise) return cachedDbPromise;
  cachedDbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_LEDGER)) {
        db.createObjectStore(STORE_LEDGER, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: 'eventId' });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onclose = () => {
        cachedDbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => {
      cachedDbPromise = null;
      reject(request.error ?? new Error('IndexedDB open failed'));
    };
  });
  return cachedDbPromise;
}

function safeReadFallback<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteFallback(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota safe
  }
}

export async function loadLedgerFromStorage(): Promise<JapLedgerState> {
  if (!hasIndexedDb()) {
    return safeReadFallback<JapLedgerState>(FALLBACK_LEDGER_KEY, createEmptyLedgerState());
  }
  try {
    const db = await openDb();
    return await new Promise<JapLedgerState>((resolve) => {
      const tx = db.transaction(STORE_LEDGER, 'readonly');
      const store = tx.objectStore(STORE_LEDGER);
      const req = store.get('primary');
      req.onsuccess = () => {
        const res = req.result as { id: string; state: JapLedgerState } | undefined;
        if (res?.state?.schemaVersion === 2) {
          resolve(res.state);
        } else {
          resolve(safeReadFallback<JapLedgerState>(FALLBACK_LEDGER_KEY, createEmptyLedgerState()));
        }
      };
      req.onerror = () =>
        resolve(safeReadFallback<JapLedgerState>(FALLBACK_LEDGER_KEY, createEmptyLedgerState()));
    });
  } catch {
    return safeReadFallback<JapLedgerState>(FALLBACK_LEDGER_KEY, createEmptyLedgerState());
  }
}

export async function saveLedgerToStorage(state: JapLedgerState): Promise<void> {
  // Always mirror synchronously to localStorage for instant boot & offline fallback
  safeWriteFallback(FALLBACK_LEDGER_KEY, state);
  if (!hasIndexedDb()) return;
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_LEDGER, 'readwrite');
      tx.objectStore(STORE_LEDGER).put({ id: 'primary', state, updatedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // localStorage mirror already holds durable state
  }
}

export async function enqueuePendingEvents(events: JapEvent[]): Promise<void> {
  if (events.length === 0) return;
  if (!hasIndexedDb()) {
    const existing = safeReadFallback<JapEvent[]>(FALLBACK_QUEUE_KEY, []);
    const seen = new Set(existing.map((e) => e.eventId));
    const merged = [...existing];
    for (const ev of events) {
      if (!seen.has(ev.eventId)) {
        seen.add(ev.eventId);
        merged.push(ev);
      }
    }
    safeWriteFallback(FALLBACK_QUEUE_KEY, merged);
    return;
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      const store = tx.objectStore(STORE_QUEUE);
      for (const ev of events) {
        store.put(ev);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore gracefully
  }
}

export async function getPendingQueueCount(): Promise<number> {
  if (!hasIndexedDb()) {
    return safeReadFallback<JapEvent[]>(FALLBACK_QUEUE_KEY, []).length;
  }
  try {
    const db = await openDb();
    return await new Promise<number>((resolve) => {
      const tx = db.transaction(STORE_QUEUE, 'readonly');
      const req = tx.objectStore(STORE_QUEUE).count();
      req.onsuccess = () => resolve(req.result ?? 0);
      req.onerror = () => resolve(0);
    });
  } catch {
    return 0;
  }
}

export async function clearSyncedQueueEvents(eventIds: string[]): Promise<void> {
  if (eventIds.length === 0) return;
  if (!hasIndexedDb()) {
    const set = new Set(eventIds);
    const existing = safeReadFallback<JapEvent[]>(FALLBACK_QUEUE_KEY, []);
    safeWriteFallback(
      FALLBACK_QUEUE_KEY,
      existing.filter((e) => !set.has(e.eventId))
    );
    return;
  }
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_QUEUE, 'readwrite');
      const store = tx.objectStore(STORE_QUEUE);
      for (const id of eventIds) {
        store.delete(id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}
