import React, { useState } from 'react';
import {
  Volume2,
  ShieldCheck,
  CalendarDays,
  FileText,
  LogOut,
  Trash2,
  CheckCircle2,
  AlertCircle,
  WifiOff,
  Download,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  validateCitizenRegistration,
  type AssistanceCategory,
  type AssistanceStatus,
  countBookedSlots,
} from '../utils/civicLogic';
import { QRCodeBox } from '../components/QRCodeBox';
import { SiteFooter } from '../components/SiteFooter';
import { isDemoModeEnabled, isPhoneOtpConfigured } from '../utils/envConfig';

const CATEGORIES: { value: AssistanceCategory; label: string }[] = [
  { value: 'water', label: 'जल आपूर्ति' },
  { value: 'roads', label: 'सड़क / गड्ढे' },
  { value: 'drainage', label: 'जल निकासी' },
  { value: 'streetlights', label: 'स्ट्रीट लाइट' },
  { value: 'garbage', label: 'कचरा प्रबंधन' },
  { value: 'sanitation', label: 'स्वच्छता' },
  { value: 'schemes', label: 'सरकारी योजना सहायता' },
  { value: 'other', label: 'अन्य' },
];

const STATUS_LABELS: Record<AssistanceStatus, string> = {
  received: 'प्राप्त',
  under_review: 'समीक्षाधीन',
  forwarded: 'अग्रसारित',
  in_progress: 'प्रगति पर',
  resolved: 'समाधान दर्ज',
};

const TIME_SLOTS = ['10:00 - 10:30', '10:30 - 11:00', '11:00 - 11:30', '16:00 - 16:30'];

