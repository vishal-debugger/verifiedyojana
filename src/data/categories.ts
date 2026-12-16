import type { BilingualText, SchemeCategory } from '../types/yojana';

export interface CategoryMeta {
  id: SchemeCategory;
  name: BilingualText;
  description: BilingualText;
  iconName: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'agriculture',
    name: { en: 'Agriculture & Farmers', hi: 'कृषि एवं किसान' },
    description: { en: 'Income support, crop insurance & kisan credit', hi: 'आय सहायता, फसल बीमा और किसान क्रेडिट' },
    iconName: 'Sprout',
  },
  {
    id: 'education',
    name: { en: 'Education & Scholarships', hi: 'शिक्षा एवं छात्रवृत्ति' },
    description: { en: 'Pre/post-matric scholarships, laptops & fellowships', hi: 'प्री/पोस्ट-मैट्रिक छात्रवृत्ति और शिक्षा सहायता' },
    iconName: 'GraduationCap',
  },
  {
    id: 'women-child',
    name: { en: 'Women & Child', hi: 'महिला एवं बाल विकास' },
    description: { en: 'Girl child grants, maternity & empowerment', hi: 'बालिका अनुदान, मातृत्व और महिला सशक्तिकरण' },
    iconName: 'HeartHandshake',
  },
  {
    id: 'healthcare',
    name: { en: 'Health & Insurance', hi: 'स्वास्थ्य एवं बीमा' },
    description: { en: 'Cashless treatment, Ayushman Bharat & clinics', hi: 'कैशलेस इलाज, आयुष्मान भारत और स्वास्थ्य सेवाएं' },
    iconName: 'Stethoscope',
  },
  {
    id: 'housing',
    name: { en: 'Housing & Urban', hi: 'आवास एवं शहरी विकास' },
    description: { en: 'PMAY rural & urban pucca house subsidies', hi: 'पीएम आवास ग्रामीण एवं शहरी पक्का घर सहायता' },
    iconName: 'Home',
  },
  {
    id: 'employment',
    name: { en: 'Jobs & Recruitment', hi: 'नौकरियां एवं भर्ती' },
    description: { en: 'UPPSC, UPSSSC, SSC, Railway & Central vacancies', hi: 'UPPSC, UPSSSC, SSC, रेलवे और केंद्रीय भर्तियां' },
    iconName: 'Briefcase',
  },
  {
    id: 'business-msme',
    name: { en: 'Business & MSME', hi: 'व्यापार एवं एमएसएमई' },
    description: { en: 'Mudra loans, Vishwakarma & startup capital', hi: 'मुद्रा लोन, विश्वकर्मा और स्टार्टअप पूंजी' },
    iconName: 'Building2',
  },
  {
    id: 'social-welfare',
    name: { en: 'Social Welfare & Pension', hi: 'सामाजिक कल्याण एवं पेंशन' },
    description: { en: 'Old age, widow, divyang & labour pensions', hi: 'वृद्धावस्था, विधवा, दिव्यांग और श्रमिक पेंशन' },
    iconName: 'ShieldCheck',
  },
];

export const STATES = [
  { code: 'all', name: { en: 'All States & Central', hi: 'सभी राज्य एवं केंद्र' } },
  { code: 'IN', name: { en: 'Central Government (All India)', hi: 'केंद्र सरकार (अखिल भारतीय)' } },
  { code: 'UP', name: { en: 'Uttar Pradesh', hi: 'उत्तर प्रदेश' } },
  { code: 'BR', name: { en: 'Bihar', hi: 'बिहार' } },
  { code: 'MP', name: { en: 'Madhya Pradesh', hi: 'मध्य प्रदेश' } },
  { code: 'RJ', name: { en: 'Rajasthan', hi: 'राजस्थान' } },
  { code: 'MH', name: { en: 'Maharashtra', hi: 'महाराष्ट्र' } },
  { code: 'DL', name: { en: 'Delhi NCT', hi: 'दिल्ली' } },
];
