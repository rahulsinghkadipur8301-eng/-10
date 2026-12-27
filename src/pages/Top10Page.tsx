import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatIndianNumber } from '../utils/japLogic';

export const Top10Page: React.FC = () => {
  const { devotionalProfile, updateDevotionalProfile, japStats } = useApp();
  const [nameInput, setNameInput] = useState(devotionalProfile.publicDisplayName || '');

  const optedIn =
    devotionalProfile.optInLeaderboard && devotionalProfile.publicDisplayName.trim().length > 0;

  return (
    <div className="min-h-screen-dvh bg-[#17120F] pb-safe-nav text-[#FFF2DC] animate-ds-fade">
      <header className="pt-safe sticky top-0 z-30 border-b border-[#DAB775]/25 bg-[#17120F]">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
          <Link
            to="/shiv-charcha"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DAB775]"
          >
            <ArrowLeft className="h-5 w-5" /> शिव चर्चा
          </Link>
          <h1 className="text-lg font-bold text-[#F4D898]">शीर्ष 10</h1>
          <span className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <div className="text-center">
          <Trophy className="mx-auto mb-2 h-10 w-10 text-[#F4D898]" />
          <h2 className="text-2xl font-extrabold text-[#F4D898]">शिव नाम जप — शीर्ष 10</h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#C8B296]">
            यह सूची केवल स्वैच्छिक अभ्यास ट्रैकिंग के लिए है। डिफ़ॉल्ट रूप से आपका नाम गोपनीय रहता है और कोई भी नकली प्रविष्टि यहाँ नहीं दर्शाई जाती।
          </p>
        </div>

        <section className="space-y-3 rounded-2xl border border-[#DAB775]/30 bg-[#261B14] p-5">
          <div className="flex items-start gap-2.5 text-xs text-[#DAB775]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              किसी भी फ़ोन नंबर, पते, नागरिक सेवा ID या राजनीतिक पहचान को इस सूची से कभी नहीं जोड़ा जाता।
            </p>
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="सार्वजनिक भक्ति प्रदर्शन नाम (वैकल्पिक)"
              className="flex-1 rounded-xl border border-[#DAB775]/35 bg-[#17120F] px-3.5 py-2.5 text-sm text-[#FFF2DC]"
            />
            {optedIn ? (
              <button
                type="button"
                onClick={() => updateDevotionalProfile({ optInLeaderboard: false })}
                className="rounded-full border border-red-400/50 px-5 py-2.5 text-sm font-semibold text-red-300"
              >
                सूची से नाम हटाएँ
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
                className="rounded-full bg-[#DAB775] px-5 py-2.5 text-sm font-bold text-[#17120F]"
              >
                स्वैच्छिक शामिल हों
              </button>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#DAB775]/25 bg-[#211812] p-5">
          {!optedIn ? (
            <p className="py-8 text-center text-sm text-[#C8B296]">
              इस समय कोई भी सार्वजनिक सहमति प्राप्त प्रविष्टि उपलब्ध नहीं है। वास्तविक क्लाउड लीडरबोर्ड के लिए Firebase / Firestore कॉन्फ़िगरेशन आवश्यक है।
            </p>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-[#F4D898]/45 bg-[#2F2117] px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4D898] text-sm font-extrabold text-[#17120F]">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#FFF2DC]">
                      {devotionalProfile.publicDisplayName}
                    </p>
                    <p className="text-[11px] text-[#C8B296]">आपका स्थानीय स्वैच्छिक रिकॉर्ड</p>
                  </div>
                </div>
                <p className="tabular-nums font-extrabold text-[#F4D898]">
                  {formatIndianNumber(japStats.completedMalas)} माला
                </p>
              </div>
              <p className="pt-2 text-center text-[11px] text-[#C8B296]">
                नोट: वास्तविक बहु-उपयोगकर्ता रैंकिंग सर्वर डेटाबेस जुड़ने के बाद दिखेगी।
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
