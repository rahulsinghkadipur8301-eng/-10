export type Language = 'hi' | 'mr' | 'en';

export interface MantraConfig {
  id: string;
  name: string;
  transliteration: string;
  meaning: Record<Language, string>;
  themeId: 'shiva-temple' | 'kailash' | 'radha-krishna' | 'sita-ram';
  bgImage: string;
  accent: 'gold' | 'rose' | 'amber';
  shortLabel: string;
  isCustom?: boolean;
}

export const INITIAL_MANTRAS: MantraConfig[] = [
  {
    id: 'om-namah-shivaya',
    name: 'ॐ नमः शिवाय',
    transliteration: 'Om Namah Shivaya',
    shortLabel: 'ॐ नमः शिवाय',
    themeId: 'shiva-temple',
    bgImage: '/images/temple.webp',
    accent: 'gold',
    meaning: {
      hi: 'मैं परम कल्याणकारी भगवान शिव को नमस्कार करता हूँ — श्रद्धा और आत्मचिंतन का पंचाक्षर मंत्र।',
      mr: 'मी परम कल्याणकारी भगवान शिवांना नमस्कार करतो — श्रद्धा आणि आत्मचिंतनाचा पंचाक्षर मंत्र.',
      en: 'I bow to the auspicious Lord Shiva — the traditional Panchakshara mantra of devotion and reflection.',
    },
  },
  {
    id: 'shri-shivay',
    name: 'श्री शिवाय नमस्तुभ्यम्',
    transliteration: 'Shri Shivay Namastubhyam',
    shortLabel: 'श्री शिवाय',
    themeId: 'kailash',
    bgImage: '/images/temple.webp',
    accent: 'gold',
    meaning: {
      hi: 'भगवान शिव को बारंबार नमन — मन की शांति, करुणा और एकाग्रता के लिए परंपरागत स्तुति।',
      mr: 'भगवान शिवांना वारंवार नमन — मनःशांती, करुणा आणि एकाग्रतेसाठी पारंपरिक स्तुती.',
      en: 'Repeated salutations to Lord Shiva — a traditional devotional phrase for calm and focus.',
    },
  },
  {
    id: 'radhe-radhe',
    name: 'राधे राधे',
    transliteration: 'Radhe Radhe',
    shortLabel: 'राधे राधे',
    themeId: 'radha-krishna',
    bgImage: '/images/radha.webp',
    accent: 'rose',
    meaning: {
      hi: 'श्री राधा रानी के प्रति प्रेम और भक्ति का स्मरण — ब्रज परंपरा का मधुर नाम संकीर्तन।',
      mr: 'श्री राधा राणींप्रती प्रेम आणि भक्तीचे स्मरण — ब्रज परंपरेतील मधुर नामसंकीर्तन.',
      en: 'Loving remembrance of Shri Radha — the gentle devotional chant of the Braj tradition.',
    },
  },
  {
    id: 'sita-ram',
    name: 'सीता राम',
    transliteration: 'Sita Ram',
    shortLabel: 'सीता राम',
    themeId: 'sita-ram',
    bgImage: '/images/ram.webp',
    accent: 'amber',
    meaning: {
      hi: 'माता सीता और प्रभु श्री राम के मर्यादा व करुणा भाव का पावन स्मरण।',
      mr: 'माता सीता आणि प्रभू श्री रामांच्या मर्यादा व करुणा भावाचे पावन स्मरण.',
      en: 'Sacred remembrance of Mata Sita and Lord Rama symbolizing dharma and compassion.',
    },
  },
  {
    id: 'jai-shri-ram',
    name: 'जय श्री राम',
    transliteration: 'Jai Shri Ram',
    shortLabel: 'जय श्री राम',
    themeId: 'sita-ram',
    bgImage: '/images/ram.webp',
    accent: 'amber',
    meaning: {
      hi: 'सत्य और मर्यादा के प्रतीक प्रभु श्री राम को वंदन।',
      mr: 'सत्य आणि मर्यादेचे प्रतीक प्रभू श्री रामांना वंदन.',
      en: 'Salutations to Lord Rama, revered as an emblem of truth and duty.',
    },
  },
  {
    id: 'hare-krishna',
    name: 'हरे कृष्ण',
    transliteration: 'Hare Krishna',
    shortLabel: 'हरे कृष्ण',
    themeId: 'radha-krishna',
    bgImage: '/images/radha.webp',
    accent: 'rose',
    meaning: {
      hi: 'परंपरागत भक्ति नाम संकीर्तन।',
      mr: 'पारंपरिक भक्ती नामसंकीर्तन.',
      en: 'Traditional devotional chanting of Krishna.',
    },
  },
  {
    id: 'har-har-mahadev',
    name: 'हर हर महादेव',
    transliteration: 'Har Har Mahadev',
    shortLabel: 'हर हर महादेव',
    themeId: 'shiva-temple',
    bgImage: '/images/temple.webp',
    accent: 'gold',
    meaning: {
      hi: 'देवाधिदेव महादेव के प्रति सामूहिक श्रद्धा का उद्घोष।',
      mr: 'देवाधिदेव महादेवांप्रती सामूहिक श्रद्धेचा उद्घोष.',
      en: 'A traditional expression of reverence toward Mahadev.',
    },
  },
  {
    id: 'om-namo-bhagavate',
    name: 'ॐ नमो भगवते वासुदेवाय',
    transliteration: 'Om Namo Bhagavate Vasudevaya',
    shortLabel: 'वासुदेवाय',
    themeId: 'radha-krishna',
    bgImage: '/images/radha.webp',
    accent: 'gold',
    meaning: {
      hi: 'परमेश्वर वासुदेव को नमन करने वाला परंपरागत द्वादशाक्षर मंत्र।',
      mr: 'परमेश्वर वासुदेवांना नमन करणारा पारंपरिक द्वादशाक्षर मंत्र.',
      en: 'The traditional twelve-syllable mantra bowing to Vasudeva.',
    },
  },
  {
    id: 'om-gam-ganapataye',
    name: 'ॐ गं गणपतये नमः',
    transliteration: 'Om Gam Ganapataye Namah',
    shortLabel: 'गणपतये नमः',
    themeId: 'sita-ram',
    bgImage: '/images/ram.webp',
    accent: 'amber',
    meaning: {
      hi: 'श्री गणेश जी को समर्पित मंगल प्रार्थना।',
      mr: 'श्री गणेशांना समर्पित मंगल प्रार्थना.',
      en: 'Traditional auspicious salutation to Shri Ganesha.',
    },
  },
  {
    id: 'mahamrityunjaya',
    name: 'महामृत्युंजय मंत्र',
    transliteration: 'Mahamrityunjaya Mantra',
    shortLabel: 'महामृत्युंजय',
    themeId: 'shiva-temple',
    bgImage: '/images/temple.webp',
    accent: 'gold',
    meaning: {
      hi: 'ऋग्वेद में वर्णित परंपरागत वैदिक प्रार्थना — शांति और दीर्घायु की भावना से जपा जाता है।',
      mr: 'ऋग्वेदात वर्णिलेली पारंपरिक वैदिक प्रार्थना.',
      en: 'A traditional Vedic prayer from the Rigveda recited for peace and reflection.',
    },
  },
];