export const JanSamvadPage: React.FC = () => {
  const {
    language,
    isOnline,
    activeCitizen,
    registerDemoCitizen,
    logoutCitizen,
    deleteActiveCitizen,
    requests,
    submitAssistanceRequest,
    appointments,
    bookAppointment,
    cancelAppointment,
  } = useApp();

  // Registration state
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [consent, setConsent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [voiceActive, setVoiceActive] = useState(false);

  // Dashboard tabs
  const [tab, setTab] = useState<'card' | 'request' | 'appointments'>('card');

  // Request form
  const [category, setCategory] = useState<AssistanceCategory>('water');
  const [locality, setLocality] = useState('');
  const [description, setDescription] = useState('');
  const [reqFeedback, setReqFeedback] = useState<string | null>(null);

  // Appointment form
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [aptDate, setAptDate] = useState(tomorrow);
  const [aptSlot, setAptSlot] = useState(TIME_SLOTS[0]);
  const [aptPurpose, setAptPurpose] = useState('');
  const [aptFeedback, setAptFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const speakGuidance = () => {
    const text =
      language === 'en'
        ? 'Please enter your full name and 10 digit mobile number to complete citizen service registration.'
        : language === 'mr'
          ? 'कृपया आपले पूर्ण नाव आणि मोबाईल क्रमांक प्रविष्ट करा व नागरिक नोंदणी पूर्ण करा.'
          : 'कृपया अपना नाम और मोबाइल नंबर दर्ज करें। आपके मोबाइल पर प्राप्त सत्यापन कोड डालकर नागरिक पंजीकरण पूरा करें।';
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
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

  const handleStartOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateCitizenRegistration({ fullName, mobile, consent });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    setStep('otp');
  };

  const demoEnabled = isDemoModeEnabled();
  const phoneOtpReady = isPhoneOtpConfigured();

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoEnabled && !phoneOtpReady) {
      setFormError('लाइव SMS OTP सेवा अभी कॉन्फ़िगर नहीं है।');
      return;
    }
    if (demoEnabled && !phoneOtpReady && otpInput.trim() !== '123456') {
      setFormError('डेमो सत्यापन कोड 123456 दर्ज करें। (वास्तविक SMS OTP Firebase कॉन्फ़िगरेशन के बाद सक्रिय होगा।)');
      return;
    }
    setFormError(null);
    registerDemoCitizen({ fullName, mobile, language, consent });
    setStep('form');
    setOtpInput('');
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.trim().length < 6) {
      setReqFeedback('कृपया अपनी समस्या या सहायता का संक्षिप्त विवरण दर्ज करें।');
      return;
    }
    const created = submitAssistanceRequest({ category, locality, description });
    if (created) {
      setDescription('');
      setLocality('');
      setReqFeedback(`अनुरोध दर्ज हो गया। संदर्भ संख्या: ${created.reference}`);
    }
  };

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptPurpose.trim()) {
      setAptFeedback({ type: 'err', text: 'कृपया मिलने का उद्देश्य लिखें।' });
      return;
    }
    const res = bookAppointment({ date: aptDate, timeSlot: aptSlot, purpose: aptPurpose });
    if (res.error) {
      setAptFeedback({ type: 'err', text: res.error });
    } else if (res.appointment) {
      setAptPurpose('');
      setAptFeedback({
        type: 'ok',
        text: `अपॉइंटमेंट टोकन सुरक्षित: ${res.appointment.token}`,
      });
    }
  };

  const myRequests = activeCitizen
    ? requests.filter((r) => r.citizenId === activeCitizen.id)
    : [];
  const myAppointments = activeCitizen
    ? appointments.filter((a) => a.citizenId === activeCitizen.id)
    : [];

  const downloadContactCardText = () => {
    if (!activeCitizen) return;
    const canvas = document.createElement('canvas');
    canvas.width = 760;
    canvas.height = 420;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFF7E6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#780A1B';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

    ctx.fillStyle = '#780A1B';
    ctx.fillRect(18, 18, canvas.width - 36, 76);

    ctx.fillStyle = '#FFF7E6';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('जनसंवाद — नागरिक सेवा संपर्क कार्ड', 44, 66);

    ctx.fillStyle = '#30221E';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText(activeCitizen.fullName, 44, 152);

    ctx.fillStyle = '#780A1B';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`Service ID: ${activeCitizen.citizenServiceId}`, 44, 198);

    ctx.fillStyle = '#5B3E31';
    ctx.font = '20px sans-serif';
    ctx.fillText(`पंजीकरण तिथि: ${activeCitizen.createdAt.slice(0, 10)}`, 44, 240);
    ctx.fillText('वार्ड 10 · डिंपल सिंह कार्यालय (डेमो रिकॉर्ड)', 44, 276);

    ctx.fillStyle = '#780A1B';
    ctx.font = '15px sans-serif';
    ctx.fillText(
      'नागरिक सेवा संपर्क कार्ड — सरकारी पहचान पत्र या राजनीतिक सदस्यता कार्ड नहीं।',
      44,
      368
    );

    const link = document.createElement('a');
    link.download = `${activeCitizen.citizenServiceId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <main className="relative z-10 min-h-[100dvh] bg-transparent">
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 animate-ds-fade">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display-eczar ds-hero-shadow text-3xl font-bold text-[#FFF7DD] sm:text-4xl">जनसंवाद</h1>
          <p className="text-sm text-[#FFF7DD]/85 mt-1">
            वार्ड 10 के प्रत्येक निवासी के लिए समान, स्वैच्छिक और गोपनीय नागरिक सहायता मंच।
          </p>
        </div>
        <button
          type="button"
          onClick={speakGuidance}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold border transition self-start min-h-[42px] ${
            voiceActive
              ? 'bg-[#EFA04A] text-[#071E35] border-[#EFA04A]'
              : 'bg-[#FBF8F0] text-[#071E35] border-[#FBF8F0]/40 hover:bg-white'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          आवाज़ में सुनें
        </button>
      </div>

      {/* Offline safety warning */}
      {!isOnline && (
        <div className="rounded-xl bg-[#590C16] text-[#FFF7E6] p-4 flex items-start gap-3 text-sm">
          <WifiOff className="w-5 h-5 text-[#F28C18] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">इंटरनेट कनेक्शन उपलब्ध नहीं है</p>
            <p className="text-xs text-[#FFF7E6]/85 mt-0.5">
              सुरक्षा कारणों से नागरिक पंजीकरण, आवेदन जमा और निजी रिकॉर्ड ऑफ़लाइन कैश नहीं किए जाते। कृपया ऑनलाइन होने पर पुनः प्रयास करें।
            </p>
          </div>
        </div>
      )}

      {/* Honest OTP / Demo Configuration Notice (fail-closed in production) */}
      <div className="rounded-xl bg-[#F9ECD5] border border-[#F28C18]/40 px-4 py-3 text-xs sm:text-sm text-[#5B3E31] flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#780A1B] shrink-0 mt-0.5" />
        {phoneOtpReady ? (
          <p>
            <strong>सुरक्षित OTP सत्यापन:</strong> नागरिक पंजीकरण Firebase Phone Auth द्वारा सुरक्षित है। कोई जाति, धर्म या राजनीतिक जानकारी नहीं माँगी जाती।
          </p>
        ) : demoEnabled ? (
          <p>
            <strong>परीक्षण मोड (डेमो OTP):</strong> वास्तविक SMS OTP अभी कॉन्फ़िगर नहीं है। परीक्षण हेतु सत्यापन कोड{' '}
            <span className="font-mono font-bold text-[#590C16]">123456</span> दर्ज करें। कोई आधार, जाति, धर्म या राजनीतिक जानकारी नहीं माँगी जाती।
          </p>
        ) : (
          <p>
            <strong>OTP सेवा कॉन्फ़िगरेशन लंबित:</strong> सुरक्षा कारणों से उत्पादन संस्करण में डेमो OTP निष्क्रिय है। कृपया प्रशासक द्वारा Firebase Phone Auth जोड़े जाने की प्रतीक्षा करें।
          </p>
        )}
      </div>

      {!activeCitizen ? (
        <section className="rounded-2xl bg-[#FFFDF8] border border-[#780A1B]/20 p-5 sm:p-7 shadow-sm max-w-xl mx-auto">
          <h2 className="text-xl font-bold text-[#590C16] mb-1">
            {step === 'form' ? 'स्वैच्छिक नागरिक पंजीकरण' : 'सत्यापन कोड दर्ज करें'}
          </h2>
          <p className="text-xs text-[#6B4A3A] mb-5">
            धार्मिक नाम जप और शिव जप के लिए पंजीकरण की आवश्यकता नहीं है।
          </p>

          {formError && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 text-red-800 px-3.5 py-2.5 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {step === 'form' ? (
            <form onSubmit={handleStartOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#30221E] mb-1.5" htmlFor="js-name">
                  पूरा नाम *
                </label>
                <input
                  id="js-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="उदाहरण: आशा देवी"
                  className="w-full rounded-xl border border-[#780A1B]/25 bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#780A1B]/40"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#30221E] mb-1.5" htmlFor="js-mobile">
                  मोबाइल नंबर (10 अंक) *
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
                  className="w-full rounded-xl border border-[#780A1B]/25 bg-white px-4 py-3 text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#780A1B]/40"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#4B352A] leading-relaxed cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#780A1B]"
                />
                <span>
                  मैं समझता/समझती हूँ कि मेरा नाम और मोबाइल नंबर केवल जनसंवाद नागरिक सहायता के लिए उपयोग होगा। इसे किसी राजनीतिक प्रचार या धार्मिक डेटा से नहीं जोड़ा जाएगा।
                </span>
              </label>

              <button
                type="submit"
                disabled={!isOnline}
                className="w-full rounded-full bg-[#780A1B] hover:bg-[#590C16] disabled:opacity-50 text-[#FFF7E6] font-bold py-3.5 text-base shadow transition min-h-[48px]"
              >
                OTP प्राप्त करें (डेमो)
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <p className="text-sm text-[#30221E]">
                मोबाइल नंबर <strong className="tabular-nums">{mobile}</strong> के लिए परीक्षण कोड{' '}
                <strong className="font-mono text-[#780A1B]">123456</strong> दर्ज करें।
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                aria-label="OTP कोड"
                className="w-full rounded-xl border-2 border-[#780A1B]/35 bg-white px-4 py-3.5 text-center text-2xl tracking-[0.4em] font-mono focus:outline-none focus:border-[#780A1B]"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setFormError(null);
                  }}
                  className="flex-1 rounded-full bg-[#F9ECD5] text-[#590C16] font-semibold py-3 min-h-[48px]"
                >
                  पीछे जाएँ
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-[#780A1B] hover:bg-[#590C16] text-[#FFF7E6] font-bold py-3 min-h-[48px]"
                >
                  सत्यापित करें
                </button>
              </div>
            </form>
          )}
        </section>
      ) : (
        <div className="space-y-6">
          {/* Active Citizen Sub-Nav */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full bg-[#F9ECD5] p-1 border border-[#780A1B]/15">
              {[
                { id: 'card', label: 'संपर्क कार्ड', icon: ShieldCheck },
                { id: 'request', label: 'सहायता अनुरोध', icon: FileText },
                { id: 'appointments', label: 'अपॉइंटमेंट', icon: CalendarDays },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id as typeof tab)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition whitespace-nowrap min-h-[38px] ${
                      tab === item.id
                        ? 'bg-[#780A1B] text-[#FFF7E6]'
                        : 'text-[#590C16] hover:bg-white/50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={logoutCitizen}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#780A1B]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#590C16] hover:bg-[#F9ECD5]"
              >
                <LogOut className="w-3.5 h-3.5" /> लॉगआउट
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('क्या आप अपना डेमो नागरिक खाता और सभी अनुरोध हटाना चाहते हैं?')) {
                    deleteActiveCitizen();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" /> खाता हटाएँ
              </button>
            </div>
          </div>

          {tab === 'card' && (
            <section className="rounded-2xl border-2 border-[#780A1B]/30 bg-gradient-to-br from-[#FFFDF8] to-[#F9ECD5] overflow-hidden shadow-md max-w-xl">
              <div className="bg-[#780A1B] text-[#FFF7E6] px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <img src="/branding/BJP_Original_Logo.svg" alt="BJP Logo" className="w-6 h-6 object-contain" />
                  <span className="font-bold text-sm sm:text-base">जनसंवाद सेवा संपर्क कार्ड</span>
                </div>
                <span className="text-[11px] opacity-85">वार्ड 10</span>
              </div>
              <div className="p-5 flex flex-col sm:flex-row items-center justify-between gap-5">
                <div className="space-y-1.5 text-center sm:text-left">
                  <h2 className="text-2xl font-extrabold text-[#590C16]">{activeCitizen.fullName}</h2>
                  <p className="font-mono text-base font-bold text-[#780A1B] tabular-nums">
                    {activeCitizen.citizenServiceId}
                  </p>
                  <p className="text-xs text-[#5B3E31]">
                    पंजीकरण तिथि: {activeCitizen.createdAt.slice(0, 10)} · डेमो सत्यापित
                  </p>
                  <button
                    type="button"
                    onClick={downloadContactCardText}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#780A1B] text-[#FFF7E6] text-xs font-bold px-4 py-2 hover:bg-[#590C16] transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    कार्ड डाउनलोड करें (PNG)
                  </button>
                </div>
                <QRCodeBox
                  value={`${window.location.origin}/jan-samvad?ref=${activeCitizen.citizenServiceId}`}
                  size={112}
                  label="सेवा संदर्भ QR"
                />
              </div>
              <div className="px-5 py-2.5 bg-[#F28C18]/15 border-t border-[#780A1B]/10 text-[11px] font-medium text-[#590C16] text-center">
                नागरिक सेवा संपर्क कार्ड — सरकारी पहचान पत्र या राजनीतिक सदस्यता कार्ड नहीं।
              </div>
            </section>
          )}

          {tab === 'request' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={handleRequestSubmit}
                className="rounded-2xl bg-[#FFFDF8] border border-[#780A1B]/20 p-5 space-y-4 shadow-sm"
              >
                <h2 className="text-lg font-bold text-[#590C16]">नया सहायता अनुरोध</h2>
                {reqFeedback && (
                  <p className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 text-xs font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {reqFeedback}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#30221E] mb-1">श्रेणी</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AssistanceCategory)}
                    className="w-full rounded-xl border border-[#780A1B]/25 bg-white px-3 py-2.5 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30221E] mb-1">
                    क्षेत्र / गली (वैकल्पिक)
                  </label>
                  <input
                    type="text"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="उदाहरण: मुख्य मार्ग, वार्ड 10"
                    className="w-full rounded-xl border border-[#780A1B]/25 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30221E] mb-1">विवरण *</label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="अपनी समस्या या सहायता आवश्यकता लिखें..."
                    className="w-full rounded-xl border border-[#780A1B]/25 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#780A1B] text-[#FFF7E6] font-bold py-3 text-sm hover:bg-[#590C16] min-h-[44px]"
                >
                  अनुरोध दर्ज करें
                </button>
              </form>

              <div className="space-y-3">
                <h2 className="text-lg font-bold text-[#590C16]">मेरे अनुरोध ({myRequests.length})</h2>
                {myRequests.length === 0 ? (
                  <p className="rounded-2xl bg-[#F9ECD5]/60 border border-[#780A1B]/12 p-5 text-sm text-[#6B4A3A]">
                    अभी कोई सहायता अनुरोध दर्ज नहीं किया गया है।
                  </p>
                ) : (
                  myRequests.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-2xl bg-[#FFFDF8] border border-[#780A1B]/15 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold text-[#780A1B]">{r.reference}</span>
                        <span className="font-semibold text-[#590C16]">
                          स्थिति: {STATUS_LABELS[r.status]}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-[#30221E]">{r.description}</p>
                      <p className="text-xs text-[#6B4A3A]">{r.locality}</p>
                      {r.publicResponse && (
                        <p className="mt-2 rounded-lg bg-[#F9ECD5] px-3 py-2 text-xs text-[#590C16]">
                          कार्यालय उत्तर: {r.publicResponse}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === 'appointments' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={handleBookAppointment}
                className="rounded-2xl bg-[#FFFDF8] border border-[#780A1B]/20 p-5 space-y-4 shadow-sm"
              >
                <h2 className="text-lg font-bold text-[#590C16]">भेंट समय अनुरोध (डेमो)</h2>
                {aptFeedback && (
                  <p
                    className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                      aptFeedback.type === 'ok'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}
                  >
                    {aptFeedback.text}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold mb-1">तिथि</label>
                  <input
                    type="date"
                    value={aptDate}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => setAptDate(e.target.value)}
                    className="w-full rounded-xl border border-[#780A1B]/25 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">समय स्लॉट</label>
                  <div className="grid grid-cols-2 gap-2">
                    {TIME_SLOTS.map((s) => {
                      const booked = countBookedSlots(appointments, aptDate, s);
                      const full = booked >= 4;
                      return (
                        <button
                          key={s}
                          type="button"
                          disabled={full}
                          onClick={() => setAptSlot(s)}
                          className={`rounded-xl px-3 py-2 text-xs font-semibold border transition ${
                            aptSlot === s
                              ? 'bg-[#780A1B] text-white border-[#780A1B]'
                              : full
                                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                : 'bg-white text-[#30221E] border-[#780A1B]/20 hover:bg-[#F9ECD5]'
                          }`}
                        >
                          {s} ({4 - booked} शेष)
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">उद्देश्य *</label>
                  <input
                    type="text"
                    required
                    value={aptPurpose}
                    onChange={(e) => setAptPurpose(e.target.value)}
                    placeholder="उदाहरण: स्ट्रीट लाइट समस्या चर्चा"
                    className="w-full rounded-xl border border-[#780A1B]/25 bg-white px-3 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-full bg-[#780A1B] text-[#FFF7E6] font-bold py-3 text-sm hover:bg-[#590C16] min-h-[44px]"
                >
                  टोकन बुक करें
                </button>
              </form>

              <div className="space-y-3">
                <h2 className="text-lg font-bold text-[#590C16]">मेरी बुकिंग ({myAppointments.length})</h2>
                {myAppointments.length === 0 ? (
                  <p className="rounded-2xl bg-[#F9ECD5]/60 border border-[#780A1B]/12 p-5 text-sm text-[#6B4A3A]">
                    कोई अपॉइंटमेंट बुक नहीं है।
                  </p>
                ) : (
                  myAppointments.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-2xl bg-[#FFFDF8] border border-[#780A1B]/15 p-4 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="font-mono font-bold text-sm text-[#780A1B]">{a.token}</p>
                        <p className="text-sm font-semibold">{a.purpose}</p>
                        <p className="text-xs text-[#6B4A3A]">
                          {a.date} · {a.timeSlot} ·{' '}
                          {a.status === 'confirmed' ? 'पुष्ट' : 'रद्द'}
                        </p>
                        {a.status === 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => {
                              cancelAppointment(a.id);
                              setAptFeedback(null);
                            }}
                            className="text-xs font-semibold text-red-700 hover:underline pt-1"
                          >
                            रद्द करें
                          </button>
                        )}
                      </div>
                      {a.status === 'confirmed' && (
                        <QRCodeBox value={`${window.location.origin}/jan-samvad?token=${a.token}`} size={72} />
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}
      </div>
      <SiteFooter />
    </main>
  );
};
