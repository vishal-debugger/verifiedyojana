export type Language = 'en' | 'hi';

export type BilingualText = {
  en: string;
  hi: string;
};

export type RecordType = 'scheme' | 'job' | 'scholarship' | 'update';

export type ReviewStatus = 'pending' | 'published' | 'rejected';

export type ApplicationStatus = 'open' | 'closing-soon' | 'upcoming' | 'closed' | 'ongoing';

export type SchemeCategory =
  | 'agriculture'
  | 'education'
  | 'healthcare'
  | 'housing'
  | 'employment'
  | 'women-child'
  | 'social-welfare'
  | 'business-msme'
  | 'financial-inclusion'
  | 'skill-development';

export type GovernmentLevel = 'central' | 'state';

export interface VerificationMeta {
  isVerified: boolean;
  verifiedAt: string; // ISO date string
  officialSourceName: BilingualText;
  officialPortalUrl: string;
  notificationRef?: string;
  verificationMethod: BilingualText;
}

export interface EligibilityCriteria {
  minAge?: number;
  maxAge?: number;
  states: string[]; // 'all' or state codes like 'UP', 'MH', 'BR'
  categories?: ('general' | 'obc' | 'sc' | 'st' | 'ews' | 'minority' | 'all')[];
  occupations?: ('farmer' | 'student' | 'unemployed' | 'self-employed' | 'salaried' | 'woman' | 'senior-citizen' | 'all')[];
  maxAnnualIncomeInr?: number;
  gender?: 'all' | 'female' | 'male';
}

export interface GuideImage {
  url: string;
  caption?: BilingualText;
}

export interface FaqItem {
  question: BilingualText;
  answer: BilingualText;
}

export interface YojanaRecord {
  id: string;
  slug: string;
  type: RecordType;
  title: BilingualText;
  shortSummary: BilingualText;
  description: BilingualText;
  department: BilingualText;
  ministryOrBody: BilingualText;
  level: GovernmentLevel;
  stateCode: string; // 'IN' for Central, 'UP' for Uttar Pradesh, etc.
  stateName: BilingualText;
  category: SchemeCategory;
  status: ApplicationStatus;
  benefitHighlight: BilingualText;
  benefits: BilingualText[];
  eligibilitySummary: BilingualText[];
  eligibilityCriteria: EligibilityCriteria;
  requiredDocuments: BilingualText[];
  applicationProcess: BilingualText[];
  applyUrl: string;
  lastDate?: string; // ISO date string or undefined for ongoing
  publishedAt: string;
  updatedAt: string;
  isFeatured?: boolean;
  isPopular?: boolean;
  reviewStatus?: ReviewStatus;
  tags: string[];
  guideImages?: GuideImage[];
  faqs?: FaqItem[];
  verification: VerificationMeta;
  // Optional job/scholarship specific fields
  vacancies?: number;
  qualification?: BilingualText;
  scholarshipAmount?: BilingualText;
}

export interface SearchFilters {
  query?: string;
  type?: RecordType | 'all';
  category?: SchemeCategory | 'all';
  state?: string | 'all';
  status?: ApplicationStatus | 'all';
  level?: GovernmentLevel | 'all';
  sort?: 'relevance' | 'newest' | 'popular' | 'closing-soon';
  lang?: Language;
  page?: number;
  limit?: number;
}

export interface SearchResult {
  items: YojanaRecord[];
  total: number;
  page: number;
  limit: number;
  facets: {
    types: Record<string, number>;
    categories: Record<string, number>;
    states: Record<string, number>;
    statuses: Record<string, number>;
  };
  provider: 'local' | 'meilisearch' | 'typesense';
  tookMs: number;
}
