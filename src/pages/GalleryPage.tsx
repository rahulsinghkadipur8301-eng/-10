import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { GALLERY_PHOTOS, type GalleryPhoto } from '../data/content';
import { SiteFooter } from '../components/SiteFooter';

const ASSET_OVERRIDES: Record<string, string> = {
  'g-group': '/assets/group.webp',
  'g-raksha': '/assets/rakhi.webp',
  'g-welcome': '/assets/welcome.webp',
  'g-temple': '/assets/temple.webp',
  'g-radha': '/assets/radha.webp',
  'g-ram': '/assets/ram.webp',
};

export const GalleryPage: React.FC = () => {
  const { language } = useApp();
  const copy = UI_COPY[language];
  const [filter, setFilter] = useState<'all' | 'personal' | 'devotional'>('all');
  const [selected, setSelected] = useState<GalleryPhoto | null>(null);

  const items = GALLERY_PHOTOS.filter((p) => (filter === 'all' ? true : p.domain === filter));

  return (
    <main className="relative z-10 min-h-[100dvh] bg-transparent">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 animate-ds-fade">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display-eczar ds-hero-shadow text-3xl font-bold text-[#FFF7DD] sm:text-4xl">
              {copy.galleryTitle}
            </h1>
            <p className="mt-1 text-sm text-[#FFF7DD]/85">{copy.gallerySub}</p>
          </div>
          <div className="inline-flex rounded-full border border-[#FFF7DD]/25 bg-[#071E35]/80 p-1 backdrop-blur-xs">
            {([
              ['all', copy.galleryFilterAll],
              ['personal', copy.galleryFilterPersonal],
              ['devotional', copy.galleryFilterDevotional],
            ] as Array<[typeof filter, string]>).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`min-h-[38px] rounded-full px-4 text-xs font-bold transition sm:text-sm ${
                  filter === id ? 'bg-[#EFA04A] text-[#071E35]' : 'text-[#FFF7DD]/90 hover:text-[#FFF7DD]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((photo) => {
            const loc = copy.galleryItems[photo.id];
            const src = ASSET_OVERRIDES[photo.id] ?? photo.src;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setSelected({ ...photo, src })}
                className="group overflow-hidden rounded-[20px] border border-[#071E35]/12 bg-[#FBF8F0]/96 text-left shadow-[0_12px_30px_rgba(4,16,30,0.34)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgba(4,16,30,0.44)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#071E35]/10">
                  <img
                    src={src}
                    alt={loc?.alt || photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105"
                  />
                  {photo.isIllustrative && (
                    <span className="absolute right-2.5 bottom-2.5 rounded-full bg-[#14100C]/90 px-2.5 py-0.5 text-[10px] font-bold text-[#F8E2B1]">
                      {copy.illustrativeTag}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h2 className="text-base font-bold text-[#071E35]">{loc?.title || photo.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A5047]">
                    {loc?.caption || photo.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-[#FBF8F0] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label={copy.back}
              className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#071E35]/90 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={selected.src}
              alt={copy.galleryItems[selected.id]?.alt || selected.title}
              className="max-h-[70vh] w-full bg-[#071E35] object-contain"
            />
            <div className="p-4 sm:p-5">
              <h3 className="text-base font-bold text-[#071E35]">
                {copy.galleryItems[selected.id]?.title || selected.title}
              </h3>
              <p className="mt-1 text-sm text-[#4E463F]">
                {copy.galleryItems[selected.id]?.caption || selected.caption}
              </p>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </main>
  );
};
