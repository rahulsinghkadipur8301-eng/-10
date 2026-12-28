import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface NativeBottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  dark?: boolean;
  children: React.ReactNode;
}

export const NativeBottomSheet: React.FC<NativeBottomSheetProps> = ({
  open,
  onClose,
  title,
  dark = false,
  children,
}) => {
  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full sm:max-w-lg max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl shadow-2xl animate-ds-sheet overflow-hidden ${
          dark
            ? 'bg-[#211812] text-[#FFF2DC] border border-[#DAB775]/30'
            : 'bg-[#FFFDF8] text-[#30221E] border border-[#780A1B]/15'
        }`}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 flex justify-center">
          <span
            className={`w-10 h-1.5 rounded-full ${
              dark ? 'bg-[#DAB775]/40' : 'bg-[#780A1B]/20'
            }`}
          />
        </div>

        <div
          className={`flex items-center justify-between px-5 py-3.5 border-b ${
            dark ? 'border-[#DAB775]/20' : 'border-[#780A1B]/10'
          }`}
        >
          <h2 className="text-lg font-bold truncate pr-4">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition ${
              dark
                ? 'hover:bg-white/10 text-[#FFF2DC]'
                : 'hover:bg-[#780A1B]/10 text-[#590C16]'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto pb-safe">{children}</div>
      </div>
    </div>,
    document.body
  );
};
