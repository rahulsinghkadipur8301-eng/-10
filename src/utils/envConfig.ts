/**
 * Production fail-closed runtime configuration helpers.
 * - Never ships silent hardcoded demo OTP or open admin access in production builds.
 * - Demo mode is enabled ONLY in Vite dev mode or when explicitly opted in via VITE_ENABLE_DEMO_MODE=true.
 */

export function isDemoModeEnabled(): boolean {
  if (typeof import.meta === 'undefined') return false;
  const env = import.meta.env as Record<string, string | boolean | undefined>;
  if (env.DEV === true) return true;
  if (env.VITE_ENABLE_DEMO_MODE === 'true') return true;
  return false;
}

export function isFirebaseConfigured(): boolean {
  if (typeof import.meta === 'undefined') return false;
  const env = import.meta.env as Record<string, string | undefined>;
  return Boolean(
    env.VITE_FIREBASE_API_KEY &&
      env.VITE_FIREBASE_PROJECT_ID &&
      env.VITE_FIREBASE_APP_ID
  );
}

export function isPhoneOtpConfigured(): boolean {
  return isFirebaseConfigured();
}

export function getAdminAuthStatus(): 'cloud-configured' | 'demo-preview' | 'locked-unconfigured' {
  if (isFirebaseConfigured()) return 'cloud-configured';
  if (isDemoModeEnabled()) return 'demo-preview';
  return 'locked-unconfigured';
}
