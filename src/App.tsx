import React, { Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { CivicHeader } from './components/CivicHeader';
import { CivicBottomNav, DevotionalBottomNav } from './components/BottomNav';
import { LaunchScreen } from './components/LaunchScreen';
import { StatusBars } from './components/StatusBars';
import { PWAInstallStatusWatcher } from './components/PWAInstallBanner';
import { HomePage } from './pages/HomePage';

// Lazy-load non-home routes so heavy WebGL/Three.js chunks NEVER load on `/` civic homepage
const JanSamvadPage = React.lazy(() =>
  import('./pages/JanSamvadPage').then((m) => ({ default: m.JanSamvadPage }))
);
const GalleryPage = React.lazy(() =>
  import('./pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const ShivCharchaHomePage = React.lazy(() =>
  import('./pages/ShivCharchaHomePage').then((m) => ({ default: m.ShivCharchaHomePage }))
);
const NaamJapPage = React.lazy(() =>
  import('./pages/NaamJapPage').then((m) => ({ default: m.NaamJapPage }))
);
const PujaPage = React.lazy(() =>
  import('./pages/PujaPage').then((m) => ({ default: m.PujaPage }))
);
const MyJapPage = React.lazy(() =>
  import('./pages/MyJapPage').then((m) => ({ default: m.MyJapPage }))
);
const Top10Page = React.lazy(() =>
  import('./pages/Top10Page').then((m) => ({ default: m.Top10Page }))
);
const ShivKnowledgePage = React.lazy(() =>
  import('./pages/ShivKnowledgePage').then((m) => ({ default: m.ShivKnowledgePage }))
);
const AdminPage = React.lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

const RouteFallback: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div
    className={`flex min-h-[60vh] items-center justify-center p-6 ${
      dark ? 'bg-[#17120F] text-[#F4D898]' : 'bg-[#FFF7E6] text-[#590C16]'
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
  const isDevotional = location.pathname.startsWith('/shiv-charcha');
  const isAdmin = location.pathname.startsWith('/admin');

  // Show short refined splash screen once per session unless ?autostart=1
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

  // Dynamically update theme-color & background per civic vs devotional mode
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDevotional ? '#17120F' : '#780A1B');
    }
    document.body.style.backgroundColor = isDevotional ? '#17120F' : '#FFF7E6';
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
    <div className="flex min-h-screen-dvh flex-col">
      {showSplash && <LaunchScreen onDone={finishSplash} />}
      <PWAInstallStatusWatcher />

      {!isDevotional && !isAdmin && <CivicHeader />}

      <div className={`flex-1 ${!isDevotional && !isAdmin ? 'pb-safe-nav md:pb-0' : ''}`}>
        <Suspense fallback={<RouteFallback dark={isDevotional} />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/jan-samvad" element={<JanSamvadPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/shiv-charcha" element={<ShivCharchaHomePage />} />
            <Route path="/shiv-charcha/jap" element={<NaamJapPage />} />
            <Route path="/shiv-charcha/puja" element={<PujaPage />} />
            <Route path="/shiv-charcha/my-jap" element={<MyJapPage />} />
            <Route path="/shiv-charcha/top-10" element={<Top10Page />} />
            <Route path="/shiv-charcha/knowledge" element={<ShivKnowledgePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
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
