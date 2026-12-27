import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Users, Flame, Trash2, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { maskMobileNumber, type AssistanceStatus } from '../utils/civicLogic';
import { formatIndianNumber } from '../utils/japLogic';
import { getAdminAuthStatus } from '../utils/envConfig';

export const AdminPage: React.FC = () => {
  const {
    citizenAccounts,
    requests,
    updateRequestStatus,
    appointments,
    notices,
    addNotice,
    deleteNotice,
    japStats,
    mantras,
    programmes,
    addProgramme,
    deleteProgramme,
  } = useApp();

  const authStatus = getAdminAuthStatus();
  const [domain, setDomain] = useState<'civic' | 'devotional'>('civic');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');

  const [progTitle, setProgTitle] = useState('');
  const [progDate, setProgDate] = useState('');
  const [progVenue, setProgVenue] = useState('');

  // FAIL-CLOSED production security gate when Firebase Auth + RBAC are not yet configured
  if (authStatus === 'locked-unconfigured') {
    return (
      <div className="flex min-h-screen-dvh items-center justify-center bg-[#F9F4EA] p-6 text-[#30221E]">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#780A1B]/25 bg-white p-6 text-center shadow-lg">
          <Lock className="mx-auto h-10 w-10 text-[#780A1B]" />
          <h1 className="text-xl font-extrabold text-[#590C16]">प्रशासन पैनल सुरक्षित रूप से लॉक है</h1>
          <p className="text-xs leading-relaxed text-[#5B3E31]">
            सुरक्षा मानकों के अनुसार, उत्पादन संस्करण में बिना भूमिका-आधारित Firebase Auth + MFA सत्यापन के प्रशासन पैनल उपलब्ध नहीं है।
          </p>
          <Link
            to="/"
            className="inline-flex rounded-full bg-[#780A1B] px-5 py-2.5 text-sm font-bold text-[#FFF7E6]"
          >
            मुख्य पृष्ठ पर वापस जाएँ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen-dvh bg-[#F9F4EA] text-[#30221E] animate-ds-fade">
      <header className="pt-safe bg-[#590C16] text-[#FFF7E6]">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FFF7E6]">
            <ArrowLeft className="h-4 w-4" /> वेबसाइट पर वापस
          </Link>
          <div className="flex items-center gap-2 text-sm font-bold">
            <ShieldCheck className="h-4 w-4 text-[#F28C18]" />
            <span>प्रशासन पैनल (पृथक डोमेन)</span>
          </div>
          <span className="hidden text-xs opacity-80 sm:inline">
            {authStatus === 'demo-preview' ? 'Dev Preview' : 'RBAC Ready'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <div className="flex items-start gap-3 rounded-xl border border-[#780A1B]/25 bg-[#FFFDF8] p-4 text-xs text-[#4B352A] sm:text-sm">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-[#780A1B]" />
          <p>
            <strong>सुरक्षा एवं पृथक्करण सूचना:</strong> यह प्रशासन दृश्य केवल विकास/परीक्षण पूर्वावलोकन है और सेवा कार्यकर्ता द्वारा ऑफ़लाइन कैश नहीं किया जाता। उत्पादन में यह स्वतः लॉक रहता है जब तक भूमिका-आधारित Firebase Auth + MFA कॉन्फ़िगर न हो। जनसंवाद नागरिक खाते और शिव चर्चा साधना रिकॉर्ड पूर्णतः अलग रखे जाते हैं।
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[#780A1B]/20 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setDomain('civic')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition ${
              domain === 'civic' ? 'bg-[#780A1B] text-[#FFF7E6]' : 'text-[#590C16] hover:bg-[#F9ECD5]'
            }`}
          >
            <Users className="h-4 w-4" /> जनसंवाद प्रशासन
          </button>
          <button
            type="button"
            onClick={() => setDomain('devotional')}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-bold transition ${
              domain === 'devotional' ? 'bg-[#2D2118] text-[#F4D898]' : 'text-[#590C16] hover:bg-[#F9ECD5]'
            }`}
          >
            <Flame className="h-4 w-4" /> शिव चर्चा प्रशासन
          </button>
        </div>

        {domain === 'civic' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'डेमो पंजीकृत नागरिक', value: citizenAccounts.length },
                { label: 'सहायता अनुरोध', value: requests.length },
                { label: 'अपॉइंटमेंट', value: appointments.length },
                { label: 'सार्वजनिक सूचनाएँ', value: notices.length },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-[#780A1B]/15 bg-white p-4">
                  <p className="text-xs text-[#6B4A3A]">{s.label}</p>
                  <p className="mt-1 tabular-nums text-2xl font-extrabold text-[#590C16]">{s.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <section className="space-y-3 rounded-2xl border border-[#780A1B]/15 bg-white p-5">
                <h2 className="text-base font-bold text-[#590C16]">नागरिक सेवा निर्देशिका (मोबाइल मास्क)</h2>
                {citizenAccounts.length === 0 ? (
                  <p className="text-xs text-[#6B4A3A]">अभी कोई पंजीकृत डेमो खाता नहीं है।</p>
                ) : (
                  <div className="divide-y divide-[#780A1B]/10">
                    {citizenAccounts.map((c) => (
                      <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
                        <div>
                          <p className="font-bold text-[#30221E]">{c.fullName}</p>
                          <p className="font-mono text-[#780A1B]">{c.citizenServiceId}</p>
                        </div>
                        <span className="font-mono text-[#5B3E31]">{maskMobileNumber(c.mobile)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="space-y-3 rounded-2xl border border-[#780A1B]/15 bg-white p-5">
                <h2 className="text-base font-bold text-[#590C16]">सहायता अनुरोध प्रबंधन</h2>
                {requests.length === 0 ? (
                  <p className="text-xs text-[#6B4A3A]">कोई अनुरोध उपलब्ध नहीं है।</p>
                ) : (
                  <div className="space-y-3">
                    {requests.map((r) => (
                      <div key={r.id} className="space-y-2 rounded-xl border border-[#780A1B]/15 bg-[#FFF7E6] p-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-[#780A1B]">{r.reference}</span>
                          <select
                            value={r.status}
                            onChange={(e) =>
                              updateRequestStatus(r.id, e.target.value as AssistanceStatus)
                            }
                            className="rounded-lg border border-[#780A1B]/25 bg-white px-2 py-1 text-xs"
                          >
                            <option value="received">प्राप्त</option>
                            <option value="under_review">समीक्षाधीन</option>
                            <option value="forwarded">अग्रसारित</option>
                            <option value="in_progress">प्रगति पर</option>
                            <option value="resolved">समाधान दर्ज</option>
                          </select>
                        </div>
                        <p className="text-xs font-semibold">{r.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <section className="space-y-4 rounded-2xl border border-[#780A1B]/15 bg-white p-5">
              <h2 className="text-base font-bold text-[#590C16]">सार्वजनिक सूचना प्रकाशित करें</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noticeTitle.trim() || !noticeBody.trim()) return;
                  addNotice(noticeTitle, noticeBody);
                  setNoticeTitle('');
                  setNoticeBody('');
                }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-3"
              >
                <input
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="सूचना शीर्षक"
                  className="rounded-xl border border-[#780A1B]/25 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  placeholder="सूचना विवरण"
                  className="rounded-xl border border-[#780A1B]/25 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#780A1B] px-5 py-2 text-sm font-bold text-[#FFF7E6]"
                >
                  प्रकाशित करें
                </button>
              </form>
              <div className="divide-y divide-[#780A1B]/10">
                {notices.map((n) => (
                  <div key={n.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div>
                      <p className="font-bold">{n.title}</p>
                      <p className="text-[#6B4A3A]">{n.body}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteNotice(n.id)}
                      aria-label="सूचना हटाएँ"
                      className="p-1.5 text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { label: 'कुल मंत्र विकल्प', value: formatIndianNumber(mantras.length) },
                { label: 'स्थानीय पूर्ण माला', value: formatIndianNumber(japStats.completedMalas) },
                { label: 'स्थानीय कुल जप', value: formatIndianNumber(japStats.totalJap) },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-[#DAB775]/35 bg-[#261B14] p-4 text-[#FFF2DC]">
                  <p className="text-xs text-[#C8B296]">{s.label}</p>
                  <p className="mt-1 tabular-nums text-2xl font-extrabold text-[#F4D898]">{s.value}</p>
                </div>
              ))}
            </div>

            <section className="space-y-4 rounded-2xl border border-[#780A1B]/15 bg-white p-5">
              <h2 className="text-base font-bold text-[#2D2118]">शिव चर्चा कार्यक्रम अनुसूची (CMS)</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!progTitle.trim()) return;
                  addProgramme({
                    title: progTitle.trim(),
                    date: progDate.trim() || 'तिथि शीघ्र',
                    time: 'समय सत्यापन शेष',
                    venue: progVenue.trim() || 'वार्ड 10',
                    description: 'व्यवस्थापक द्वारा जोड़ा गया कार्यक्रम।',
                    status: 'upcoming',
                  });
                  setProgTitle('');
                  setProgDate('');
                  setProgVenue('');
                }}
                className="grid grid-cols-1 gap-3 sm:grid-cols-4"
              >
                <input
                  type="text"
                  value={progTitle}
                  onChange={(e) => setProgTitle(e.target.value)}
                  placeholder="कार्यक्रम शीर्षक"
                  className="rounded-xl border border-[#780A1B]/25 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={progDate}
                  onChange={(e) => setProgDate(e.target.value)}
                  placeholder="तिथि (उदा. 28 दिसं)"
                  className="rounded-xl border border-[#780A1B]/25 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={progVenue}
                  onChange={(e) => setProgVenue(e.target.value)}
                  placeholder="स्थल"
                  className="rounded-xl border border-[#780A1B]/25 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#2D2118] px-4 py-2 text-sm font-bold text-[#F4D898]"
                >
                  जोड़ें
                </button>
              </form>

              <div className="divide-y divide-[#780A1B]/10">
                {programmes.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div>
                      <p className="font-bold text-[#2D2118]">{p.title}</p>
                      <p className="text-[#6B4A3A]">
                        {p.date} · {p.venue} ({p.status})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteProgramme(p.id)}
                      aria-label="कार्यक्रम हटाएँ"
                      className="p-1.5 text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
