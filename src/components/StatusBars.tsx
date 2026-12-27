import React from 'react';
import { WifiOff, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';

export const StatusBars: React.FC = () => {
  const { isOnline, lastSyncNotice, language } = useApp();
  const copy = UI_COPY[language];

  if (isOnline && !lastSyncNotice) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 flex flex-col gap-2 pointer-events-none">
      {!isOnline && (
        <div
          role="status"
          className="pointer-events-auto flex items-center gap-2 rounded-xl bg-[#590C16] text-[#FFF7E6] border border-[#F28C18]/60 px-3.5 py-2.5 text-xs font-medium shadow-lg"
        >
          <WifiOff className="w-4 h-4 text-[#F28C18] shrink-0" />
          <span>{copy.offlineBadge}</span>
        </div>
      )}
      {lastSyncNotice && (
        <div
          role="status"
          className="pointer-events-auto flex items-center gap-2 rounded-xl bg-[#164A2E] text-white border border-[#52B788]/40 px-3.5 py-2.5 text-xs font-medium shadow-lg animate-ds-fade"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{lastSyncNotice}</span>
        </div>
      )}
    </div>
  );
};
