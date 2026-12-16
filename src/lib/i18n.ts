import type { BilingualText, Language } from '../types/yojana';

export function resolveLang(input?: string | null): Language {
  return input === 'hi' ? 'hi' : 'en';
}

export function pick(text: BilingualText, lang: Language): string {
  return text[lang] || text.en;
}

export function buildLangUrl(pathname: string, search: string, targetLang: Language): string {
  const params = new URLSearchParams(search);
  params.set('lang', targetLang);
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export const uiText = {
  brandName: 'VerifiedYojana',
  brandDomain: 'VerifiedYojana.com',
  tagline: {
    en: 'Find. Verify. Apply.',
    hi: 'खोजें। सत्यापित करें। आवेदन करें।',
  },
  nav: {
    home: { en: 'Home', hi: 'होम' },
    schemes: { en: 'Schemes', hi: 'योजनाएं' },
    jobs: { en: 'Jobs', hi: 'नौकरियां' },
    scholarships: { en: 'Scholarships', hi: 'छात्रवृत्ति' },
    updates: { en: 'Latest Updates', hi: 'ताज़ा अपडेट' },
    about: { en: 'About', hi: 'हमारे बारे में' },
  },
  hero: {
    badge: {
      en: '100% Source-Verified Government Discovery Platform',
      hi: '100% आधिकारिक स्रोत-सत्यापित सरकारी खोज मंच',
    },
    title: {
      en: 'Discover Verified Government Schemes, Jobs & Scholarships',
      hi: 'सत्यापित सरकारी योजनाएं, नौकरियां और छात्रवृत्तियां खोजें',
    },
    subtitle: {
      en: 'Focused on Uttar Pradesh & Central Government benefits. Every listing is cross-checked against official .gov.in notifications with direct application links.',
      hi: 'उत्तर प्रदेश और केंद्र सरकार की योजनाओं पर विशेष फोकस। हर जानकारी आधिकारिक .gov.in अधिसूचना से सत्यापित और सीधे आवेदन लिंक के साथ।',
    },
    searchPlaceholder: {
      en: 'Search schemes, UP yojanas, jobs, scholarships (e.g. PM Kisan, Kanya Sumangala, UPPSC)...',
      hi: 'योजना, यूपी योजना, नौकरी या छात्रवृत्ति खोजें (जैसे PM Kisan, कन्या सुमंगला, UPPSC)...',
    },
    searchButton: { en: 'Search', hi: 'खोजें' },
    popularLabel: { en: 'Popular searches:', hi: 'लोकप्रिय खोजें:' },
    statsVerified: { en: 'Verified Sources Only', hi: 'केवल सत्यापित स्रोत' },
    statsFocus: { en: 'UP & Central Focus', hi: 'यूपी और केंद्र फोकस' },
    statsBilingual: { en: 'Hindi & English', hi: 'हिंदी और अंग्रेज़ी' },
  },
  finder: {
    eyebrow: { en: 'PERSONALIZED SCHEME FINDER', hi: 'व्यक्तिगत योजना खोजक' },
    title: {
      en: 'Find Schemes Tailored to Your Profile',
      hi: 'अपनी प्रोफ़ाइल के अनुसार सही योजनाएं खोजें',
    },
    subtitle: {
      en: 'Select your state, age group, and background to instantly filter eligible government benefits.',
      hi: 'अपना राज्य, आयु वर्ग और श्रेणी चुनें और तुरंत पात्र सरकारी योजनाएं देखें।',
    },
    stateLabel: { en: 'State / UT', hi: 'राज्य / केंद्र शासित प्रदेश' },
    ageLabel: { en: 'Age (Years)', hi: 'आयु (वर्ष)' },
    occupationLabel: { en: 'Profile / Occupation', hi: 'प्रोफ़ाइल / व्यवसाय' },
    categoryLabel: { en: 'Social Category', hi: 'सामाजिक श्रेणी' },
    incomeLabel: { en: 'Annual Family Income', hi: 'वार्षिक पारिवारिक आय' },
    findButton: { en: 'Check Eligible Schemes', hi: 'पात्र योजनाएं देखें' },
    resetButton: { en: 'Reset', hi: 'रीसेट' },
    matchesFound: { en: 'matching verified records found', hi: 'सत्यापित योजनाएं मिलीं' },
    viewAllMatches: { en: 'View all matches in Search', hi: 'खोज पृष्ठ पर सभी परिणाम देखें' },
  },
  sections: {
    categoriesTitle: { en: 'Browse by Category', hi: 'श्रेणी के अनुसार ब्राउज़ करें' },
    categoriesSubtitle: {
      en: 'Explore verified schemes and benefits organized by citizen needs.',
      hi: 'नागरिकों की आवश्यकताओं के अनुसार सत्यापित योजनाएं देखें।',
    },
    recentlyVerifiedTitle: { en: 'Recently Verified Schemes', hi: 'हाल ही में सत्यापित योजनाएं' },
    recentlyVerifiedSubtitle: {
      en: 'Freshly audited against official gazettes, portals, and government circulars.',
      hi: 'आधिकारिक राजपत्र, पोर्टल और सरकारी परिपत्रों से नवीनतम सत्यापित।',
    },
    popularTitle: { en: 'Popular Government Schemes', hi: 'लोकप्रिय सरकारी योजनाएं' },
    popularSubtitle: {
      en: 'Most searched Central & Uttar Pradesh welfare schemes.',
      hi: 'केंद्र और उत्तर प्रदेश की सबसे अधिक खोजी जाने वाली कल्याणकारी योजनाएं।',
    },
    jobsTitle: { en: 'Latest Government Jobs', hi: 'नवीनतम सरकारी नौकरियां' },
    jobsSubtitle: {
      en: 'Verified recruitment notifications, vacancies, and official exam portals.',
      hi: 'सत्यापित भर्ती अधिसूचनाएं, रिक्तियां और आधिकारिक परीक्षा पोर्टल।',
    },
    updatesTitle: { en: 'Latest Official Updates', hi: 'ताज़ा आधिकारिक अपडेट' },
    updatesSubtitle: {
      en: 'Important deadline extensions, portal announcements, and scholarship notices.',
      hi: 'महत्वपूर्ण अंतिम तिथि विस्तार, पोर्टल घोषणाएं और छात्रवृत्ति सूचनाएं।',
    },
    viewAll: { en: 'View All', hi: 'सभी देखें' },
  },
  verification: {
    eyebrow: { en: 'TRUST & VERIFICATION STANDARD', hi: 'विश्वास और सत्यापन मानक' },
    title: {
      en: 'How VerifiedYojana Verifies Every Listing',
      hi: 'VerifiedYojana हर जानकारी को कैसे सत्यापित करता है',
    },
    subtitle: {
      en: 'We never publish unverified rumours or third-party clickbait. Every record links directly to an official government source.',
      hi: 'हम कभी भी असत्यापित अफवाहें प्रकाशित नहीं करते। हर रिकॉर्ड सीधे आधिकारिक सरकारी स्रोत से जुड़ा होता है।',
    },
  },
  card: {
    verified: { en: 'Verified', hi: 'सत्यापित' },
    central: { en: 'Central Govt', hi: 'केंद्र सरकार' },
    viewDetails: { en: 'View Details', hi: 'विवरण देखें' },
    officialPortal: { en: 'Official Portal', hi: 'आधिकारिक पोर्टल' },
    lastDate: { en: 'Last Date:', hi: 'अंतिम तिथि:' },
    ongoing: { en: 'Ongoing', hi: 'निरंतर चालू' },
    vacancies: { en: 'Vacancies', hi: 'पद' },
  },
  searchPage: {
    title: { en: 'Search Verified Opportunities', hi: 'सत्यापित अवसर खोजें' },
    filters: { en: 'Filters', hi: 'फ़िल्टर' },
    clearFilters: { en: 'Clear All', hi: 'सभी हटाएं' },
    typeLabel: { en: 'Type', hi: 'प्रकार' },
    categoryLabel: { en: 'Category', hi: 'श्रेणी' },
    stateLabel: { en: 'State / Level', hi: 'राज्य / स्तर' },
    statusLabel: { en: 'Application Status', hi: 'आवेदन स्थिति' },
    sortLabel: { en: 'Sort by', hi: 'क्रमबद्ध करें' },
    resultsCount: { en: 'results found', hi: 'परिणाम मिले' },
    emptyTitle: { en: 'No matching verified records found', hi: 'कोई मेल खाता सत्यापित रिकॉर्ड नहीं मिला' },
    emptySubtitle: {
      en: 'Try clearing some filters or searching with broader keywords in English or Hindi.',
      hi: 'कुछ फ़िल्टर हटाएं या हिंदी/अंग्रेज़ी में सामान्य शब्दों से खोजें।',
    },
  },
  footer: {
    disclaimer: {
      en: 'Disclaimer: VerifiedYojana.com is an independent public-interest discovery platform and is not affiliated with any government ministry or department. Always verify final details on the linked official .gov.in / .nic.in portal before applying.',
      hi: 'अस्वीकरण: VerifiedYojana.com एक स्वतंत्र जनहित खोज मंच है और किसी सरकारी मंत्रालय या विभाग से संबद्ध नहीं है। आवेदन करने से पहले हमेशा संबंधित आधिकारिक .gov.in / .nic.in पोर्टल पर अंतिम विवरण की पुष्टि करें।',
    },
    copyright: {
      en: '© 2026 VerifiedYojana.com. Built for Indian citizens.',
      hi: '© 2026 VerifiedYojana.com. भारतीय नागरिकों के लिए निर्मित।',
    },
  },
} as const;
