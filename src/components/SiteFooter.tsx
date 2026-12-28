import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Mail, MapPin, PhoneCall, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TrishulIcon } from './ShivIcons';

export const SiteFooter: React.FC = () => {
  const { language } = useApp();

  const t = {
    hi: {
      name: 'डिंपल सिंह',
      role: 'नगरसेविका · वार्ड 10 · भाजपा',
      about: 'वार्ड 10 के सभी निवासियों के लिए नागरिक सहायता, जनसंवाद और निजी शिव जप साधना का एकीकृत डिजिटल मंच।',
      quickLinks: 'मुख्य अनुभाग',
      services: 'सेवाएँ एवं साधना',
      privacyTitle: 'निजता व पृथक्करण',
      privacyBody: 'नागरिक सेवाएँ सभी निवासियों के लिए समान रूप से खुली हैं। जनसंवाद और निजी शिव जप डेटा पूर्णतः पृथक रहते हैं।',
      home: 'होम',
      janSamvad: 'जनसंवाद',
      shivJap: 'शिव जप',
      gallery: 'गैलरी',
      startJap: 'जप शुरू करें',
      myJap: 'मेरा जप',
      knowledge: 'शिव ज्ञान एवं पाठ',
      admin: 'प्रशासन पोर्टल',
      office: 'वार्ड 10 जनसंपर्क कार्यालय',
      officeNote: 'भेंट समय एवं सहायता अनुरोध जनसंवाद पोर्टल से दर्ज करें।',
      rights: '© 2026 डिंपल सिंह · वार्ड 10 · भारतीय जनता पार्टी। सर्वाधिकार सुरक्षित।',
    },
    mr: {
      name: 'डिंपल सिंह',
      role: 'नगरसेविका · प्रभाग 10 · भाजप',
      about: 'प्रभाग 10 मधील सर्व रहिवाशांसाठी नागरिक सहाय्य, जनसंवाद आणि खाजगी शिव जप साधनेचे एकत्रित डिजिटल व्यासपीठ.',
      quickLinks: 'मुख्य विभाग',
      services: 'सेवा आणि साधना',
      privacyTitle: 'गोपनीयता व विलगीकरण',
      privacyBody: 'नागरिक सेवा सर्व रहिवाशांसाठी समान आहेत. जनसंवाद आणि खाजगी शिव जप डेटा पूर्णपणे वेगळा ठेवला जातो.',
      home: 'मुख्यपृष्ठ',
      janSamvad: 'जनसंवाद',
      shivJap: 'शिव जप',
      gallery: 'गॅलरी',
      startJap: 'जप सुरू करा',
      myJap: 'माझा जप',
      knowledge: 'शिव ज्ञान व पाठ',
      admin: 'प्रशासन पोर्टल',
      office: 'प्रभाग 10 जनसंपर्क कार्यालय',
      officeNote: 'भेटीची वेळ व सहाय्य विनंती जनसंवाद पोर्टलवर नोंदवा.',
      rights: '© 2026 डिंपल सिंह · प्रभाग 10 · भारतीय जनता पार्टी. सर्व हक्क राखीव.',
    },
    en: {
      name: 'Dimple Singh',
      role: 'Nagarsevak · Ward 10 · BJP',
      about: 'Unified civic assistance, Jan Samvad, and private Shiv Jap devotional platform for the residents of Ward 10.',
      quickLinks: 'Quick Links',
      services: 'Civic & Devotional',
      privacyTitle: 'Privacy & Separation',
      privacyBody: 'Civic services are equally open to every resident. Jan Samvad records and private Shiv Jap data remain strictly separated.',
      home: 'Home',
      janSamvad: 'Jan Samvad',
      shivJap: 'Shiv Jap',
      gallery: 'Gallery',
      startJap: 'Start Jap',
      myJap: 'My Jap',
      knowledge: 'Shiv Knowledge',
      admin: 'Admin Portal',
      office: 'Ward 10 Public Office',
      officeNote: 'Submit assistance requests or meeting appointments through Jan Samvad.',
      rights: '© 2026 Dimple Singh · Ward 10 · Bharatiya Janata Party. All rights reserved.',
    },
  }[language];

  return (
    <footer className="relative z-10 mt-10 border-t border-[#FFF7DD]/18 bg-[#071E35]/95 text-[#FFF7DD]">
      <div className="h-[3px] w-full bg-gradient-to-r from-[#751D2E] via-[#EFA04A] to-[#751D2E]" />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-3 focus-visible:outline-[#EFA04A]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FBF8F0] p-1.5 shadow-md">
                <img
                  src="/branding/BJP_Original_Logo.svg"
                  alt="BJP Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="font-display-eczar text-xl font-bold leading-tight text-[#FFF7DD]">
                  {t.name}
                </p>
                <p className="text-xs font-semibold text-[#EFA04A]">{t.role}</p>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#FFF7DD]/80">{t.about}</p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-[#EFA04A] uppercase">
              {t.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="inline-flex min-h-[36px] items-center text-[#FFF7DD]/85 transition hover:text-[#EFA04A]">
                  {t.home}
                </Link>
              </li>
              <li>
                <Link to="/jan-samvad" className="inline-flex min-h-[36px] items-center gap-2 text-[#FFF7DD]/85 transition hover:text-[#EFA04A]">
                  <Users className="h-3.5 w-3.5 text-[#EFA04A]/80" />
                  {t.janSamvad}
                </Link>
              </li>
              <li>
                <Link to="/shiv-jap" className="inline-flex min-h-[36px] items-center gap-2 text-[#FFF7DD]/85 transition hover:text-[#EFA04A]">
                  <TrishulIcon className="h-3.5 w-3.5 text-[#EFA04A]/80" />
                  {t.shivJap}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="inline-flex min-h-[36px] items-center text-[#FFF7DD]/85 transition hover:text-[#EFA04A]">
                  {t.gallery}
                </Link>
              </li>
            </ul>
          </div>

          {/* Devotional & Support */}
          <div>
            <h3 className="mb-3 text-xs font-bold tracking-wider text-[#EFA04A] uppercase">
              {t.services}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/shiv-jap/jap" className="inline-flex min-h-[36px] items-center text-[#FFF7DD]/85 transition hover:text-[#EFA04A]">
                  {t.startJap}
                </Link>
              </li>
              <li>
                <Link to="/shiv-jap/my-jap" className="inline-flex min-h-[36px] items-center text-[#FFF7DD]/85 transition hover:text-[#EFA04A]">
                  {t.myJap}
                </Link>
              </li>
              <li>
                <Link to="/shiv-jap/knowledge" className="inline-flex min-h-[36px] items-center text-[#FFF7DD]/85 transition hover:text-[#EFA04A]">
                  {t.knowledge}
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex min-h-[36px] items-center gap-2 text-[#FFF7DD]/75 transition hover:text-[#EFA04A]"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#BFA16C]" />
                  {t.admin}
                </Link>
              </li>
            </ul>
          </div>

          {/* Office & Privacy */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-[#EFA04A] uppercase">
              {t.office}
            </h3>
            <div className="space-y-2 text-sm text-[#FFF7DD]/80">
              <p className="flex items-start gap-2">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#EFA04A]" />
                <span>{t.role}</span>
              </p>
              <p className="flex items-start gap-2">
                <PhoneCall className="mt-1 h-4 w-4 shrink-0 text-[#EFA04A]" />
                <span>{t.officeNote}</span>
              </p>
            </div>
            <div className="rounded-xl border border-[#FFF7DD]/12 bg-[#FFF7DD]/6 p-3">
              <p className="text-xs font-bold text-[#EFA04A]">{t.privacyTitle}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#FFF7DD]/75">{t.privacyBody}</p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Strip */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#FFF7DD]/12 pt-5 text-xs text-[#FFF7DD]/70 sm:flex-row sm:items-center">
          <p>{t.rights}</p>
          <div className="flex items-center gap-4">
            <Link to="/jan-samvad" className="inline-flex items-center gap-1.5 hover:text-[#EFA04A]">
              <Mail className="h-3.5 w-3.5" />
              {t.janSamvad}
            </Link>
            <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-[#EFA04A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
