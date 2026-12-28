import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatIndianNumber } from '../utils/japLogic';
import { isFirebaseConfigured } from '../utils/envConfig';

export const Top10Page: React.FC = () => {
  const { devotionalProfile, updateDevotionalProfile, japStats, language } = useApp();
  const [nameInput, setNameInput] = useState(devotionalProfile.publicDisplayName || '');
  const cloudReady = isFirebaseConfigured();

  const optedIn =
    cloudReady &&
    devotionalProfile.optInLeaderboard &&
    devotionalProfile.publicDisplayName.trim().length > 0;

  return (
    <div className="min-h-screen-dvh bg-[#191510] pb-safe-nav text-[#F4E6CB] animate-ds-fade">
      <header className="pt-safe sticky top-0 z-30 border-b border-[#D8B475]/25 bg-[#191510]">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <Link
            to="/shiv-jap"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#D8B475]"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>{language === 'en' ? 'Shiv Jap' : 'शिव जप'}</span>
          </Link>
          <h1 className="text-lg font-bold text-[#F4E6CB]">
            {language === 'en' ? 'Top 10' : 'शीर्ष 10'}
          </h1>
          <span className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <div className="text-center">
          <Trophy className="mx-auto mb-2 h-10 w-10 text-[#D8B475]" />
          <h2 className="font-display-eczar text-2xl font-bold text-[#F4E6CB]">
            {language === 'en' ? 'Shiv Jap — Optional Top 10' : 'शिव नाम जप — वैकल्पिक शीर्ष 10'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#C8B296] sm:text-sm">
            {language === 'en'
              ? 'Community rankings are strictly optional. No fake users or inflated numbers are ever displayed.'
              : 'सामूहिक सूची पूरी तरह स्वैच्छिक है। यहाँ कभी भी नकली नाम या बढ़ाए गए आँकड़े नहीं दर्शाए जाते।'}
          </p>
        </div>

        <section className="rounded-2xl border border-[#D8B475]/25 bg-[#221912] p-5">
          <div className="mb-4 flex items-start gap-2.5 text-xs text-[#D8B475]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              {language === 'en'
                ? 'Phone numbers, personal history, and civic identities are never linked to public rankings.'
                : 'किसी भी फ़ोन नंबर, निजी जप इतिहास या नागरिक पहचान को सार्वजनिक सूची से कभी नहीं जोड़ा जाता।'}
            </p>
          </div>

          {!cloudReady ? (
            <div className="rounded-xl border border-[#D8B475]/18 bg-[#191510] p-6 text-center">
              <p className="text-sm font-semibold text-[#F4E6CB]">
                {language === 'en'
                  ? 'Shared community rankings are currently unavailable.'
                  : 'सामूहिक शीर्ष 10 सूची अभी उपलब्ध नहीं है।'}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#C8B296]">
                {language === 'en'
                  ? 'Your personal Jap progress and daily Sankalp continue to save privately on this device.'
                  : 'आपकी व्यक्तिगत जप प्रगति और दैनिक संकल्प इस डिवाइस पर निजी रूप से सुरक्षित रहते हैं।'}
              </p>
              <Link
                to="/shiv-jap/my-jap"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#D8B475] px-5 text-sm font-bold text-[#1D1408]"
              >
                {language === 'en' ? 'View My Jap' : 'मेरा जप देखें'}
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="स्वैच्छिक प्रदर्शन नाम"
                  className="min-h-[46px] flex-1 rounded-xl border border-[#D8B475]/35 bg-[#191510] px-3.5 text-sm text-[#F4E6CB]"
                />
                {optedIn ? (
                  <button
                    type="button"
                    onClick={() => updateDevotionalProfile({ optInLeaderboard: false })}
                    className="min-h-[46px] rounded-full border border-red-400/50 px-5 text-sm font-semibold text-red-300"
                  >
                    नाम हटाएँ
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!nameInput.trim()) return;
                      updateDevotionalProfile({
                        optInLeaderboard: true,
                        publicDisplayName: nameInput.trim(),
                      });
                    }}
                    className="min-h-[46px] rounded-full bg-[#D8B475] px-5 text-sm font-bold text-[#191510]"
                  >
                    स्वैच्छिक शामिल हों
                  </button>
                )}
              </div>

              {optedIn && (
                <div className="flex items-center justify-between rounded-xl border border-[#D8B475]/45 bg-[#2B2016] px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-[#F4E6CB]">
                      {devotionalProfile.publicDisplayName}
                    </p>
                    <p className="text-[11px] text-[#C8B296]">आपका स्वैच्छिक रिकॉर्ड</p>
                  </div>
                  <p className="tabular-nums font-bold text-[#D8B475]">
                    {formatIndianNumber(japStats.completedMalas)} माला
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
