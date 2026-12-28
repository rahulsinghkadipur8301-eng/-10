import React, { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { CivicHeader } from './components/CivicHeader';
import { CivicBottomNav, DevotionalBottomNav } from './components/BottomNav';
import { GlobalPhotoWall } from './components/GlobalPhotoWall';
import { LaunchScreen } from './components/LaunchScreen';
import { StatusBars } from './components/StatusBars';
import { PWAInstallStatusWatcher } from './components/PWAInstallBanner';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

const loadJanSamvadPage = () =>
  import('./pages/JanSamvadPage').then((m) => ({ default: m.JanSamvadPage }));
const loadGalleryPage = () =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }));
const loadShivJapHomePage = () =>
  import('./pages/ShivCharchaHomePage').then((m) => ({ default: m.ShivCharchaHomePage }));
const loadNaamJapPage = () =>
  import('./pages/NaamJapPage').then((m) => ({ default: m.NaamJapPage }));
const loadMyJapPage = () =>
  import('./pages/MyJapPage').then((m) => ({ default: m.MyJapPage }));
const loadTop10Page = () =>
  import('./pages/Top10Page').then((m) => ({ default: m.Top10Page }));
const loadShivKnowledgePage = () =>
  import('./pages/ShivKnowledgePage').then((m) => ({ default: m.ShivKnowledgePage }));
const loadAdminPage = () =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }));

// Warm the exact active lazy route chunk immediately on direct deep-link/QR load
if (typeof window !== 'undefined') {
  const p = window.location.pathname;
  if (p.startsWith('/shiv-jap/jap') || p.startsWith('/shiv-charcha/jap')) {
    void loadNaamJapPage();
  } else if (p === '/shiv-jap' || p === '/shiv-charcha') {
    void loadShivJapHomePage();
  } else if (p.startsWith('/shiv-jap/my-jap')) {
    void loadMyJapPage();
  } else if (p.startsWith('/shiv-jap/knowledge')) {
    void loadShivKnowledgePage();
  } else if (p.startsWith('/shiv-jap/top-10')) {
    void loadTop10Page();
  } else if (p.startsWith('/jan-samvad')) {
    void loadJanSamvadPage();
  } else if (p.startsWith('/gallery')) {
    void loadGalleryPage();
  } else if (p.startsWith('/admin')) {
    void loadAdminPage();
  }
}

const JanSamvadPage = React.lazy(loadJanSamvadPage);
const GalleryPage = React.lazy(loadGalleryPage);
const ShivJapHomePage = React.lazy(loadShivJapHomePage);
const NaamJapPage = React.lazy(loadNaamJapPage);
const MyJapPage = React.lazy(loadMyJapPage);
const Top10Page = React.lazy(loadTop10Page);
const ShivKnowledgePage = React.lazy(loadShivKnowledgePage);
const AdminPage = React.lazy(loadAdminPage);

const WALL_PAUSED_KEY = 'ds_wall_paused_v1';

const RouteFallback: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div
    className={`relative z-10 flex min-h-[60vh] items-center justify-center p-6 ${
      dark ? 'bg-[#110F0C] text-[#F8E2B1]' : 'bg-transparent text-[#FFF7DD]'
    }`}
  >
    <div className="w-full max-w-sm space-y-3">
      <div className={`h-6 w-2/3 rounded-lg ${dark ? 'skeleton-shimmer-dark' : 'skeleton-shimmer'}`} />
      <div className={`h-24 w-full rounded-2xl ${dark ? 'skeleton-shimmer-dark' : 'skeleton-shimmer'}`} />
    </div>
  </div>
);

function AppShell() {
  const location = useLocation();
  const { enterDevotionalVisit, leaveDevotionalVisit } = useApp();

  const isDevotional =
    location.pathname.startsWith('/shiv-jap') || location.pathname.startsWith('/shiv-charcha');
  const isAdmin = location.pathname.startsWith('/admin');
  const showGlobalWall = !isDevotional && !isAdmin;

  const [headerHeight, setHeaderHeight] = useState<number>(72);
  const [wallPaused, setWallPaused] = useState<boolean>(() => {
    try {
      return localStorage.getItem(WALL_PAUSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  const toggleWall = () => {
    setWallPaused((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(WALL_PAUSED_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Show short launch screen once per session unless ?autostart=1
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      const qs = new URLSearchParams(window.location.search);
      if (qs.get('autostart') === '1') return false;
      if (sessionStorage.getItem('ds_splash_seen') === '1') return false;
      return true;
    } catch {
      return false;
    }
  });

  // Trigger 10-second portrait ONCE per devotional visit entering from outside
  useEffect(() => {
    if (isDevotional) {
      enterDevotionalVisit();
    } else {
      leaveDevotionalVisit();
    }
  }, [isDevotional, enterDevotionalVisit, leaveDevotionalVisit]);

  // Update theme-color & document backdrop per domain
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDevotional ? '#110F0C' : '#FBF8F0');
    }
    document.body.style.backgroundColor = isDevotional ? '#110F0C' : '#071E35';
  }, [isDevotional]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const finishSplash = () => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('ds_splash_seen', '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative flex min-h-screen-dvh flex-col">
      {/* Persistent global 4-row photo wall mounted once outside Routes */}
      <GlobalPhotoWall visible={showGlobalWall} paused={wallPaused} headerHeight={headerHeight} />

      {showSplash && <LaunchScreen onDone={finishSplash} />}
      <PWAInstallStatusWatcher />

      {!isDevotional && !isAdmin && (
        <CivicHeader
          onHeightChange={setHeaderHeight}
          wallPaused={wallPaused}
          onToggleWall={toggleWall}
        />
      )}

      <div className={`relative z-10 flex-1 ${!isDevotional && !isAdmin ? 'max-md:pb-[calc(4.6rem+env(safe-area-inset-bottom,0px))]' : ''}`}>
        <Suspense fallback={<RouteFallback dark={isDevotional} />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/jan-samvad" element={<JanSamvadPage />} />
            <Route path="/gallery" element={<GalleryPage />} />

            {/* Canonical Shiv Jap routes */}
            <Route path="/shiv-jap" element={<ShivJapHomePage />} />
            <Route path="/shiv-jap/jap" element={<NaamJapPage />} />
            <Route path="/shiv-jap/my-jap" element={<MyJapPage />} />
            <Route path="/shiv-jap/top-10" element={<Top10Page />} />
            <Route path="/shiv-jap/knowledge" element={<ShivKnowledgePage />} />

            {/* Legacy redirects (NO Jal Abhishek / Puja route!) */}
            <Route path="/shiv-charcha" element={<Navigate to="/shiv-jap" replace />} />
            <Route path="/shiv-charcha/jap" element={<Navigate to="/shiv-jap/jap" replace />} />
            <Route path="/shiv-charcha/puja" element={<Navigate to="/shiv-jap" replace />} />
            <Route path="/shiv-charcha/my-jap" element={<Navigate to="/shiv-jap/my-jap" replace />} />
            <Route path="/shiv-charcha/top-10" element={<Navigate to="/shiv-jap/top-10" replace />} />
            <Route path="/shiv-charcha/knowledge" element={<Navigate to="/shiv-jap/knowledge" replace />} />
            <Route path="/shiv-charcha/*" element={<Navigate to="/shiv-jap" replace />} />

            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </div>

      {!isAdmin && (isDevotional ? <DevotionalBottomNav /> : <CivicBottomNav />)}

      <StatusBars />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  );
}
