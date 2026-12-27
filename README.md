# Dimple Singh – Ward 10 (PWA)

Official personal website and installable Progressive Web App for **Dimple Singh, BJP Nagarsevika, Ward 10**, preserving the design hierarchy of the supplied desktop & mobile references.

## Branding & PWA Icon Assets

- **Official BJP Logo** (original SVG retained at `/branding/BJP_Original_Logo.svg`):
  - `/branding/logo-1024.png` (1024×1024, transparent RGBA)
  - `/branding/logo-512.png` (512×512, transparent RGBA)
  - `/branding/logo-192.png` (192×192, transparent RGBA)
  - `/branding/favicon-32.png` & `/favicon-32.png` (32×32)
  - `/branding/favicon-16.png` & `/favicon-16.png` (16×16)
  - `/branding/favicon.ico` & `/favicon.ico` (multi-size 16/32/48 ICO)
- **Personal PWA App Icons** (generated directly from the original enhanced Namaste portrait `04_Dimple_Singh_Portrait_4K.jpg` on warm ivory & saffron backdrop — no AI face replacement):
  - `/icons/icon-{72,96,128,144,152,192,384,512,1024}.png`
  - `/icons/apple-touch-icon.png` & `/apple-touch-icon.png` (180×180 for iOS Safari)
  - `/icons/icon-maskable-192.png` & `/icons/icon-maskable-512.png` (safe-zone padded for Android adaptive icons)

## Manifest & Service Worker

- Manifest: `/manifest.webmanifest` (`name`: `Dimple Singh – Ward 10`, `short_name`: `Dimple Singh`, `display`: `standalone`, `orientation`: `portrait-primary`).
- Service Worker: `/sw.js` (`APP_VERSION` versioned caches, offline shell & public knowledge assets, update prompt via `SKIP_WAITING`, strict exclusion of `/admin` and `/api/(civic|admin|auth|citizens|appointments|assistance)` from caching).
- Offline Naam Jap: 108-bead Rudraksha counter and manual mala records work offline and queue for idempotent deduplicated sync when connectivity returns.

## Production Cutover Checklist

This workspace runs without external Firebase/SMS credentials configured. Before live resident onboarding:

1. Configure Firebase Phone Authentication / Firestore / Storage (see `.env.example`) for real SMS OTP and multi-user persistence.
2. Enable MFA and backend-enforced role separation between **Jan Samvad** (civic) and **Shiv Charcha** (devotional) admin accounts.
3. Replace synthetic demo OTP (`123456`) and placeholder programme schedules with verified production records.
4. Verify HTTPS hosting headers so Android `beforeinstallprompt` and iOS Safari **Add to Home Screen** install cleanly on physical devices.
