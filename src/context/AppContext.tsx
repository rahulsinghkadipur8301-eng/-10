import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import {
  type Language,
  type MantraConfig,
  INITIAL_MANTRAS,
} from '../data/content';
import {
  type JapLedgerState,
  type LegacyJapState,
  type OverallJapStats,
  createEmptyLedgerState,
  recordSingleTap,
  undoLastTap,
  resetCurrentSession,
  addManualEntry,
  updateManualEntry,
  deleteJapEvent,
  computeOverallJapStats,
  migrateLegacyJapState,
  getMantraBreakdown,
} from '../utils/japLogic';
import {
  loadLedgerFromStorage,
  saveLedgerToStorage,
  enqueuePendingEvents,
} from '../utils/indexedDbQueue';
import {
  type LocalJapProfile,
  loadActiveProfileContext,
  createLocalJapProfile,
  setActiveProfileId,
  atomicRecordProfileEvent,
  syncProfileEvents,
  updateLocalProfileMeta,
} from '../utils/japProfileStore';
import {
  type HapticPreferences,
  DEFAULT_HAPTIC_PREFS,
} from '../utils/haptics';
import { getDevotionalSyncAdapter } from '../services/syncAdapter';
import {
  type CitizenAccount,
  type AssistanceRequest,
  type AppointmentSlot,
  formatCitizenServiceId,
} from '../utils/civicLogic';
import { useOnlineStatus, registerServiceWorker } from '../utils/pwa';

// Strictly separated storage keys: devotional offline vs civic session
const LANG_KEY = 'ds_pref_lang';
const LEGACY_DEVOTIONAL_KEY = 'ds_devotional_jap_v1';
const DEVOTIONAL_PROFILE_KEY = 'ds_devotional_profile_v1';
const DEVOTIONAL_MANTRAS_KEY = 'ds_devotional_mantras_v1';
const DEVOTIONAL_BOOKMARKS_KEY = 'ds_devotional_bookmarks_v1';
const DEVOTIONAL_PROGRAMS_KEY = 'ds_devotional_programs_v1';
const DEVOTIONAL_HAPTICS_KEY = 'ds_devotional_haptics_v1';
const DEVOTIONAL_SANKALP_KEY = 'ds_devotional_sankalp_v1';
const DEVOTIONAL_SELECTED_MANTRA_KEY = 'ds_devotional_selected_mantra_v1';

// Civic data uses separate keys (NEVER cached by Service Worker)
const CIVIC_ACCOUNTS_KEY = 'ds_civic_demo_accounts_v1';
const CIVIC_SESSION_KEY = 'ds_civic_demo_active_id_v1';
const CIVIC_REQUESTS_KEY = 'ds_civic_demo_requests_v1';
const CIVIC_APPOINTMENTS_KEY = 'ds_civic_demo_appointments_v1';
const CIVIC_NOTICES_KEY = 'ds_civic_demo_notices_v1';

export interface DevotionalProfile {
  displayName: string;
  optInLeaderboard: boolean;
  publicDisplayName: string;
}

export interface ShivProgramme {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  status: 'upcoming' | 'completed' | 'draft';
  mediaUrl?: string;
}

export interface PublicNotice {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
}

export interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  isOnline: boolean;
  updateAvailable: (() => void) | null;
  dismissUpdate: () => void;

  // Devotional domain (100% offline-capable, strictly separated from civic)
  mantras: MantraConfig[];
  selectedMantraId: string;
  setSelectedMantraId: (id: string) => void;
  addCustomMantra: (name: string) => void;
  japLedger: JapLedgerState;
  japStats: OverallJapStats;
  hapticPrefs: HapticPreferences;
  updateHapticPrefs: (patch: Partial<HapticPreferences>) => void;
  dailySankalpMalas: number;
  setDailySankalpMalas: (malas: number) => void;
  lastSyncNotice: string | null;
  clearSyncNotice: () => void;
  tapJap: (mantraId: string) => { completedMala: boolean; remainingJap: number; completedMalasForMantra: number };
  undoJap: (mantraId: string) => boolean;
  resetJap: (mantraId: string) => number;
  recordManualEntry: (params: {
    mantraId: string;
    malas: number;
    extraJap: number;
    istDate: string;
    note?: string;
  }) => { error?: string };
  editManualEntry: (
    eventId: string,
    params: { malas: number; extraJap: number; istDate: string; note?: string }
  ) => { error?: string };
  deleteJapEntry: (eventId: string) => void;
  devotionalProfile: DevotionalProfile;
  updateDevotionalProfile: (patch: Partial<DevotionalProfile>) => void;
  bookmarkedArticles: string[];
  toggleBookmark: (articleId: string) => void;
  programmes: ShivProgramme[];
  addProgramme: (p: Omit<ShivProgramme, 'id'>) => void;
  deleteProgramme: (id: string) => void;
  cloudConnected: boolean;

  // Private multi-profile local Jap store (offline-first, strictly isolated from civic)
  activeJapProfile: LocalJapProfile | null;
  japProfiles: LocalJapProfile[];
  needsFirstTimeSheet: boolean;
  createOrUpdateJapProfile: (params: {
    displayName?: string;
    backupPhoneHint?: string;
    isGuest: boolean;
  }) => Promise<void>;
  switchJapProfile: (profileId: string) => Promise<void>;

  // 10-second top-right portrait session state on Shiv Jap entry
  devotionalPortraitActive: boolean;
  devotionalPortraitExpiresAt: number | null;
  enterDevotionalVisit: () => void;
  finishDevotionalPortrait: () => void;
  leaveDevotionalVisit: () => void;

  // Civic Jan Samvad domain (strictly separated; fails closed when unconfigured in prod)
  citizenAccounts: CitizenAccount[];
  activeCitizen: CitizenAccount | null;
  registerDemoCitizen: (params: {
    fullName: string;
    mobile: string;
    language: Language;
    consent: boolean;
  }) => CitizenAccount;
  logoutCitizen: () => void;
  deleteActiveCitizen: () => void;
  requests: AssistanceRequest[];
  submitAssistanceRequest: (params: {
    category: AssistanceRequest['category'];
    locality: string;
    description: string;
  }) => AssistanceRequest | null;
  updateRequestStatus: (
    id: string,
    status: AssistanceRequest['status'],
    publicResponse?: string
  ) => void;
  appointments: AppointmentSlot[];
  bookAppointment: (params: {
    date: string;
    timeSlot: string;
    purpose: string;
  }) => { appointment?: AppointmentSlot; error?: string };
  cancelAppointment: (id: string) => void;
  notices: PublicNotice[];
  addNotice: (title: string, body: string) => void;
  deleteNotice: (id: string) => void;
}

const DEFAULT_NOTICES: PublicNotice[] = [
  {
    id: 'notice-1',
    title: 'वार्ड 10 जनसंवाद सूचना',
    body: 'नागरिक सहायता अनुरोध एवं भेंट समय बुकिंग हेतु जनसंवाद पोर्टल उपलब्ध है। सत्यापित प्रशासनिक सूचनाएँ यहाँ प्रकाशित की जाएँगी।',
    publishedAt: '2026-12-27',
  },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // quota safe
  }
}

