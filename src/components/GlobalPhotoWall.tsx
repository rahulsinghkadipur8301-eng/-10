import React, { useEffect, useRef, useState } from 'react';
import { WALL_ROWS } from '../data/faceFocalPoints';

interface GlobalPhotoWallProps {
  visible: boolean;
  paused: boolean;
  headerHeight?: number;
}

/**
 * Persistent 4-row alternating edge-to-edge photo wall mounted once outside `<Routes>`.
 * - Uses all 23 unique supplied photographs with exact normalized face focal math.
 * - Softly fades deeper as the user scrolls past the homepage hero so lower sections remain calm & crisp.
 * - Never unmounts or resets animation state when navigating between public and devotional routes.
 */
export const GlobalPhotoWall: React.FC<GlobalPhotoWallProps> = ({
  visible,
  paused,
  headerHeight,
}) => {
  const wallRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [scrollFade, setScrollFade] = useState(0); // 0 on hero top -> 1 after scrolling past hero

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

  // Scroll-linked subtle fade after the homepage hero (keeps photo wall alive across entire scroll)
  useEffect(() => {
    if (!visible) {
      setScrollFade(0);
      return;
    }
    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const y = window.scrollY || 0;
      const threshold = Math.max(280, window.innerHeight * 0.55);
      const t = Math.max(0, Math.min(1, (y - 60) / threshold));
      setScrollFade(t);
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
  }, [visible]);

  // Apply exact focal crop positioning after decode and on resize
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;

    const applyCrops = () => {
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
          100 * Math.max(0, Math.min(1, (subject * size - target * viewport) / Math.max(1, size - viewport)));

        const px = sw > w + 1 ? pct(fx, sw, w, 0.5) : 50;
        const py = sh > h + 1 ? pct(fy, sh, h, 0.43) : 50;
        img.style.objectPosition = `${px.toFixed(2)}% ${py.toFixed(2)}%`;
      });
    };

    const firstSeqImgs = Array.from(
      wall.querySelectorAll<HTMLImageElement>('.wall-sequence-primary img.wall-tile')
    );
    let cancelled = false;
    Promise.all(
      firstSeqImgs.map((img) =>
        typeof img.decode === 'function' ? img.decode().catch(() => undefined) : Promise.resolve()
      )
    ).then(() => {
      if (cancelled) return;
      applyCrops();
      setReady(true);
    });

    const onResize = () => applyCrops();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      ro = new ResizeObserver(applyCrops);
      ro.observe(wall);
    } else {
      window.addEventListener('resize', onResize);
    }

    return () => {
      cancelled = true;
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', onResize);
    };
  }, []);

  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 900;
  const baseVeil = isMobile ? 0.8 : 0.83;
  const effectiveVeil = Math.min(0.95, baseVeil + scrollFade * 0.11);
  const effectiveTrackOpacity = Math.max(0.56, 0.94 - scrollFade * 0.32);

  return (
    <div
      id="globalPhotoWall"
      ref={wallRef}
      className="global-photo-wall"
      aria-hidden="true"
      data-visible={visible ? 'true' : 'false'}
      data-ready={ready ? 'true' : 'false'}
      data-paused={paused || tabHidden ? 'true' : 'false'}
      style={
        {
          '--wall-veil-opacity': effectiveVeil.toFixed(3),
          '--wall-track-opacity': effectiveTrackOpacity.toFixed(3),
        } as React.CSSProperties
      }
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
      <div
        className="wall-scroll-dim"
        style={{ opacity: Number((scrollFade * 0.85).toFixed(3)) }}
      />
    </div>
  );
};
