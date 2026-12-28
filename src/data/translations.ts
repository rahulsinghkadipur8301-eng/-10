import type { Language } from './content';

export interface UiCopyShape {
  brandName: string;
  brandSub: string;
  roleKicker: string;
  wardLabel: string;
  rotatorLine1: string;
  rotatorLine2: string;
  navHome: string;
  navJanSamvad: string;
  navShivJap: string;
  navGallery: string;
  janSamvadTitle: string;
  janSamvadDesc: string;
  janSamvadHeroNote: string;
  janSamvadCta: string;
  shivJapTitle: string;
  shivJapDesc: string;
  openKnowledge: string;
  startNaamJap: string;
  galleryTitle: string;
  gallerySub: string;
  viewAllGallery: string;
  installApp: string;
  installSub: string;
  offlineBadge: string;
  updateReady: string;
  updateNow: string;
  pauseWall: string;
  playWall: string;
  japNavHome: string;
  japNavJap: string;
  japNavMy: string;
  japNavKnowledge: string;
  japNavTop10: string;
  todayJap: string;
  totalJap: string;
  completedMalasLabel: string;
  allMantrasTotalLabel: string;
  recordMala: string;
  tapToChant: string;
  back: string;
  privacyNote: string;
  publicNoticesTitle: string;
  footerRights: string;
  galleryFilterAll: string;
  galleryFilterPersonal: string;
  galleryFilterDevotional: string;
  illustrativeTag: string;
  firstTimeSheetTitle: string;
  firstTimeSheetSub: string;
  firstTimeNameLabel: string;
  firstTimePhoneLabel: string;
  firstTimeStart: string;
  firstTimeGuest: string;
  firstTimeOfflineNote: string;
  syncLabels: Record<
    'local-only' | 'offline-saved' | 'syncing' | 'pending-sync' | 'cloud-synced',
    string
  >;
  galleryItems: Record<string, { title: string; caption: string; alt: string }>;
  portraitAlt: string;
}

