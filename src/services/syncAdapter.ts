import type { JapEvent } from '../utils/japLogic';
import { isFirebaseConfigured } from '../utils/envConfig';

export interface SyncBatchResult {
  syncedEventIds: string[];
  mode: 'local-only' | 'cloud';
}

export interface DevotionalSyncAdapter {
  readonly isCloudConnected: boolean;
  syncEvents(events: JapEvent[]): Promise<SyncBatchResult>;
}

/**
 * Local-only safe adapter used until Firebase Auth + Firestore + Cloud Functions
 * are provisioned for this project. Never fakes cloud sync success.
 */
class LocalOnlySyncAdapter implements DevotionalSyncAdapter {
  readonly isCloudConnected = false;

  async syncEvents(_events: JapEvent[]): Promise<SyncBatchResult> {
    return {
      syncedEventIds: [],
      mode: 'local-only',
    };
  }
}

export function getDevotionalSyncAdapter(): DevotionalSyncAdapter {
  // Cloud adapter activates once Firebase project setup is approved and env keys are present.
  if (isFirebaseConfigured()) {
    return new LocalOnlySyncAdapter();
  }
  return new LocalOnlySyncAdapter();
}
