import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';

interface FirstTimeJapSheetProps {
  open: boolean;
  onClose: () => void;
}

export const FirstTimeJapSheet: React.FC<FirstTimeJapSheetProps> = ({ open, onClose }) => {
  const { language, createOrUpdateJapProfile } = useApp();
  const copy = UI_COPY[language];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleStartWithDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createOrUpdateJapProfile({
        displayName: name.trim(),
        backupPhoneHint: phone.replace(/\D/g, '').slice(-10),
        isGuest: !name.trim() && !phone.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleGuest = async () => {
    setSaving(true);
    try {
      await createOrUpdateJapProfile({
        displayName: '',
        isGuest: true,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-jap-sheet-title"
    >
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-3xl border border-[#E3BC72]/35 bg-[#1B1510] px-5 pt-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] text-[#FFF7DD] shadow-2xl animate-ds-sheet sm:rounded-3xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E3BC72]/15 text-[#F8E2B1]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="first-jap-sheet-title" className="text-lg font-bold text-[#F8E2B1]">
                {copy.firstTimeSheetTitle}
              </h2>
              <p className="mt-0.5 text-xs text-[#CBB89C]">{copy.firstTimeSheetSub}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleGuest}
            aria-label={copy.back}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E3BC72]/25 text-[#CBB89C] hover:text-[#FFF7DD]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleStartWithDetails} className="space-y-3.5">
          <div>
            <label htmlFor="jap-first-name" className="mb-1 block text-xs font-semibold text-[#E8D5B3]">
              {copy.firstTimeNameLabel}
            </label>
            <input
              id="jap-first-name"
              type="text"
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'en' ? 'e.g. Rajesh' : 'उदाहरण: राजेश'}
              className="min-h-[48px] w-full rounded-xl border border-[#6E563B] bg-[#261D15] px-3.5 text-sm text-[#FFF7DD] placeholder:text-[#96836B]"
            />
          </div>

          <div>
            <label htmlFor="jap-phone-hint" className="mb-1 block text-xs font-semibold text-[#E8D5B3]">
              {copy.firstTimePhoneLabel}
            </label>
            <div className="flex overflow-hidden rounded-xl border border-[#6E563B] bg-[#261D15]">
              <span className="flex items-center border-r border-[#6E563B] px-3 text-sm font-bold text-[#E3BC72]">
                +91
              </span>
              <input
                id="jap-phone-hint"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="98XXXXXXXX"
                className="min-h-[48px] flex-1 bg-transparent px-3 text-sm text-[#FFF7DD] placeholder:text-[#96836B] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-[#634B30] bg-[#261C12] p-3 text-[11px] leading-relaxed text-[#D7C4A3]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E3BC72]" />
            <span>{copy.firstTimeOfflineNote}</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[50px] w-full rounded-full bg-gradient-to-r from-[#F6DF9C] to-[#D6AA55] text-base font-bold text-[#241605] shadow-md transition hover:brightness-105 disabled:opacity-60"
            >
              {copy.firstTimeStart}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleGuest}
              className="min-h-[46px] w-full rounded-full border border-[#8A7045] bg-transparent text-sm font-semibold text-[#F8E2B1] transition hover:bg-[#2E2318]"
            >
              {copy.firstTimeGuest}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