export const DEVOTIONAL_TAGLINES = [
  'एक लोटा जल, शिव को अर्पण।',
  'हर हर महादेव।',
  'हर श्वास में शिव, हर हृदय में श्रद्धा।',
  'एक बेलपत्र, अनंत श्रद्धा।',
  'शिव ही सत्य, शिव ही सुंदर।',
  'ॐ नमः शिवाय — श्रद्धा और साधना।',
  'नाम जप, श्रद्धा और आत्मचिंतन।',
];

export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string[];
  source: string;
  readMinutes: number;
  image: string;
  isTraditional?: boolean;
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'jal-abhishek',
    title: 'जल अभिषेक — परंपरा और भाव',
    category: 'जल अभिषेक',
    summary: 'शिवलिंग पर शांत मन से जल अर्पण की परंपरागत विधि और प्रतीकात्मक अर्थ।',
    content: [
      'भारतीय शैव परंपरा में शिवलिंग पर स्वच्छ जल अर्पित करना समर्पण, विनम्रता और मन की शुद्धि का प्रतीक माना जाता है।',
      'श्रद्धालु सामान्यतः तांबे या पीतल के कलश से धीमी धार के साथ जल चढ़ाते हुए "ॐ नमः शिवाय" का स्मरण करते हैं।',
      'पारंपरिक कथन "एक लोटा जल, सब समस्या का हल" को एक लोक-भक्ति अभिव्यक्ति के रूप में देखा जाता है; यह किसी चिकित्सीय या भौतिक परिणाम की गारंटी नहीं है।',
    ],
    source: 'पारंपरिक शैव पूजा पद्धति (सार्वजनिक डोमेन संदर्भ)',
    readMinutes: 3,
    image: '/images/temple.webp',
    isTraditional: true,
  },
  {
    id: 'belpatra',
    title: 'बेलपत्र — त्रिदल महिमा एवं संरक्षण',
    category: 'बेलपत्र',
    summary: 'तीन पत्तियों वाले बेलपत्र का आध्यात्मिक प्रतीकवाद और प्रकृति संरक्षण का महत्व।',
    content: [
      'बेलपत्र की तीन जुड़ी हुई पत्तियों को परंपरागत रूप से सत्व, रज और तम गुणों अथवा इच्छा, ज्ञान और क्रिया शक्ति के संतुलन के प्रतीक के रूप में समझा जाता है।',
      'पर्यावरण के प्रति संवेदनशीलता रखते हुए केवल आवश्यक मात्रा में ही बेलपत्र तोड़ें और जल अर्पित करने के बाद उनकी स्वच्छता व खाद पुनर्चक्रण का ध्यान रखें।',
    ],
    source: 'पारंपरिक पौराणिक मान्यता (शैक्षिक सारांश)',
    readMinutes: 2,
    image: '/images/temple.webp',
    isTraditional: true,
  },
  {
    id: 'rudraksha',
    title: 'रुद्राक्ष — नाम जप और देखभाल',
    category: 'रुद्राक्ष',
    summary: 'रुद्राक्ष माला के 108 मनकों का उपयोग, रखरखाव और साधना में एकाग्रता।',
    content: [
      '108 मनकों की रुद्राक्ष माला परंपरागत रूप से जप गिनने और ध्यान के दौरान श्वास व मंत्र के बीच लय बनाए रखने में सहायक होती है।',
      'माला को स्वच्छ, सूखे स्थान पर रखें और रासायनिक साबुन या इत्र के सीधे संपर्क से बचाएँ।',
      'विभिन्न मुखी रुद्राक्षों से जुड़ी मान्यताएँ परंपरागत आस्था का विषय हैं।',
    ],
    source: 'शैव परंपरा परिचय',
    readMinutes: 3,
    image: '/images/temple.webp',
    isTraditional: true,
  },
  {
    id: 'shiv-chalisa',
    title: 'शिव चालीसा — पठन मार्गदर्शन',
    category: 'शिव चालीसा',
    summary: 'शिव चालीसा के पठन के लिए शांत वातावरण और अर्थ-बोध मार्गदर्शन।',
    content: [
      'शिव चालीसा के चालीस चौपाइयाँ भगवान शिव के करुणामय और वैरागी स्वरूप का गुणगान करती हैं।',
      'कृपया ध्यान दें: प्रामाणिक व सत्यापित पाठ को केवल अधिकार-मुक्त / स्वीकृत स्रोत से प्रशासक पैनल (CMS) द्वारा प्रकाशित किया जा सकता है।',
    ],
    source: 'सत्यापित पाठ CMS ड्राफ्ट कार्यप्रवाह तैयार',
    readMinutes: 4,
    image: '/images/temple.webp',
    isTraditional: true,
  },
  {
    id: 'shiv-aarti',
    title: 'शिव आरती — ॐ जय शिव ओंकारा',
    category: 'शिव आरती',
    summary: 'सांयकालीन एवं प्रातःकालीन आरती का पारंपरिक महत्व।',
    content: [
      'आरती में प्रज्ज्वलित दीपक अज्ञान के अंधकार को दूर कर शांत अंतर्मन के प्रकाश का प्रतीक है।',
      'अधिकृत ऑडियो एवं सत्यापित मूल पाठ प्रशासक डैशबोर्ड के माध्यम से जोड़े जा सकते हैं।',
    ],
    source: 'पारंपरिक भक्ति संग्रह',
    readMinutes: 2,
    image: '/images/temple.webp',
    isTraditional: true,
  },
  {
    id: 'samudra-manthan',
    title: 'समुद्र मंथन एवं नीलकंठ कथा',
    category: 'शिव कथाएँ',
    summary: 'पौराणिक आख्यान में लोक-कल्याण हेतु त्याग और संयम का संदेश।',
    content: [
      'पौराणिक आख्यानों के अनुसार समुद्र मंथन के समय निकले हलाहल विष को लोक-कल्याण के लिए भगवान शिव ने अपने कंठ में धारण किया, जिससे वे नीलकंठ कहलाए।',
      'यह पारंपरिक कथा सिखाती है कि कठिन परिस्थितियों में धैर्य और करुणा ही समाज की रक्षा करते हैं।',
    ],
    source: 'पारंपरिक पौराणिक कथा (प्रतीकात्मक शैक्षिक प्रस्तुति)',
    readMinutes: 3,
    image: '/images/temple.webp',
    isTraditional: true,
  },
];