function readInitialSyncLedger(): JapLedgerState {
  const v2 = safeReadJson<JapLedgerState | null>('ds_devotional_ledger_v2', null);
  const legacy = safeReadJson<LegacyJapState | null>(LEGACY_DEVOTIONAL_KEY, null);
  const base = v2 && v2.schemaVersion === 2 ? v2 : createEmptyLedgerState();
  return migrateLegacyJapState(legacy, base);
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isOnline = useOnlineStatus();
  const syncAdapter = useMemo(() => getDevotionalSyncAdapter(), []);
  const [updateAvailable, setUpdateAvailable] = useState<(() => void) | null>(null);
  const [lastSyncNotice, setLastSyncNotice] = useState<string | null>(null);
  const [isSyncing] = useState(false);

  // Private devotional profile state
  const [activeJapProfile, setActiveJapProfile] = useState<LocalJapProfile | null>(null);
  const [japProfiles, setJapProfiles] = useState<LocalJapProfile[]>([]);
  const [needsFirstTimeSheet, setNeedsFirstTimeSheet] = useState<boolean>(false);
  const activeProfileIdRef = useRef<string | null>(null);
  activeProfileIdRef.current = activeJapProfile?.id ?? null;

  // 10-second devotional portrait visit tracking (monotonic; never resets on chant/subpage/rerender)
  const devotionalVisitShownRef = useRef<boolean>(false);
  const [devotionalPortraitActive, setDevotionalPortraitActive] = useState<boolean>(false);
  const [devotionalPortraitExpiresAt, setDevotionalPortraitExpiresAt] = useState<number | null>(null);

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'mr' || saved === 'en' ? saved : 'hi';
    } catch {
      return 'hi';
    }
  });

  // Devotional state — bootstrapped synchronously from v2/legacy mirror, then reconciled with IndexedDB
  const [mantras, setMantras] = useState<MantraConfig[]>(() => {
    const stored = safeReadJson<MantraConfig[]>(DEVOTIONAL_MANTRAS_KEY, []);
    if (!Array.isArray(stored) || stored.length === 0) return INITIAL_MANTRAS;
    // Always preserve all 10 built-in mantras plus any saved custom mantras
    const custom = stored.filter((m) => m.isCustom);
    return [...INITIAL_MANTRAS, ...custom];
  });

  const [selectedMantraId, setSelectedMantraIdState] = useState<string>(() => {
    try {
      return localStorage.getItem(DEVOTIONAL_SELECTED_MANTRA_KEY) || 'om-namah-shivaya';
    } catch {
      return 'om-namah-shivaya';
    }
  });

  const [japLedger, setJapLedger] = useState<JapLedgerState>(() => readInitialSyncLedger());
  const japLedgerRef = useRef(japLedger);
  japLedgerRef.current = japLedger;

  const [hapticPrefs, setHapticPrefs] = useState<HapticPreferences>(() =>
    safeReadJson<HapticPreferences>(DEVOTIONAL_HAPTICS_KEY, DEFAULT_HAPTIC_PREFS)
  );
  const [dailySankalpMalas, setDailySankalpMalasState] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem(DEVOTIONAL_SANKALP_KEY));
      return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 11;
    } catch {
      return 11;
    }
  });
  const [devotionalProfile, setDevotionalProfile] = useState<DevotionalProfile>(() =>
    safeReadJson<DevotionalProfile>(DEVOTIONAL_PROFILE_KEY, {
      displayName: 'अनाम साधक',
      optInLeaderboard: false,
      publicDisplayName: '',
    })
  );
  const [bookmarkedArticles, setBookmarkedArticles] = useState<string[]>(() =>
    safeReadJson<string[]>(DEVOTIONAL_BOOKMARKS_KEY, [])
  );
  const [programmes, setProgrammes] = useState<ShivProgramme[]>(() =>
    safeReadJson<ShivProgramme[]>(DEVOTIONAL_PROGRAMS_KEY, [])
  );

  // Civic state
  const [citizenAccounts, setCitizenAccounts] = useState<CitizenAccount[]>(() =>
    safeReadJson<CitizenAccount[]>(CIVIC_ACCOUNTS_KEY, [])
  );
  const [activeCitizenId, setActiveCitizenId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(CIVIC_SESSION_KEY);
    } catch {
      return null;
    }
  });
  const [requests, setRequests] = useState<AssistanceRequest[]>(() =>
    safeReadJson<AssistanceRequest[]>(CIVIC_REQUESTS_KEY, [])
  );
  const [appointments, setAppointments] = useState<AppointmentSlot[]>(() =>
    safeReadJson<AppointmentSlot[]>(CIVIC_APPOINTMENTS_KEY, [])
  );
  const [notices, setNotices] = useState<PublicNotice[]>(() =>
    safeReadJson<PublicNotice[]>(CIVIC_NOTICES_KEY, DEFAULT_NOTICES)
  );

  // Reconcile IndexedDB durable ledger & private multi-profile store once on mount
  useEffect(() => {
    let active = true;
    Promise.all([loadActiveProfileContext(), loadLedgerFromStorage()]).then(
      ([profileCtx, idbState]) => {
        if (!active) return;

        if (profileCtx) {
          setJapProfiles(profileCtx.allProfiles);
          if (profileCtx.profile) {
            setActiveJapProfile(profileCtx.profile);
            setNeedsFirstTimeSheet(false);
            if (profileCtx.events.length > 0) {
              setJapLedger({
                schemaVersion: 2,
                events: profileCtx.events,
                lastTapMantraId: profileCtx.profile.lastMantraId,
                migratedIds: ['profile-v3'],
              });
            }
            return;
          }
          // No active profile yet -> show compact optional sheet on first Jap entry
          setNeedsFirstTimeSheet(!profileCtx.setupDismissed);
        } else {
          setNeedsFirstTimeSheet(true);
        }

        if (idbState.events.length > 0) {
          setJapLedger((curr) => {
            const seen = new Set(curr.events.map((e) => e.eventId));
            const missing = idbState.events.filter((e) => !seen.has(e.eventId));
            if (missing.length === 0) return curr;
            return {
              ...curr,
              events: [...curr.events, ...missing],
              migratedIds: Array.from(new Set([...curr.migratedIds, ...idbState.migratedIds])),
            };
          });
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Register Service Worker with update detection
  useEffect(() => {
    registerServiceWorker((applyUpdate) => {
      setUpdateAvailable(() => applyUpdate);
    });
  }, []);

  // Keep <html lang> aligned
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, []);

  const setSelectedMantraId = useCallback((id: string) => {
    setSelectedMantraIdState(id);
    try {
      localStorage.setItem(DEVOTIONAL_SELECTED_MANTRA_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  const setDailySankalpMalas = useCallback((malas: number) => {
    const safe = Math.max(1, Math.min(108, Math.floor(malas)));
    setDailySankalpMalasState(safe);
    try {
      localStorage.setItem(DEVOTIONAL_SANKALP_KEY, String(safe));
    } catch {
      // ignore
    }
  }, []);

  const updateHapticPrefs = useCallback((patch: Partial<HapticPreferences>) => {
    setHapticPrefs((prev) => {
      const next = { ...prev, ...patch };
      safeWriteJson(DEVOTIONAL_HAPTICS_KEY, next);
      return next;
    });
  }, []);

  // Persist devotional domain to IndexedDB + localStorage mirror
  useEffect(() => {
    saveLedgerToStorage(japLedger).catch(() => undefined);
  }, [japLedger]);
  useEffect(() => {
    safeWriteJson(DEVOTIONAL_PROFILE_KEY, devotionalProfile);
  }, [devotionalProfile]);
  useEffect(() => {
    safeWriteJson(DEVOTIONAL_MANTRAS_KEY, mantras);
  }, [mantras]);
  useEffect(() => {
    safeWriteJson(DEVOTIONAL_BOOKMARKS_KEY, bookmarkedArticles);
  }, [bookmarkedArticles]);
  useEffect(() => {
    safeWriteJson(DEVOTIONAL_PROGRAMS_KEY, programmes);
  }, [programmes]);

  // Persist civic domain (isolated keys; never cached by SW)
  useEffect(() => {
    safeWriteJson(CIVIC_ACCOUNTS_KEY, citizenAccounts);
  }, [citizenAccounts]);
  useEffect(() => {
    safeWriteJson(CIVIC_REQUESTS_KEY, requests);
  }, [requests]);
  useEffect(() => {
    safeWriteJson(CIVIC_APPOINTMENTS_KEY, appointments);
  }, [appointments]);
  useEffect(() => {
    safeWriteJson(CIVIC_NOTICES_KEY, notices);
  }, [notices]);

  // Derived canonical stats (recomputed cleanly whenever ledger/network changes)
  const japStats = useMemo(
    () =>
      computeOverallJapStats(japLedger, {
        isOnline,
        cloudConnected: syncAdapter.isCloudConnected,
        isSyncing,
      }),
    [japLedger, isOnline, syncAdapter.isCloudConnected, isSyncing]
  );

  // Devotional actions
  const enterDevotionalVisit = useCallback(() => {
    if (devotionalVisitShownRef.current) return;
    devotionalVisitShownRef.current = true;
    const expires = Date.now() + 10000;
    setDevotionalPortraitExpiresAt(expires);
    setDevotionalPortraitActive(true);
  }, []);

  const finishDevotionalPortrait = useCallback(() => {
    setDevotionalPortraitActive(false);
  }, []);

  const leaveDevotionalVisit = useCallback(() => {
    devotionalVisitShownRef.current = false;
    setDevotionalPortraitActive(false);
    setDevotionalPortraitExpiresAt(null);
  }, []);

  const createOrUpdateJapProfile = useCallback(
    async (params: { displayName?: string; backupPhoneHint?: string; isGuest: boolean }) => {
      const current = activeProfileIdRef.current;
      if (current) {
        const updated = await updateLocalProfileMeta(current, {
          displayName: params.displayName?.trim() || 'अनाम साधक',
          backupPhoneHint: params.backupPhoneHint || undefined,
        });
        if (updated) {
          setActiveJapProfile(updated);
          setJapProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        }
        setNeedsFirstTimeSheet(false);
        return;
      }

      const created = await createLocalJapProfile({
        displayName: params.displayName,
        backupPhoneHint: params.backupPhoneHint,
        isGuest: params.isGuest,
        lastMantraId: selectedMantraId,
        seedEvents: japLedgerRef.current.events,
      });
      if (created) {
        setActiveJapProfile(created);
        setJapProfiles((prev) => [created, ...prev]);
        setDevotionalProfile((prev) => ({ ...prev, displayName: created.displayName }));
      }
      setNeedsFirstTimeSheet(false);
    },
    [selectedMantraId]
  );

  const switchJapProfile = useCallback(async (profileId: string) => {
    const events = await setActiveProfileId(profileId);
    const nextProf = japProfiles.find((p) => p.id === profileId) ?? null;
    if (nextProf) {
      setActiveJapProfile(nextProf);
      setSelectedMantraIdState(nextProf.lastMantraId || 'om-namah-shivaya');
      const nextLedger: JapLedgerState = {
        schemaVersion: 2,
        events,
        lastTapMantraId: nextProf.lastMantraId,
        migratedIds: ['profile-v3'],
      };
      japLedgerRef.current = nextLedger;
      setJapLedger(nextLedger);
    }
  }, [japProfiles]);

  const tapJap = useCallback((mantraId: string) => {
    const res = recordSingleTap(japLedgerRef.current, mantraId, new Date(), false);
    japLedgerRef.current = res.nextState;
    setJapLedger(res.nextState);
    enqueuePendingEvents([res.newEvent]).catch(() => undefined);
    if (activeProfileIdRef.current) {
      atomicRecordProfileEvent(activeProfileIdRef.current, res.newEvent).catch(() => undefined);
    }
    return {
      completedMala: res.completedMala,
      remainingJap: res.remainingJap,
      completedMalasForMantra: res.completedMalasForMantra,
    };
  }, []);

  const undoJap = useCallback((mantraId: string) => {
    const res = undoLastTap(japLedgerRef.current, mantraId, new Date());
    if (!res.undone) return false;
    japLedgerRef.current = res.nextState;
    setJapLedger(res.nextState);
    if (res.correctionEvent) {
      enqueuePendingEvents([res.correctionEvent]).catch(() => undefined);
    }
    if (activeProfileIdRef.current) {
      syncProfileEvents(activeProfileIdRef.current, res.nextState).catch(() => undefined);
    }
    return true;
  }, []);

  const resetJap = useCallback((mantraId: string) => {
    const res = resetCurrentSession(japLedgerRef.current, mantraId, new Date());
    if (res.removedJap === 0) return 0;
    japLedgerRef.current = res.nextState;
    setJapLedger(res.nextState);
    if (activeProfileIdRef.current) {
      syncProfileEvents(activeProfileIdRef.current, res.nextState).catch(() => undefined);
    }
    return res.removedJap;
  }, []);

  const recordManualEntry = useCallback(
    (params: {
      mantraId: string;
      malas: number;
      extraJap: number;
      istDate: string;
      note?: string;
    }) => {
      const res = addManualEntry(japLedgerRef.current, params, false, new Date());
      if (res.error || !res.event) {
        return { error: res.error || 'त्रुटि' };
      }
      japLedgerRef.current = res.nextState;
      setJapLedger(res.nextState);
      enqueuePendingEvents([res.event]).catch(() => undefined);
      if (activeProfileIdRef.current) {
        atomicRecordProfileEvent(activeProfileIdRef.current, res.event).catch(() => undefined);
      }
      return {};
    },
    []
  );

  const editManualEntry = useCallback(
    (
      eventId: string,
      params: { malas: number; extraJap: number; istDate: string; note?: string }
    ) => {
      const res = updateManualEntry(japLedgerRef.current, eventId, params, new Date());
      if (res.error) return { error: res.error };
      japLedgerRef.current = res.nextState;
      setJapLedger(res.nextState);
      if (activeProfileIdRef.current) {
        syncProfileEvents(activeProfileIdRef.current, res.nextState).catch(() => undefined);
      }
      return {};
    },
    []
  );

  const deleteJapEntry = useCallback((eventId: string) => {
    const next = deleteJapEvent(japLedgerRef.current, eventId);
    japLedgerRef.current = next;
    setJapLedger(next);
    setLastSyncNotice(null);
    if (activeProfileIdRef.current) {
      syncProfileEvents(activeProfileIdRef.current, next).catch(() => undefined);
    }
  }, []);

  const addCustomMantra = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      const id = `custom-${Date.now()}`;
      const newMantra: MantraConfig = {
        id,
        name: clean,
        transliteration: 'Private Custom Mantra',
        shortLabel: clean.slice(0, 14),
        themeId: 'shiva-temple',
        bgImage: '/images/temple.webp',
        accent: 'gold',
        isCustom: true,
        meaning: {
          hi: 'आपका व्यक्तिगत (निजी) नाम जप — केवल आपके डिवाइस पर सहेजा गया।',
          mr: 'तुमचा वैयक्तिक (खाजगी) नाम जप — केवळ तुमच्या फोनवर जतन.',
          en: 'Your private custom mantra saved locally on this device.',
        },
      };
      setMantras((prev) => [...prev, newMantra]);
      setSelectedMantraId(id);
    },
    [setSelectedMantraId]
  );

  const updateDevotionalProfile = useCallback((patch: Partial<DevotionalProfile>) => {
    setDevotionalProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleBookmark = useCallback((articleId: string) => {
    setBookmarkedArticles((prev) =>
      prev.includes(articleId) ? prev.filter((id) => id !== articleId) : [...prev, articleId]
    );
  }, []);

  const addProgramme = useCallback((p: Omit<ShivProgramme, 'id'>) => {
    setProgrammes((prev) => [{ ...p, id: `prog_${Date.now()}` }, ...prev]);
  }, []);

  const deleteProgramme = useCallback((id: string) => {
    setProgrammes((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Civic actions
  const activeCitizen = useMemo(
    () => citizenAccounts.find((c) => c.id === activeCitizenId) ?? null,
    [citizenAccounts, activeCitizenId]
  );

  const registerDemoCitizen = useCallback(
    (params: {
      fullName: string;
      mobile: string;
      language: Language;
      consent: boolean;
    }): CitizenAccount => {
      const cleanMobile = params.mobile.replace(/\D/g, '');
      const existing = citizenAccounts.find((c) => c.mobile === cleanMobile);
      if (existing) {
        setActiveCitizenId(existing.id);
        try {
          localStorage.setItem(CIVIC_SESSION_KEY, existing.id);
        } catch {
          // ignore
        }
        return existing;
      }
      const seq = citizenAccounts.length + 128;
      const account: CitizenAccount = {
        id: `cit_${Date.now()}`,
        citizenServiceId: formatCitizenServiceId(seq),
        fullName: params.fullName.trim(),
        mobile: cleanMobile,
        language: params.language,
        consentGiven: params.consent,
        consentTimestamp: new Date().toISOString(),
        verified: true,
        createdAt: new Date().toISOString(),
        isDemoRecord: true,
      };
      setCitizenAccounts((prev) => [account, ...prev]);
      setActiveCitizenId(account.id);
      try {
        localStorage.setItem(CIVIC_SESSION_KEY, account.id);
      } catch {
        // ignore
      }
      return account;
    },
    [citizenAccounts]
  );

  const logoutCitizen = useCallback(() => {
    setActiveCitizenId(null);
    try {
      localStorage.removeItem(CIVIC_SESSION_KEY);
    } catch {
      // ignore
    }
  }, []);

  const deleteActiveCitizen = useCallback(() => {
    if (!activeCitizenId) return;
    setCitizenAccounts((prev) => prev.filter((c) => c.id !== activeCitizenId));
    setRequests((prev) => prev.filter((r) => r.citizenId !== activeCitizenId));
    setAppointments((prev) => prev.filter((a) => a.citizenId !== activeCitizenId));
    logoutCitizen();
  }, [activeCitizenId, logoutCitizen]);

  const submitAssistanceRequest = useCallback(
    (params: {
      category: AssistanceRequest['category'];
      locality: string;
      description: string;
    }) => {
      if (!activeCitizen) return null;
      const now = new Date().toISOString();
      const req: AssistanceRequest = {
        id: `req_${Date.now()}`,
        reference: `REQ-${String(requests.length + 1001)}`,
        citizenId: activeCitizen.id,
        citizenName: activeCitizen.fullName,
        category: params.category,
        locality: params.locality.trim() || 'वार्ड 10',
        description: params.description.trim(),
        status: 'received',
        createdAt: now,
        updatedAt: now,
      };
      setRequests((prev) => [req, ...prev]);
      return req;
    },
    [activeCitizen, requests.length]
  );

  const updateRequestStatus = useCallback(
    (id: string, status: AssistanceRequest['status'], publicResponse?: string) => {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                publicResponse: publicResponse ?? r.publicResponse,
                updatedAt: new Date().toISOString(),
              }
            : r
        )
      );
    },
    []
  );

  const bookAppointment = useCallback(
    (params: { date: string; timeSlot: string; purpose: string }) => {
      if (!activeCitizen) return { error: 'कृपया पहले नागरिक पंजीकरण पूरा करें।' };
      const count = appointments.filter(
        (a) =>
          a.date === params.date &&
          a.timeSlot === params.timeSlot &&
          a.status === 'confirmed'
      ).length;
      if (count >= 4) {
        return { error: 'यह समय स्लॉट भर चुका है। कृपया दूसरा समय चुनें।' };
      }
      const appt: AppointmentSlot = {
        id: `apt_${Date.now()}`,
        citizenId: activeCitizen.id,
        citizenName: activeCitizen.fullName,
        date: params.date,
        timeSlot: params.timeSlot,
        purpose: params.purpose.trim(),
        token: `W10-${String(appointments.length + 41)}`,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      };
      setAppointments((prev) => [appt, ...prev]);
      return { appointment: appt };
    },
    [activeCitizen, appointments]
  );

  const cancelAppointment = useCallback((id: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a))
    );
  }, []);

  const addNotice = useCallback((title: string, body: string) => {
    setNotices((prev) => [
      {
        id: `notice_${Date.now()}`,
        title: title.trim(),
        body: body.trim(),
        publishedAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  }, []);

  const deleteNotice = useCallback((id: string) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Re-export helper hint cleanly (no unused warnings)
  void getMantraBreakdown;

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        isOnline,
        updateAvailable,
        dismissUpdate: () => setUpdateAvailable(null),
        mantras,
        selectedMantraId,
        setSelectedMantraId,
        addCustomMantra,
        japLedger,
        japStats,
        hapticPrefs,
        updateHapticPrefs,
        dailySankalpMalas,
        setDailySankalpMalas,
        lastSyncNotice,
        clearSyncNotice: () => setLastSyncNotice(null),
        tapJap,
        undoJap,
        resetJap,
        recordManualEntry,
        editManualEntry,
        deleteJapEntry,
        devotionalProfile,
        updateDevotionalProfile,
        bookmarkedArticles,
        toggleBookmark,
        programmes,
        addProgramme,
        deleteProgramme,
        cloudConnected: syncAdapter.isCloudConnected,
        activeJapProfile,
        japProfiles,
        needsFirstTimeSheet,
        createOrUpdateJapProfile,
        switchJapProfile,
        devotionalPortraitActive,
        devotionalPortraitExpiresAt,
        enterDevotionalVisit,
        finishDevotionalPortrait,
        leaveDevotionalVisit,
        citizenAccounts,
        activeCitizen,
        registerDemoCitizen,
        logoutCitizen,
        deleteActiveCitizen,
        requests,
        submitAssistanceRequest,
        updateRequestStatus,
        appointments,
        bookAppointment,
        cancelAppointment,
        notices,
        addNotice,
        deleteNotice,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