export const UI_COPY: Record<Language, UiCopyShape> = {
  hi: {
    brandName: 'डिंपल सिंह',
    brandSub: 'वार्ड 10 · नगरसेविका',
    roleKicker: 'नगरसेविका',
    wardLabel: 'वार्ड 10 · भाजपा',
    rotatorLine1: 'नागरिक सहायता',
    rotatorLine2: 'शिव जप एवं शिव ज्ञान',
    navHome: 'होम',
    navJanSamvad: 'जनसंवाद',
    navShivJap: 'शिव जप',
    navGallery: 'गैलरी',
    janSamvadTitle: 'जनसंवाद',
    janSamvadDesc: 'नागरिक सहायता, स्थानीय शिकायत एवं भेंट समय का अनुरोध।',
    janSamvadHeroNote: 'स्थानीय समस्या और भेंट का अनुरोध',
    janSamvadCta: 'सहायता अनुरोध',
    shivJapTitle: 'शिव जप',
    shivJapDesc: '108 मनकों की रुद्राक्ष माला, मंत्र जप और शिव ज्ञान पुस्तकालय।',
    openKnowledge: 'शिव ज्ञान',
    startNaamJap: 'जप शुरू करें',
    galleryTitle: 'गैलरी',
    gallerySub: 'वार्ड 10 के मूल छायाचित्र एवं प्रतीकात्मक भक्ति चित्रण',
    viewAllGallery: 'सभी देखें',
    installApp: 'ऐप डाउनलोड करें',
    installSub: 'डिंपल सिंह ऐप अपने मोबाइल होम स्क्रीन पर जोड़ें।',
    offlineBadge: 'ऑफ़लाइन मोड — कैश सामग्री एवं नाम जप उपलब्ध',
    updateReady: 'नया संस्करण उपलब्ध है',
    updateNow: 'अपडेट करें',
    pauseWall: 'चित्र रोकें',
    playWall: 'चित्र चलाएँ',
    japNavHome: 'शिव जप',
    japNavJap: 'जप करें',
    japNavMy: 'मेरा जप',
    japNavKnowledge: 'शिव ज्ञान',
    japNavTop10: 'शीर्ष 10',
    todayJap: 'आज का जप',
    totalJap: 'कुल जप',
    completedMalasLabel: 'पूर्ण मालाएँ',
    allMantrasTotalLabel: 'सभी मंत्रों का कुल योग',
    recordMala: 'माला दर्ज करें',
    tapToChant: 'जप करें',
    back: 'वापस',
    privacyNote: 'नागरिक सेवाएँ सभी निवासियों के लिए समान रूप से उपलब्ध हैं। धार्मिक व नागरिक डेटा पूर्णतः पृथक रखे जाते हैं।',
    publicNoticesTitle: 'सार्वजनिक सूचनाएँ',
    footerRights: 'डिंपल सिंह · वार्ड 10 · भाजपा',
    galleryFilterAll: 'सभी',
    galleryFilterPersonal: 'वार्ड 10 छायाचित्र',
    galleryFilterDevotional: 'भक्ति चित्रण',
    illustrativeTag: 'प्रतीकात्मक कला',
    firstTimeSheetTitle: 'अपनी साधना सहेजें',
    firstTimeSheetSub: 'पहला नाम और मोबाइल नंबर पूरी तरह वैकल्पिक (असत्यापित) हैं।',
    firstTimeNameLabel: 'पहला नाम (वैकल्पिक)',
    firstTimePhoneLabel: 'मोबाइल नंबर (+91, वैकल्पिक व असत्यापित)',
    firstTimeStart: 'जप शुरू करें',
    firstTimeGuest: 'बिना पंजीकरण जप करें',
    firstTimeOfflineNote: 'आपका जप और संपर्क जानकारी निजी रूप से इस डिवाइस पर सुरक्षित रहती है। कोई OTP आवश्यक नहीं है।',
    syncLabels: {
      'local-only': 'डिवाइस पर सुरक्षित',
      'offline-saved': 'ऑफ़लाइन — डिवाइस पर सुरक्षित',
      syncing: 'सिंक हो रहा है',
      'pending-sync': 'सिंक लंबित',
      'cloud-synced': 'सिंक पूरा',
    },
    portraitAlt: 'डिंपल सिंह, वार्ड 10 · भाजपा — नमस्ते मुद्रा में मूल छायाचित्र',
    galleryItems: {
      'g-group': {
        title: 'नागरिक भेंट एवं संवाद',
        caption: 'वार्ड 10 में नागरिकों और प्रतिनिधियों के साथ सामूहिक भेंट (मूल छायाचित्र)।',
        alt: 'डिंपल सिंह नागरिकों एवं जनप्रतिनिधियों के साथ सामूहिक भेंट',
      },
      'g-raksha': {
        title: 'रक्षाबंधन सामुदायिक उत्सव',
        caption: 'बहनों और स्थानीय परिवारों के साथ रक्षाबंधन कार्यक्रम (मूल छायाचित्र)।',
        alt: 'वार्ड 10 में रक्षाबंधन सामुदायिक उत्सव',
      },
      'g-welcome': {
        title: 'सांस्कृतिक स्वागत समारोह',
        caption: 'स्थानीय कार्यक्रम के दौरान पारंपरिक तिलक एवं स्वागत (मूल छायाचित्र)।',
        alt: 'स्थानीय कार्यक्रम में पारंपरिक तिलक एवं स्वागत समारोह',
      },
      'g-temple': {
        title: 'शिव मंदिर दर्शन (प्रतीकात्मक कला)',
        caption: 'ध्यान और नाम जप के लिए प्रतीकात्मक चित्रण।',
        alt: 'शिवलिंग और दीपक का प्रतीकात्मक भक्ति चित्रण',
      },
      'g-radha': {
        title: 'श्री राधा-कृष्ण (प्रतीकात्मक कला)',
        caption: 'राधे राधे नाम जप थीम हेतु प्रतीकात्मक चित्रण।',
        alt: 'राधे राधे भक्ति थीम प्रतीकात्मक कला',
      },
      'g-ram': {
        title: 'श्री सीताराम (प्रतीकात्मक कला)',
        caption: 'सीता राम नाम जप थीम हेतु प्रतीकात्मक चित्रण।',
        alt: 'सीता राम भक्ति थीम प्रतीकात्मक कला',
      },
    },
  },
  mr: {
    brandName: 'डिंपल सिंह',
    brandSub: 'प्रभाग 10 · नगरसेविका',
    roleKicker: 'नगरसेविका',
    wardLabel: 'प्रभाग क्र. 10 · भाजप',
    rotatorLine1: 'नागरिक सेवा',
    rotatorLine2: 'शिव जप आणि शिव ज्ञान',
    navHome: 'होम',
    navJanSamvad: 'जनसंवाद',
    navShivJap: 'शिव जप',
    navGallery: 'गॅलरी',
    janSamvadTitle: 'जनसंवाद',
    janSamvadDesc: 'नागरिक सहाय्य, स्थानिक तक्रारी व भेटीची विनंती.',
    janSamvadHeroNote: 'स्थानिक समस्या आणि भेटीची विनंती',
    janSamvadCta: 'सहाय्य विनंती',
    shivJapTitle: 'शिव जप',
    shivJapDesc: '108 मण्यांची रुद्राक्ष माळ, मंत्र जप आणि शिव ज्ञान ग्रंथालय.',
    openKnowledge: 'शिव ज्ञान',
    startNaamJap: 'जप सुरू करा',
    galleryTitle: 'गॅलरी',
    gallerySub: 'प्रभाग 10 ची मूळ छायाचित्रे व प्रतीकात्मक भक्तिचित्रे',
    viewAllGallery: 'सर्व पहा',
    installApp: 'ॲप डाउनलोड करा',
    installSub: 'डिंपल सिंह ॲप तुमच्या मोबाईल होम स्क्रीनवर जोडा.',
    offlineBadge: 'ऑफलाइन मोड — जतन माहिती व नाम जप उपलब्ध',
    updateReady: 'नवीन आवृत्ती उपलब्ध आहे',
    updateNow: 'अपडेट करा',
    pauseWall: 'चित्र थांबवा',
    playWall: 'चित्र सुरू करा',
    japNavHome: 'शिव जप',
    japNavJap: 'जप करा',
    japNavMy: 'माझा जप',
    japNavKnowledge: 'शिव ज्ञान',
    japNavTop10: 'शीर्ष 10',
    todayJap: 'आजचा जप',
    totalJap: 'एकूण जप',
    completedMalasLabel: 'पूर्ण माळा',
    allMantrasTotalLabel: 'सर्व मंत्रांची एकूण बेरीज',
    recordMala: 'माळ नोंदवा',
    tapToChant: 'जप करा',
    back: 'मागे',
    privacyNote: 'नागरिक सेवा सर्व रहिवाशांसाठी समान आहेत. धार्मिक व नागरिक माहिती पूर्णपणे वेगळी ठेवली जाते.',
    publicNoticesTitle: 'सार्वजनिक सूचना',
    footerRights: 'डिंपल सिंह · प्रभाग 10 · भाजप',
    galleryFilterAll: 'सर्व',
    galleryFilterPersonal: 'प्रभाग 10 छायाचित्रे',
    galleryFilterDevotional: 'भक्तिचित्रे',
    illustrativeTag: 'प्रतीकात्मक कला',
    firstTimeSheetTitle: 'तुमची साधना जतन करा',
    firstTimeSheetSub: 'पहिले नाव आणि मोबाईल नंबर पूर्णपणे ऐच्छिक (असत्यापित) आहेत.',
    firstTimeNameLabel: 'पहिले नाव (ऐच्छिक)',
    firstTimePhoneLabel: 'मोबाईल नंबर (+91, ऐच्छिक व असत्यापित)',
    firstTimeStart: 'जप सुरू करा',
    firstTimeGuest: 'नोंदणीशिवाय जप करा',
    firstTimeOfflineNote: 'तुमचा जप आणि संपर्क माहिती या डिव्हाइसवर खाजगीरीत्या सुरक्षित राहते. कोणत्याही OTP ची गरज नाही.',
    syncLabels: {
      'local-only': 'डिव्हाइसवर सुरक्षित',
      'offline-saved': 'ऑफलाइन — डिव्हाइसवर सुरक्षित',
      syncing: 'सिंक होत आहे',
      'pending-sync': 'सिंक प्रलंबित',
      'cloud-synced': 'सिंक पूर्ण',
    },
    portraitAlt: 'डिंपल सिंह, प्रभाग 10 · भाजप — नमस्ते मुद्रेतील मूळ छायाचित्र',
    galleryItems: {
      'g-group': {
        title: 'नागरिक भेट व संवाद',
        caption: 'प्रभाग 10 मध्ये नागरिक व प्रतिनिधींसह सामूहिक भेट (मूळ छायाचित्र).',
        alt: 'डिंपल सिंह नागरिक व प्रतिनिधींसोबत सामूहिक भेट',
      },
      'g-raksha': {
        title: 'रक्षाबंधन सामुदायिक उत्सव',
        caption: 'भगिनी व स्थानिक कुटुंबांसह रक्षाबंधन कार्यक्रम (मूळ छायाचित्र).',
        alt: 'प्रभाग 10 मधील रक्षाबंधन कार्यक्रम',
      },
      'g-welcome': {
        title: 'सांस्कृतिक स्वागत समारंभ',
        caption: 'स्थानिक कार्यक्रमातील पारंपरिक टिळा व स्वागत (मूळ छायाचित्र).',
        alt: 'स्थानिक कार्यक्रमातील पारंपरिक स्वागत समारंभ',
      },
      'g-temple': {
        title: 'शिव मंदिर दर्शन (प्रतीकात्मक कला)',
        caption: 'ध्यान व नाम जपासाठी प्रतीकात्मक चित्रण.',
        alt: 'शिवलिंग आणि दिव्याचे प्रतीकात्मक चित्रण',
      },
      'g-radha': {
        title: 'श्री राधा-कृष्ण (प्रतीकात्मक कला)',
        caption: 'राधे राधे नाम जप थीमसाठी प्रतीकात्मक चित्रण.',
        alt: 'राधे राधे प्रतीकात्मक कला',
      },
      'g-ram': {
        title: 'श्री सीताराम (प्रतीकात्मक कला)',
        caption: 'सीता राम नाम जप थीमसाठी प्रतीकात्मक चित्रण.',
        alt: 'सीता राम प्रतीकात्मक कला',
      },
    },
  },
  en: {
    brandName: 'Dimple Singh',
    brandSub: 'Ward 10 · Nagarsevak',
    roleKicker: 'Nagarsevak',
    wardLabel: 'Ward 10 · BJP',
    rotatorLine1: 'Citizen Help',
    rotatorLine2: 'Shiv Jap & Knowledge',
    navHome: 'Home',
    navJanSamvad: 'Jan Samvad',
    navShivJap: 'Shiv Jap',
    navGallery: 'Gallery',
    janSamvadTitle: 'Jan Samvad',
    janSamvadDesc: 'Citizen assistance, local requests, and appointment booking.',
    janSamvadHeroNote: 'Local issues and meeting requests',
    janSamvadCta: 'Request Help',
    shivJapTitle: 'Shiv Jap',
    shivJapDesc: '108-bead Rudraksha mala, mantra chanting, and sacred Shiv knowledge.',
    openKnowledge: 'Shiv Knowledge',
    startNaamJap: 'Start Jap',
    galleryTitle: 'Gallery',
    gallerySub: 'Original Ward 10 photographs and illustrative devotional artwork',
    viewAllGallery: 'View All',
    installApp: 'Install App',
    installSub: 'Add the Dimple Singh app to your home screen.',
    offlineBadge: 'Offline Mode — Cached content & Naam Jap available',
    updateReady: 'New update available',
    updateNow: 'Update',
    pauseWall: 'Pause wall',
    playWall: 'Play wall',
    japNavHome: 'Shiv Jap',
    japNavJap: 'Chant',
    japNavMy: 'My Jap',
    japNavKnowledge: 'Knowledge',
    japNavTop10: 'Top 10',
    todayJap: "Today's Jap",
    totalJap: 'Total Jap',
    completedMalasLabel: 'Completed Malas',
    allMantrasTotalLabel: 'All Mantras Combined',
    recordMala: 'Record Mala',
    tapToChant: 'Chant',
    back: 'Back',
    privacyNote: 'Citizen services are equally open to every resident. Devotional and civic records remain strictly separated.',
    publicNoticesTitle: 'Public Notices',
    footerRights: 'Dimple Singh · Ward 10 · BJP',
    galleryFilterAll: 'All',
    galleryFilterPersonal: 'Ward 10 Photos',
    galleryFilterDevotional: 'Devotional Art',
    illustrativeTag: 'Illustrative Art',
    firstTimeSheetTitle: 'Save Your Practice',
    firstTimeSheetSub: 'First name and mobile number are completely optional and unverified.',
    firstTimeNameLabel: 'First name (optional)',
    firstTimePhoneLabel: 'Mobile number (+91, optional & unverified)',
    firstTimeStart: 'Start Jap',
    firstTimeGuest: 'Start Without Registration',
    firstTimeOfflineNote: 'Your Jap progress and contact details stay private on this device. No OTP is required.',
    syncLabels: {
      'local-only': 'Saved on device',
      'offline-saved': 'Offline — Saved on device',
      syncing: 'Syncing...',
      'pending-sync': 'Sync pending',
      'cloud-synced': 'Sync complete',
    },
    portraitAlt: 'Dimple Singh, Ward 10 · BJP — Original Namaste portrait photograph',
    galleryItems: {
      'g-group': {
        title: 'Citizen Meeting & Dialogue',
        caption: 'Group meeting with Ward 10 residents and representatives (original photograph).',
        alt: 'Dimple Singh meeting with Ward 10 citizens',
      },
      'g-raksha': {
        title: 'Raksha Bandhan Community Celebration',
        caption: 'Raksha Bandhan programme with local sisters and families (original photograph).',
        alt: 'Raksha Bandhan community event in Ward 10',
      },
      'g-welcome': {
        title: 'Cultural Welcome Ceremony',
        caption: 'Traditional tilak and welcome during a community programme (original photograph).',
        alt: 'Traditional welcome ceremony in Ward 10',
      },
      'g-temple': {
        title: 'Shiva Temple Darshan (Illustrative Art)',
        caption: 'Illustrative devotional artwork for meditation and Naam Jap.',
        alt: 'Illustrative artwork of a Shivling and oil lamp',
      },
      'g-radha': {
        title: 'Shri Radha-Krishna (Illustrative Art)',
        caption: 'Illustrative artwork for the Radhe Radhe chanting theme.',
        alt: 'Illustrative Radhe Radhe devotional artwork',
      },
      'g-ram': {
        title: 'Shri Sita-Ram (Illustrative Art)',
        caption: 'Illustrative artwork for the Sita Ram chanting theme.',
        alt: 'Illustrative Sita Ram devotional artwork',
      },
    },
  },
};