export interface Jyotirlinga {
  id: string;
  name: string;
  state: string;
  note?: string;
  summary: string;
  officialUrl?: string;
}

export const TWELVE_JYOTIRLINGAS: Jyotirlinga[] = [
  { id: 'somnath', name: 'सोमनाथ', state: 'गुजरात', summary: 'अरब सागर तट पर स्थित प्रथम ज्योतिर्लिंग।', officialUrl: 'https://somnath.org' },
  { id: 'mallikarjuna', name: 'मल्लिकार्जुन', state: 'आंध्र प्रदेश (श्रीशैलम)', summary: 'कृष्णा नदी के तट पर श्रीशैल पर्वत पर स्थित ज्योतिर्लिंग।' },
  { id: 'mahakaleshwar', name: 'महाकालेश्वर', state: 'मध्य प्रदेश (उज्जैन)', summary: 'दक्षिणामुखी स्वरूप और भस्म आरती परंपरा के लिए प्रसिद्ध।' },
  { id: 'omkareshwar', name: 'ओंकारेश्वर', state: 'मध्य प्रदेश', summary: 'नर्मदा नदी के द्वीप पर स्थित पवित्र ज्योतिर्लिंग।' },
  { id: 'kedarnath', name: 'केदारनाथ', state: 'उत्तराखंड', summary: 'हिमालय की गोद में मंदाकिनी तट पर स्थित धाम।' },
  { id: 'bhimashankar', name: 'भीमाशंकर', state: 'महाराष्ट्र', summary: 'सह्याद्रि पर्वत श्रृंखला में स्थित पवित्र स्थल।' },
  { id: 'kashi', name: 'काशी विश्वनाथ', state: 'उत्तर प्रदेश (वाराणसी)', summary: 'गंगा तट पर स्थित प्राचीनतम आध्यात्मिक केंद्रों में से एक।' },
  { id: 'trimbakeshwar', name: 'त्र्यंबकेश्वर', state: 'महाराष्ट्र (नासिक)', summary: 'गोदावरी नदी के उद्गम के निकट स्थित ज्योतिर्लिंग।' },
  { id: 'vaidyanath', name: 'वैद्यनाथ', state: 'झारखंड (देवघर)*', note: 'परंपरागत पहचान में क्षेत्रीय भिन्नताएँ भी प्रचलित हैं।', summary: 'भक्तों के बीच प्रसिद्ध प्राचीन शिव धाम।' },
  { id: 'nageshwar', name: 'नागेश्वर', state: 'गुजरात (द्वारका)*', note: 'नागनाथ/औंढा सहित क्षेत्रीय मान्यताएँ भी उल्लेखित हैं।', summary: 'सौराष्ट्र क्षेत्र में स्थित पावन ज्योतिर्लिंग।' },
  { id: 'rameshwaram', name: 'रामेश्वरम्', state: 'तमिलनाडु', summary: 'रामसेतु के निकट स्थित दक्षिणी ज्योतिर्लिंग।' },
  { id: 'grishneshwar', name: 'घृष्णेश्वर', state: 'महाराष्ट्र (संभाजीनगर)', summary: 'एलोरा के समीप स्थित द्वादश ज्योतिर्लिंग।' },
];

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  src: string;
  domain: 'personal' | 'devotional';
  isIllustrative?: boolean;
}

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'g-group',
    title: 'नागरिक भेंट एवं संवाद',
    caption: 'वार्ड 10 में नागरिकों और प्रतिनिधियों के साथ सामूहिक भेंट (मूल छायाचित्र)।',
    src: '/images/group-photo.webp',
    domain: 'personal',
  },
  {
    id: 'g-raksha',
    title: 'रक्षाबंधन सामुदायिक उत्सव',
    caption: 'बहनों और स्थानीय परिवारों के साथ रक्षाबंधन कार्यक्रम (मूल छायाचित्र)।',
    src: '/images/raksha-bandhan.webp',
    domain: 'personal',
  },
  {
    id: 'g-welcome',
    title: 'सांस्कृतिक स्वागत समारोह',
    caption: 'स्थानीय कार्यक्रम के दौरान पारंपरिक तिलक एवं स्वागत (मूल छायाचित्र)।',
    src: '/images/welcome-ceremony.webp',
    domain: 'personal',
  },
  {
    id: 'g-temple',
    title: 'शिव मंदिर अभिषेक (प्रतीकात्मक कला)',
    caption: 'ध्यान और नाम जप के लिए प्रतीकात्मक चित्रण।',
    src: '/images/temple.webp',
    domain: 'devotional',
    isIllustrative: true,
  },
  {
    id: 'g-radha',
    title: 'श्री राधा-कृष्ण (प्रतीकात्मक कला)',
    caption: 'राधे राधे नाम जप थीम हेतु प्रतीकात्मक चित्रण।',
    src: '/images/radha.webp',
    domain: 'devotional',
    isIllustrative: true,
  },
  {
    id: 'g-ram',
    title: 'श्री सीताराम (प्रतीकात्मक कला)',
    caption: 'सीता राम नाम जप थीम हेतु प्रतीकात्मक चित्रण।',
    src: '/images/ram.webp',
    domain: 'devotional',
    isIllustrative: true,
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const SHIV_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question: 'परंपरागत रूप से भारत में कितने ज्योतिर्लिंग माने जाते हैं?',
    options: ['7', '10', '12', '18'],
    answerIndex: 2,
    explanation: 'द्वादश ज्योतिर्लिंग स्तोत्र के अनुसार भारत में 12 प्रमुख ज्योतिर्लिंग पूजित हैं।',
  },
  {
    id: 'q2',
    question: 'एक पूर्ण रुद्राक्ष नाम जप माला में कितने मनके होते हैं?',
    options: ['54', '101', '108', '121'],
    answerIndex: 2,
    explanation: 'वैदिक एवं भक्ति परंपरा में 108 मनकों की एक पूर्ण माला मानी जाती है।',
  },
  {
    id: 'q3',
    question: '"ॐ नमः शिवाय" को किस नाम से भी जाना जाता है?',
    options: ['त्र्यक्षर मंत्र', 'पंचाक्षर मंत्र', 'द्वादशाक्षर मंत्र', 'सप्ताक्षर मंत्र'],
    answerIndex: 1,
    explanation: '"न-मः-शि-वा-य" पाँच अक्षरों से मिलकर बनने के कारण इसे पंचाक्षर मंत्र कहा जाता है।',
  },
];
