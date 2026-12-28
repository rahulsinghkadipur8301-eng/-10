import React, { useState } from 'react';
import {
  Volume2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  WifiOff,
  FileText,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { type AssistanceCategory } from '../utils/civicLogic';
import { SiteFooter } from '../components/SiteFooter';

const DRAFT_KEY = 'ds_jan_samvad_drafts_v1';

interface LocalDraftRequest {
  id: string;
  ref: string;
  fullName: string;
  mobile: string;
  locality: string;
  category: AssistanceCategory;
  description: string;
  createdAt: string;
}

const CATEGORIES: { value: AssistanceCategory; hi: string; mr: string; en: string }[] = [
  { value: 'roads', hi: 'सड़क / गड्ढे', mr: 'रस्ते / खड्डे', en: 'Roads' },
  { value: 'water', hi: 'जल आपूर्ति', mr: 'पाणीपुरवठा', en: 'Water' },
  { value: 'drainage', hi: 'जल निकासी', mr: 'पाणी निचरा', en: 'Drainage' },
  { value: 'streetlights', hi: 'स्ट्रीट लाइट', mr: 'पथदिवे', en: 'Streetlights' },
  { value: 'garbage', hi: 'कचरा प्रबंधन', mr: 'कचरा व्यवस्थापन', en: 'Garbage Management' },
  { value: 'sanitation', hi: 'स्वच्छता', mr: 'स्वच्छता', en: 'Sanitation' },
  { value: 'schemes', hi: 'दस्तावेज़ व नागरिक सहायता', mr: 'कागदपत्रे व सहाय्य', en: 'Documents & Civic Assistance' },
  { value: 'other', hi: 'अन्य', mr: 'इतर', en: 'Other' },
];

function readLocalDrafts(): LocalDraftRequest[] {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const JanSamvadPage: React.FC = () => {
  const { language, isOnline } = useApp();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [locality, setLocality] = useState('');
  const [category, setCategory] = useState<AssistanceCategory>('water');
  const [description, setDescription] = useState('');
  const [consent, setConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [voiceActive, setVoiceActive] = useState(false);
  const [drafts, setDrafts] = useState<LocalDraftRequest[]>(readLocalDrafts);

  const t = {
    hi: {
      title: 'जनसंवाद',
      subtitle: 'वार्ड 10 के प्रत्येक निवासी के लिए सीधा, सरल और बिना OTP नागरिक सहायता अनुरोध मंच।',
      listen: 'आवाज़ में सुनें',
      offlineTitle: 'इंटरनेट कनेक्शन उपलब्ध नहीं है',
      offlineDesc: 'आप अपना अनुरोध इस डिवाइस पर ड्राफ्ट के रूप में सुरक्षित रख सकते हैं।',
      honestBanner: 'सीधा अनुरोध (कोई OTP नहीं): ऑनलाइन सर्वर कनेक्शन सक्रिय न होने के कारण अभी आपका अनुरोध केवल इस डिवाइस पर सुरक्षित ड्राफ्ट के रूप में सहेजा जाएगा। लाइव कार्यालय प्राप्ति अभी सक्रिय नहीं है।',
      formTitle: 'नागरिक सहायता अनुरोध',
      noReligionNote: 'नागरिक सहायता के लिए किसी पंजीकरण, OTP या धार्मिक भागीदारी की आवश्यकता नहीं है।',
      nameLabel: 'पूरा नाम *',
      namePlaceholder: 'उदाहरण: आशा देवी',
      mobileLabel: 'संपर्क मोबाइल नंबर (असत्यापित, 10 अंक) *',
      localityLabel: 'क्षेत्र / गली / कॉलोनी *',
      localityPlaceholder: 'उदाहरण: मुख्य मार्ग, वार्ड 10',
      categoryLabel: 'अनुरोध की श्रेणी',
      descLabel: 'समस्या / सहायता का विवरण *',
      descPlaceholder: 'अपनी स्थानीय समस्या या भेंट का उद्देश्य स्पष्ट लिखें...',
      consentText: 'मैं सहमत हूँ कि मेरा नाम और संपर्क नंबर केवल इस जनसंवाद अनुरोध के संदर्भ हेतु सहेजा जाएगा और किसी धार्मिक या राजनीतिक प्रोफ़ाइल से नहीं जोड़ा जाएगा।',
      submit: 'ड्राफ्ट सुरक्षित करें (स्थानीय)',
      draftsTitle: 'सहेजे गए स्थानीय ड्राफ्ट',
      emptyDrafts: 'अभी इस डिवाइस पर कोई अनुरोध ड्राफ्ट सहेजा नहीं गया है।',
      deleteDraft: 'हटाएँ',
      errName: 'कृपया कम से कम 2 अक्षरों का पूरा नाम लिखें।',
      errMobile: 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
      errLocality: 'कृपया अपना क्षेत्र या गली लिखें।',
      errDesc: 'कृपया समस्या का कम से कम 8 अक्षरों में विवरण लिखें।',
      errConsent: 'आगे बढ़ने के लिए कृपया सहमति बॉक्स चुनें।',
      savedOk: 'अनुरोध ड्राफ्ट इस डिवाइस पर सहेजा गया। संदर्भ:',
      localBadge: 'स्थानीय ड्राफ्ट (सर्वर पर भेजा नहीं गया)',
    },
    mr: {
      title: 'जनसंवाद',
      subtitle: 'प्रभाग 10 मधील प्रत्येक रहिवाशासाठी थेट, सोपे आणि OTP शिवाय नागरिक सहाय्य विनंती व्यासपीठ.',
      listen: 'आवाजात ऐका',
      offlineTitle: 'इंटरनेट कनेक्शन उपलब्ध नाही',
      offlineDesc: 'तुम्ही तुमची विनंती या डिव्हाइसवर ड्राफ्ट म्हणून जतन करू शकता.',
      honestBanner: 'थेट विनंती (OTP नाही): लाइव्ह सर्व्हर कनेक्शन अद्याप सक्रिय नसल्यामुळे तुमची विनंती फक्त या डिव्हाइसवर स्थानिक ड्राफ्ट म्हणून जतन होईल.',
      formTitle: 'नागरिक सहाय्य विनंती',
      noReligionNote: 'नागरिक सेवेसाठी कोणत्याही नोंदणी, OTP किंवा धार्मिक सहभागाची गरज नाही.',
      nameLabel: 'पूर्ण नाव *',
      namePlaceholder: 'उदाहरण: आशा देवी',
      mobileLabel: 'संपर्क मोबाईल नंबर (असत्यापित, 10 अंक) *',
      localityLabel: 'परिसर / गल्ली / कॉलनी *',
      localityPlaceholder: 'उदाहरण: मुख्य रस्ता, प्रभाग 10',
      categoryLabel: 'विनंतीची श्रेणी',
      descLabel: 'समस्या / मदतीचे वर्णन *',
      descPlaceholder: 'तुमची स्थानिक समस्या किंवा भेटीचा उद्देश स्पष्ट लिहा...',
      consentText: 'माझे नाव आणि संपर्क क्रमांक फक्त या जनसंवाद विनंतीसाठी जतन केला जाईल आणि तो कोणत्याही धार्मिक किंवा राजकीय प्रोफाइलशी जोडला जाणार नाही.',
      submit: 'ड्राफ्ट जतन करा (स्थानिक)',
      draftsTitle: 'जतन केलेले स्थानिक ड्राफ्ट',
      emptyDrafts: 'या डिव्हाइसवर अद्याप कोणताही ड्राफ्ट जतन केलेला नाही.',
      deleteDraft: 'हटवा',
      errName: 'कृपया किमान 2 अक्षरांचे पूर्ण नाव लिहा.',
      errMobile: 'कृपया योग्य 10 अंकी मोबाईल क्रमांक प्रविष्ट करा.',
      errLocality: 'कृपया तुमचा परिसर किंवा गल्ली लिहा.',
      errDesc: 'कृपया समस्येचे किमान 8 अक्षरांत वर्णन लिहा.',
      errConsent: 'पुढे जाण्यासाठी कृपया संमती बॉक्स निवडा.',
      savedOk: 'विनंती ड्राफ्ट या डिव्हाइसवर जतन झाला. संदर्भ:',
      localBadge: 'स्थानिक ड्राफ्ट (सर्व्हरवर पाठवलेले नाही)',
    },
    en: {
      title: 'Jan Samvad',
      subtitle: 'Direct, accessible citizen assistance request portal for Ward 10 — no OTP required.',
      listen: 'Listen',
      offlineTitle: 'No internet connection',
      offlineDesc: 'You can save your request as a local draft on this device.',
      honestBanner: 'Direct request (No OTP): Because a live backend server is not yet connected, submissions are currently saved only as clearly labeled local drafts on this device.',
      formTitle: 'Citizen Assistance Request',
      noReligionNote: 'No registration, OTP, or devotional participation is required for civic assistance.',
      nameLabel: 'Full Name *',
      namePlaceholder: 'e.g. Asha Devi',
      mobileLabel: 'Contact Mobile Number (unverified, 10 digits) *',
      localityLabel: 'Locality / Street / Area *',
      localityPlaceholder: 'e.g. Main Road, Ward 10',
      categoryLabel: 'Request Category',
      descLabel: 'Request Description *',
      descPlaceholder: 'Describe your local issue or assistance need...',
      consentText: 'I agree that my name and contact number will be used solely for this Jan Samvad request and never linked with devotional or political records.',
      submit: 'Save Local Draft',
      draftsTitle: 'Saved Local Drafts',
      emptyDrafts: 'No local drafts saved on this device yet.',
      deleteDraft: 'Delete',
      errName: 'Please enter a full name (at least 2 characters).',
      errMobile: 'Please enter a valid 10-digit mobile number.',
      errLocality: 'Please enter your locality or street.',
      errDesc: 'Please describe the issue (at least 8 characters).',
      errConsent: 'Please tick the consent box to continue.',
      savedOk: 'Draft saved locally on this device. Reference:',
      localBadge: 'Local Draft (not sent to server)',
    },
  }[language];

  const speakGuidance = () => {
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t.subtitle);
        u.lang = language === 'en' ? 'en-IN' : language === 'mr' ? 'mr-IN' : 'hi-IN';
        u.onstart = () => setVoiceActive(true);
        u.onend = () => setVoiceActive(false);
        u.onerror = () => setVoiceActive(false);
        window.speechSynthesis.speak(u);
      }
    } catch {
      setVoiceActive(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(null);

    if (fullName.trim().length < 2) {
      setFormError(t.errName);
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setFormError(t.errMobile);
      return;
    }
    if (locality.trim().length < 2) {
      setFormError(t.errLocality);
      return;
    }
    if (description.trim().length < 8) {
      setFormError(t.errDesc);
      return;
    }
    if (!consent) {
      setFormError(t.errConsent);
      return;
    }

    setFormError(null);
    const ref = `DRAFT-W10-${String(Date.now()).slice(-6)}`;
    const nextItem: LocalDraftRequest = {
      id: `draft_${Date.now()}`,
      ref,
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      locality: locality.trim(),
      category,
      description: description.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    const nextDrafts = [nextItem, ...drafts];
    setDrafts(nextDrafts);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(nextDrafts));
    } catch {
      // ignore quota
    }
    setFullName('');
    setMobile('');
    setLocality('');
    setDescription('');
    setConsent(false);
    setSavedNotice(`${t.savedOk} ${ref}`);
  };

  const removeDraft = (id: string) => {
    const nextDrafts = drafts.filter((d) => d.id !== id);
    setDrafts(nextDrafts);
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(nextDrafts));
    } catch {
      // ignore
    }
  };

  const catLabel = (val: AssistanceCategory) => {
    const item = CATEGORIES.find((c) => c.value === val);
    return item ? item[language] : val;
  };

  return (
    /* Calm solid ivory background — NO moving political photos behind personal-data inputs */
    <main className="relative z-10 min-h-[100dvh] bg-[#F8F4EB] text-[#102437]">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 animate-ds-fade">
        {/* Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display-eczar text-3xl font-bold text-[#102437] sm:text-4xl">
              {t.title}
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-[#4E463F] sm:text-[15px]">
              {t.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={speakGuidance}
            className={`inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border px-4 text-sm font-semibold transition ${
              voiceActive
                ? 'border-[#EA963F] bg-[#EA963F] text-[#102437]'
                : 'border-[#102437]/20 bg-white text-[#102437] hover:bg-[#102437]/6'
            }`}
          >
            <Volume2 className="h-4 w-4" />
            <span>{t.listen}</span>
          </button>
        </div>

        {/* Offline notice */}
        {!isOnline && (
          <div className="flex items-start gap-3 rounded-2xl bg-[#701E25] p-4 text-sm text-[#F8F4EB]">
            <WifiOff className="mt-0.5 h-5 w-5 shrink-0 text-[#EA963F]" />
            <div>
              <p className="font-bold">{t.offlineTitle}</p>
              <p className="mt-0.5 text-xs text-[#F8F4EB]/88">{t.offlineDesc}</p>
            </div>
          </div>
        )}

        {/* Honest backend status notice (NO OTP mentions) */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#EA963F]/45 bg-[#FFF6E5] px-4 py-3 text-xs leading-relaxed text-[#4B3522] sm:text-sm">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#701E25]" />
          <p>{t.honestBanner}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.85fr)]">
          {/* Direct Request Form */}
          <section className="rounded-3xl border border-[#102437]/12 bg-white p-5 shadow-sm sm:p-7">
            <h2 className="font-display-eczar text-2xl font-bold text-[#102437]">{t.formTitle}</h2>
            <p className="mt-1 text-xs text-[#5E5248]">{t.noReligionNote}</p>

            {formError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {savedNotice && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-900"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{savedNotice}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#102437]" htmlFor="js-name">
                  {t.nameLabel}
                </label>
                <input
                  id="js-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="min-h-[48px] w-full rounded-xl border border-[#102437]/22 bg-[#F8F4EB]/55 px-4 text-base text-[#102437] focus:border-[#701E25] focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#102437]" htmlFor="js-mobile">
                  {t.mobileLabel}
                </label>
                <input
                  id="js-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="98XXXXXXXX"
                  className="min-h-[48px] w-full rounded-xl border border-[#102437]/22 bg-[#F8F4EB]/55 px-4 text-base tabular-nums text-[#102437] focus:border-[#701E25] focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#102437]" htmlFor="js-locality">
                    {t.localityLabel}
                  </label>
                  <input
                    id="js-locality"
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder={t.localityPlaceholder}
                    className="min-h-[48px] w-full rounded-xl border border-[#102437]/22 bg-[#F8F4EB]/55 px-4 text-base text-[#102437] focus:border-[#701E25] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#102437]" htmlFor="js-category">
                    {t.categoryLabel}
                  </label>
                  <select
                    id="js-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AssistanceCategory)}
                    className="min-h-[48px] w-full rounded-xl border border-[#102437]/22 bg-[#F8F4EB]/55 px-3 text-base text-[#102437] focus:border-[#701E25] focus:bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c[language]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#102437]" htmlFor="js-desc">
                  {t.descLabel}
                </label>
                <textarea
                  id="js-desc"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t.descPlaceholder}
                  className="w-full rounded-xl border border-[#102437]/22 bg-[#F8F4EB]/55 px-4 py-3 text-base text-[#102437] focus:border-[#701E25] focus:bg-white"
                />
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#4E463F] sm:text-sm">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#701E25]"
                />
                <span>{t.consentText}</span>
              </label>

              <button
                type="submit"
                className="min-h-[52px] w-full rounded-full bg-[#701E25] px-6 text-base font-bold text-[#F8F4EB] shadow-md transition hover:bg-[#58151b]"
              >
                {t.submit}
              </button>
            </form>
          </section>

          {/* Local Drafts List */}
          <aside className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#102437]">
              <FileText className="h-5 w-5 text-[#701E25]" />
              <span>
                {t.draftsTitle} ({drafts.length})
              </span>
            </h2>

            {drafts.length === 0 ? (
              <div className="rounded-2xl border border-[#102437]/12 bg-white/80 p-5 text-sm text-[#5E5248]">
                {t.emptyDrafts}
              </div>
            ) : (
              drafts.map((d) => (
                <article
                  key={d.id}
                  className="space-y-2 rounded-2xl border border-[#102437]/14 bg-white p-4 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-[#701E25]">{d.ref}</p>
                      <p className="text-[11px] font-medium text-[#8C5B1A]">{t.localBadge}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDraft(d.id)}
                      aria-label={t.deleteDraft}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-sm font-bold text-[#102437]">{d.fullName} · {catLabel(d.category)}</p>
                  <p className="text-sm text-[#3E3731]">{d.description}</p>
                  <p className="text-xs text-[#6B5D51]">{d.locality} · {d.createdAt}</p>
                </article>
              ))
            )}
          </aside>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
};
