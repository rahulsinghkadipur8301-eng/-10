import type { Language } from './content';

export interface UiCopyShape {
  brandName: string;
  brandSub: string;
  navHome: string;
  navJanSamvad: string;
  navShivCharcha: string;
  navGallery: string;
  janSamvadTitle: string;
  janSamvadDesc: string;
  janSamvadCta: string;
  shivCharchaTitle: string;
  shivCharchaDesc: string;
  openPuja: string;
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
  japNavJap: string;
  japNavPuja: string;
  japNavMy: string;
  japNavTop10: string;
  japNavKnowledge: string;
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
    brandSub: 'वार्ड 10 · भाजपा',
    navHome: 'होम',
    navJanSamvad: 'जनसंवाद',
    navShivCharcha: 'शिव चर्चा',
    navGallery: 'गैलरी',
    janSamvadTitle: 'जनसंवाद',
    janSamvadDesc: 'नागरिक पंजीकरण, शिकायत एवं सहायता अनुरोध व भेंट समय बुकिंग।',
    janSamvadCta: 'नागरिक सहायता',
    shivCharchaTitle: 'शिव चर्चा',
    shivCharchaDesc: '108 मनका रुद्राक्ष नाम जप, 3D जल अभिषेक पूजा एवं शिव ज्ञान पुस्तकालय।',
    openPuja: '3D पूजा एवं अभिषेक',
    openKnowledge: 'शिव ज्ञान एवं पाठ',
    startNaamJap: 'नाम जप शुरू करें',
    galleryTitle: 'गैलरी',
    gallerySub: 'वार्ड 10 के मूल छायाचित्र एवं प्रतीकात्मक भक्ति चित्रण',
    viewAllGallery: 'सभी देखें',
    installApp: 'ऐप डाउनलोड करें',
    installSub: 'डिंपल सिंह ऐप अपने मोबाइल में जोड़ें।',
    offlineBadge: 'ऑफ़लाइन मोड — कैश सामग्री एवं नाम जप उपलब्ध',
    updateReady: 'नया संस्करण उपलब्ध है',
    updateNow: 'अपडेट करें',
    japNavJap: 'जप',
    japNavPuja: 'पूजा',
    japNavMy: 'मेरा जप',
    japNavTop10: 'शीर्ष 10',
    japNavKnowledge: 'शिव ज्ञान',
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
    syncLabels: {
      'local-only': 'स्थानीय रूप से सुरक्षित',
      'offline-saved': 'ऑफलाइन — इस फोन पर सुरक्षित',
      syncing: 'सिंक हो रहा है',
      'pending-sync': 'सिंक बाकी है',
      'cloud-synced': 'क्लाउड में सुरक्षित',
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
        title: 'शिव मंदिर अभिषेक (प्रतीकात्मक कला)',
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
    brandSub: 'प्रभाग 10 · भाजप',
    navHome: 'होम',
    navJanSamvad: 'जनसंवाद',
    navShivCharcha: 'शिव चर्चा',
    navGallery: 'गॅलरी',
    janSamvadTitle: 'जनसंवाद',
    janSamvadDesc: 'नागरिक नोंदणी, सहाय्य विनंती आणि भेटीची वेळ नोंदवा.',
    janSamvadCta: 'नागरिक सहाय्य',
    shivCharchaTitle: 'शिव चर्चा',
    shivCharchaDesc: '108 मणी रुद्राक्ष नाम जप, 3D जल अभिषेक पूजा आणि शिव ज्ञान ग्रंथालय.',
    openPuja: '3D पूजा आणि अभिषेक',
    openKnowledge: 'शिव ज्ञान व पाठ',
    startNaamJap: 'नाम जप सुरू करा',
    galleryTitle: 'गॅलरी',
    gallerySub: 'प्रभाग 10 ची मूळ छायाचित्रे व प्रतीकात्मक भक्तिचित्रे',
    viewAllGallery: 'सर्व पहा',
    installApp: 'ॲप डाउनलोड करा',
    installSub: 'डिंपल सिंह ॲप तुमच्या मोबाईलमध्ये जोडा.',
    offlineBadge: 'ऑफलाइन मोड — जतन माहिती व नाम जप उपलब्ध',
    updateReady: 'नवीन आवृत्ती उपलब्ध आहे',
    updateNow: 'अपडेट करा',
    japNavJap: 'जप',
    japNavPuja: 'पूजा',
    japNavMy: 'माझा जप',
    japNavTop10: 'शीर्ष 10',
    japNavKnowledge: 'शिव ज्ञान',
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
    syncLabels: {
      'local-only': 'या फोनवर सुरक्षित',
      'offline-saved': 'ऑफलाइन — या फोनवर सुरक्षित',
      syncing: 'सिंक होत आहे',
      'pending-sync': 'सिंक प्रलंबित',
      'cloud-synced': 'क्लाउडमध्ये सुरक्षित',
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
        title: 'शिव मंदिर अभिषेक (प्रतीकात्मक कला)',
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
    brandSub: 'Ward 10 · BJP',
    navHome: 'Home',
    navJanSamvad: 'Jan Samvad',
    navShivCharcha: 'Shiv Charcha',
    navGallery: 'Gallery',
    janSamvadTitle: 'Jan Samvad',
    janSamvadDesc: 'Citizen registration, assistance requests, and appointment booking.',
    janSamvadCta: 'Citizen Help',
    shivCharchaTitle: 'Shiv Charcha',
    shivCharchaDesc: '108-bead Rudraksha Naam Jap, interactive 3D Jal Abhishek Puja, and sacred library.',
    openPuja: '3D Puja & Abhishek',
    openKnowledge: 'Knowledge & Texts',
    startNaamJap: 'Start Naam Jap',
    galleryTitle: 'Gallery',
    gallerySub: 'Original Ward 10 photographs and illustrative devotional artwork',
    viewAllGallery: 'View All',
    installApp: 'Install App',
    installSub: 'Add the Dimple Singh app to your phone.',
    offlineBadge: 'Offline Mode — Cached content & Naam Jap available',
    updateReady: 'New update available',
    updateNow: 'Update',
    japNavJap: 'Jap',
    japNavPuja: 'Puja',
    japNavMy: 'My Jap',
    japNavTop10: 'Top 10',
    japNavKnowledge: 'Knowledge',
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
    syncLabels: {
      'local-only': 'Saved locally on this device',
      'offline-saved': 'Offline — Saved on this phone',
      syncing: 'Syncing...',
      'pending-sync': 'Pending sync',
      'cloud-synced': 'Synced to cloud',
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
        title: 'Shiva Temple Abhishek (Illustrative Art)',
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
