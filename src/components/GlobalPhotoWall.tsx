import React, { useEffect, useRef, useState } from 'react';
import { WALL_ROWS } from '../data/faceFocalPoints';

interface GlobalPhotoWallProps {
  visible: boolean;
  paused: boolean;
  headerHeight?: number;
}

/**
 * Persistent 4-row alternating edge-to-edge photo wall mounted once outside `<Routes>`.
 * - Lazily mounts only once a public route becomes visible, so direct QR visits to
 *   /shiv-jap/jap download ZERO photo-wall images.
 * - Uses direct DOM CSS-variable updates during scroll (zero React re-renders of 46 tiles).
 * - Never unmounts or resets animation state when navigating between public and devotional routes.
 */
export const GlobalPhotoWall: React.FC<GlobalPhotoWallProps> = React.memo(
  ({ visible, paused, headerHeight }) => {
    const wallRef = useRef<HTMLDivElement | null>(null);
    const scrollDimRef = useRef<HTMLDivElement | null>(null);
    const [hasBeenVisible, setHasBeenVisible] = useState(visible);
    const [ready, setReady] = useState(false);
    const [tabHidden, setTabHidden] = useState(false);

    useEffect(() => {
      if (visible && !hasBeenVisible) {
        setHasBeenVisible(true);
      }
    }, [visible, hasBeenVisible]);

    // Keep CSS --wall-top aligned with live sticky header height
    useEffect(() => {
      if (headerHeight && headerHeight > 0) {
        document.documentElement.style.setProperty('--wall-top', `${Math.round(headerHeight)}px`);
      }
    }, [headerHeight]);

    // Pause seamlessly when tab is hidden
    useEffect(() => {
      const onVis = () => setTabHidden(document.visibilityState === 'hidden');
      onVis();
      document.addEventListener('visibilitychange', onVis);
      return () => document.removeEventListener('visibilitychange', onVis);
    }, []);

    // Scroll-linked subtle fade via direct DOM style writes (zero React re-renders per frame)
    useEffect(() => {
      const wall = wallRef.current;
      const scrollDim = scrollDimRef.current;
      if (!wall || !hasBeenVisible) return;

      if (!visible) {
        return;
      }

      let raf = 0;
      const updateScroll = () => {
        raf = 0;
        const y = window.scrollY || 0;
        const threshold = Math.max(280, window.innerHeight * 0.55);
        const t = Math.max(0, Math.min(1, (y - 60) / threshold));
        const isMobile = window.innerWidth <= 900;
        const baseVeil = isMobile ? 0.8 : 0.83;
        const effectiveVeil = Math.min(0.95, baseVeil + t * 0.11);
        const effectiveTrackOpacity = Math.max(0.56, 0.94 - t * 0.32);

        wall.style.setProperty('--wall-veil-opacity', effectiveVeil.toFixed(3));
        wall.style.setProperty('--wall-track-opacity', effectiveTrackOpacity.toFixed(3));
        if (scrollDim) {
          scrollDim.style.opacity = (t * 0.85).toFixed(3);
        }
      };

      const onScroll = () => {
        if (!raf) raf = window.requestAnimationFrame(updateScroll);
      };

      updateScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
        if (raf) window.cancelAnimationFrame(raf);
      };
    }, [visible, hasBeenVisible]);

    // Apply exact focal crop positioning after initial decode and on resize
    useEffect(() => {
      if (!hasBeenVisible) return;
      const wall = wallRef.current;
      if (!wall) return;

      let cropRaf = 0;
      const applyCrops = () => {
        cropRaf = 0;
        if (!wallRef.current || wallRef.current.dataset.visible !== 'true') return;
        const imgs = wall.querySelectorAll<HTMLImageElement>('img.wall-tile');
        imgs.forEach((img) => {
          const rect = img.getBoundingClientRect();
          const w = rect.width;
          const h = rect.height;
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          if (!w || !h || !iw || !ih) return;

          const fx = Number(img.dataset.focusX ?? 0.5);
          const fy = Number(img.dataset.focusY ?? 0.43);
          const scale = Math.max(w / iw, h / ih);
          const sw = iw * scale;
          const sh = ih * scale;

          const pct = (subject: number, size: number, viewport: number, target: number) =>
            100 *
            Math.max(0, Math.min(1, (subject * size - target * viewport) / Math.max(1, size - viewport)));

          const px = sw > w + 1 ? pct(fx, sw, w, 0.5) : 50;
          const py = sh > h + 1 ? pct(fy, sh, h, 0.43) : 50;
          img.style.objectPosition = `${px.toFixed(2)}% ${py.toFixed(2)}%`;
        });
      };

      const scheduleCrops = () => {
        if (!cropRaf) cropRaf = window.requestAnimationFrame(applyCrops);
      };

      // Prioritize decoding only first visible batch; start motion within 1.2s max even on slow 3G
      const firstBatch = Array.from(
        wall.querySelectorAll<HTMLImageElement>('.wall-sequence-primary img.wall-tile')
      ).slice(0, 12);

      let cancelled = false;
      const decodeAll = Promise.all(
        firstBatch.map((img) =>
          typeof img.decode === 'function' ? img.decode().catch(() => undefined) : Promise.resolve()
        )
      );
      const maxWait = new Promise<void>((resolve) => {
        window.setTimeout(resolve, 1200);
      });

      Promise.race([decodeAll, maxWait]).then(() => {
        if (cancelled) return;
        applyCrops();
        setReady(true);
      });

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver === 'function') {
        ro = new ResizeObserver(scheduleCrops);
        ro.observe(wall);
      } else {
        window.addEventListener('resize', scheduleCrops, { passive: true });
      }

      return () => {
        cancelled = true;
        if (cropRaf) window.cancelAnimationFrame(cropRaf);
        if (ro) ro.disconnect();
        else window.removeEventListener('resize', scheduleCrops);
      };
    }, [hasBeenVisible]);

    if (!hasBeenVisible) {
      return null;
    }

    return (
      <div
        id="globalPhotoWall"
        ref={wallRef}
        className="global-photo-wall"
        aria-hidden="true"
        data-visible={visible ? 'true' : 'false'}
        data-ready={ready ? 'true' : 'false'}
        data-paused={paused || tabHidden || !visible ? 'true' : 'false'}
      >
        {WALL_ROWS.map((row, rowIndex) => (
          <div key={`row-${rowIndex + 1}`} className={`wall-row wall-row-${rowIndex + 1}`}>
            <div className="wall-track">
              <div className="wall-sequence wall-sequence-primary">
                {row.map((tile, idx) => (
                  <img
                    key={`p-${rowIndex}-${idx}`}
                    src={tile.src}
                    alt=""
                    decoding="async"
                    fetchPriority="low"
                    draggable={false}
                    data-asset={tile.asset}
                    data-focus-x={tile.focusX}
                    data-focus-y={tile.focusY}
                    className={`wall-tile ${tile.widthClass}`}
                    style={{
                      objectPosition: `${(tile.focusX * 100).toFixed(1)}% ${(tile.focusY * 100).toFixed(1)}%`,
                    }}
                  />
                ))}
              </div>
              <div className="wall-sequence" aria-hidden="true">
                {row.map((tile, idx) => (
                  <img
                    key={`d-${rowIndex}-${idx}`}
                    src={tile.src}
                    alt=""
                    decoding="async"
                    fetchPriority="low"
                    draggable={false}
                    data-asset={tile.asset}
                    data-focus-x={tile.focusX}
                    data-focus-y={tile.focusY}
                    className={`wall-tile ${tile.widthClass}`}
                    style={{
                      objectPosition: `${(tile.focusX * 100).toFixed(1)}% ${(tile.focusY * 100).toFixed(1)}%`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
        <div className="wall-veil" />
        <div ref={scrollDimRef} className="wall-scroll-dim" style={{ opacity: 0 }} />
      </div>
    );
  }
);

GlobalPhotoWall.displayName = 'GlobalPhotoWall';
