import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { GALLERY_PHOTOS, type GalleryPhoto } from '../data/content';

export const GalleryPage: React.FC = () => {
  const { language } = useApp();
  const copy = UI_COPY[language];
  const [filter, setFilter] = useState<'all' | 'personal' | 'devotional'>('all');
  const [selected, setSelected] = useState<GalleryPhoto | null>(null);

  const items = GALLERY_PHOTOS.filter((p) => (filter === 'all' ? true : p.domain === filter));

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 animate-ds-fade">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold text-[#590C16]">{copy.galleryTitle}</h1>
          <p className="mt-1 text-sm text-[#6B4A3A]">{copy.gallerySub}</p>
        </div>
        <div className="inline-flex rounded-full border border-[#780A1B]/15 bg-[#F9ECD5] p-1">
          {([
            ['all', copy.galleryFilterAll],
            ['personal', copy.galleryFilterPersonal],
            ['devotional', copy.galleryFilterDevotional],
          ] as Array<[typeof filter, string]>).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`min-h-[36px] rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                filter === id ? 'bg-[#780A1B] text-[#FFF7E6]' : 'text-[#590C16]'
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
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelected(photo)}
              className="group overflow-hidden rounded-2xl border border-[#780A1B]/15 bg-[#FFFDF8] text-left shadow-sm transition hover:shadow-md"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F9ECD5]">
                <img
                  src={photo.src}
                  alt={loc?.alt || photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                {photo.isIllustrative && (
                  <span className="absolute right-2 bottom-2 rounded-full bg-[#17120F]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#F4D898]">
                    {copy.illustrativeTag}
                  </span>
                )}
              </div>
              <div className="p-4">
                <h2 className="text-sm font-bold text-[#590C16]">{loc?.title || photo.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#6B4A3A]">
                  {loc?.caption || photo.caption}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-[#FFFDF8] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label={copy.back}
              className="absolute top-3 right-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#17120F]/85 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={selected.src}
              alt={copy.galleryItems[selected.id]?.alt || selected.title}
              className="max-h-[70vh] w-full bg-[#17120F] object-contain"
            />
            <div className="p-4 sm:p-5">
              <h3 className="text-base font-bold text-[#590C16]">
                {copy.galleryItems[selected.id]?.title || selected.title}
              </h3>
              <p className="mt-1 text-sm text-[#5B3E31]">
                {copy.galleryItems[selected.id]?.caption || selected.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
