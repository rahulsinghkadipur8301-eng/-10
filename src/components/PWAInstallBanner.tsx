import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, Smartphone, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../utils/pwa';
import { useApp } from '../context/AppContext';
import { UI_COPY } from '../data/translations';
import { NativeBottomSheet } from './NativeBottomSheet';

interface PWAInstallBannerProps {
  compact?: boolean;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({ compact = false }) => {
  const { language } = useApp();
  const copy = UI_COPY[language];
  const { isInstalled, isInstallable, isIOS, showIOSGuide, setShowIOSGuide, triggerInstall } =
    usePWAInstall();
  const [installDone, setInstallDone] = useState(false);

  // Hide automatically when running in standalone mode
  if (isInstalled) return null;

  const handleClick = async () => {
    const accepted = await triggerInstall();
    if (accepted) {
      setInstallDone(true);
    }
  };

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 rounded-full bg-[#780A1B] hover:bg-[#590C16] text-[#FFF7E6] px-4 py-2 text-sm font-semibold shadow-sm transition whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{copy.installApp}</span>
        </button>
      ) : (
        <section
          aria-label="ऐप इंस्टॉलेशन"
          className="rounded-2xl border border-[#780A1B]/20 bg-gradient-to-r from-[#FFFDF8] via-[#FFF4DF] to-[#FBE5C2] p-4 shadow-[0_6px_24px_rgba(120,10,27,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/icons/icon-192.png"
              alt="Dimple Singh App Icon"
              className="w-13 h-13 rounded-2xl shadow-md border border-[#F28C18]/40 shrink-0 object-cover"
            />
            <div className="min-w-0">
              <p className="text-base font-bold text-[#590C16] truncate">
                Dimple Singh – Ward 10
              </p>
              <p className="text-sm text-[#5B3E31] leading-snug">{copy.installSub}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClick}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#780A1B] hover:bg-[#590C16] active:scale-[0.98] text-[#FFF7E6] font-bold text-sm sm:text-base px-6 py-3 shadow-[0_6px_16px_rgba(120,10,27,0.28)] transition whitespace-nowrap shrink-0 min-h-[48px]"
          >
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>{installDone ? 'इंस्टॉल किया गया' : copy.installApp}</span>
          </button>
        </section>
      )}

      <NativeBottomSheet
        open={showIOSGuide}
        onClose={() => setShowIOSGuide(false)}
        title={isIOS ? 'iPhone पर ऐप जोड़ें (Safari)' : 'मोबाइल में ऐप जोड़ें'}
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3.5 rounded-2xl bg-[#F9ECD5] p-3.5 border border-[#F28C18]/30">
            <img
              src="/icons/icon-192.png"
              alt="Dimple Singh App Icon"
              className="w-14 h-14 rounded-2xl shadow border border-white shrink-0"
            />
            <div>
              <p className="font-bold text-[#590C16]">Dimple Singh – Ward 10</p>
              <p className="text-xs text-[#6B4A3A]">
                होम स्क्रीन पर जोड़ने पर यह बिना ब्राउज़र एड्रेस बार के ऐप की तरह खुलेगा।
              </p>
            </div>
          </div>

          {isIOS ? (
            <ol className="space-y-3 text-sm text-[#30221E]">
              <li className="flex items-start gap-3 rounded-xl bg-white p-3 border border-[#780A1B]/10">
                <span className="w-7 h-7 rounded-full bg-[#780A1B] text-white font-bold flex items-center justify-center shrink-0 text-xs">
                  1
                </span>
                <div className="flex-1">
                  <p className="font-semibold">Safari में नीचे <strong>Share</strong> बटन दबाएँ</p>
                  <p className="text-xs text-[#6B4A3A] mt-0.5 flex items-center gap-1.5">
                    <Share className="w-4 h-4 text-[#007AFF]" /> तीर वाला बॉक्स आइकन
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-xl bg-white p-3 border border-[#780A1B]/10">
                <span className="w-7 h-7 rounded-full bg-[#780A1B] text-white font-bold flex items-center justify-center shrink-0 text-xs">
                  2
                </span>
                <div className="flex-1">
                  <p className="font-semibold">
                    नीचे स्क्रॉल करके <strong>Add to Home Screen</strong> चुनें
                  </p>
                  <p className="text-xs text-[#6B4A3A] mt-0.5 flex items-center gap-1.5">
                    <PlusSquare className="w-4 h-4 text-[#590C16]" /> “होम स्क्रीन पर जोड़ें”
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 rounded-xl bg-white p-3 border border-[#780A1B]/10">
                <span className="w-7 h-7 rounded-full bg-[#780A1B] text-white font-bold flex items-center justify-center shrink-0 text-xs">
                  3
                </span>
                <div className="flex-1">
                  <p className="font-semibold">ऊपर दाएँ कोने में <strong>Add</strong> पर टैप करें</p>
                  <p className="text-xs text-[#6B4A3A] mt-0.5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#008642]" /> डिंपल सिंह आइकन होम स्क्रीन पर आ जाएगा
                  </p>
                </div>
              </li>
            </ol>
          ) : (
            <div className="space-y-3 text-sm text-[#30221E]">
              <p className="rounded-xl bg-white p-3.5 border border-[#780A1B]/10">
                {isInstallable
                  ? 'ब्राउज़र इंस्टॉलेशन प्रॉम्प्ट उपलब्ध है। कृपया ऐप डाउनलोड बटन पर पुनः टैप करें।'
                  : 'अपने ब्राउज़र (Chrome / Edge) के मेन्यू (⋮) को खोलें और “Add to Home screen” या “Install app” विकल्प चुनें।'}
              </p>
              <p className="text-xs text-[#6B4A3A]">
                नोट: HTTPS सुरक्षित कनेक्शन पर Android/Desktop ब्राउज़र में सीधा इंस्टॉलेशन पॉपअप स्वतः सक्रिय होता है।
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            className="w-full rounded-full bg-[#780A1B] text-[#FFF7E6] font-semibold py-3 text-sm hover:bg-[#590C16] transition min-h-[44px]"
          >
            समझ गया
          </button>
        </div>
      </NativeBottomSheet>
    </>
  );
};

// Small helper component to ensure no unused warning if needed externally
export const PWAInstallStatusWatcher: React.FC = () => {
  const { updateAvailable, dismissUpdate } = useApp();
  const { language } = useApp();
  const copy = UI_COPY[language];

  useEffect(() => {
    // Keep status clean
  }, [updateAvailable]);

  if (!updateAvailable) return null;

  return (
    <div
      role="status"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] rounded-full bg-[#590C16] text-[#FFF7E6] px-4 py-2 shadow-xl border border-[#F28C18]/60 flex items-center gap-3 text-xs sm:text-sm"
    >
      <span className="truncate">{copy.updateReady}</span>
      <button
        type="button"
        onClick={updateAvailable}
        className="rounded-full bg-[#F28C18] text-[#17120F] font-bold px-3 py-1 text-xs whitespace-nowrap shrink-0"
      >
        {copy.updateNow}
      </button>
      <button
        type="button"
        onClick={dismissUpdate}
        aria-label="बंद करें"
        className="text-[#FFF7E6]/80 hover:text-white px-1"
      >
        ×
      </button>
    </div>
  );
};
