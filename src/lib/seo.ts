import type { Language, YojanaRecord } from '../types/yojana';
import { pick } from './i18n';

export function getSiteUrl(): string {
  const envUrl =
    (typeof process !== 'undefined' ? process.env.PUBLIC_SITE_URL : undefined) ||
    (typeof import.meta !== 'undefined'
      ? (import.meta as { env?: Record<string, string | undefined> }).env?.PUBLIC_SITE_URL
      : undefined);
  return (envUrl || 'https://verifiedyojana.com').replace(/\/$/, '');
}

export function buildCanonicalUrl(pathname: string, lang: Language, siteUrl = getSiteUrl()): string {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return lang === 'hi' ? `${siteUrl}${cleanPath}?lang=hi` : `${siteUrl}${cleanPath}`;
}

export function buildHreflangUrls(pathname: string, siteUrl = getSiteUrl()) {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return {
    en: `${siteUrl}${cleanPath}`,
    hi: `${siteUrl}${cleanPath}?lang=hi`,
    xDefault: `${siteUrl}${cleanPath}`,
  };
}

export function buildWebsiteSchema(siteUrl = getSiteUrl()) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'VerifiedYojana.com',
    alternateName: 'VerifiedYojana',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildRecordSchema(
  record: YojanaRecord,
  canonicalUrl: string,
  lang: Language
) {
  const title = pick(record.title, lang);
  const description = pick(record.shortSummary, lang);
  const orgName = pick(record.ministryOrBody, lang);

  if (record.type === 'job') {
    return {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title,
      description,
      datePosted: record.publishedAt,
      ...(record.lastDate ? { validThrough: `${record.lastDate}T23:59:59+05:30` } : {}),
      employmentType: 'FULL_TIME',
      hiringOrganization: {
        '@type': 'Organization',
        name: orgName,
        sameAs: record.verification.officialPortalUrl,
      },
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressRegion: record.stateCode === 'IN' ? 'India' : 'Uttar Pradesh',
          addressCountry: 'IN',
        },
      },
      url: canonicalUrl,
    };
  }

  if (record.type === 'update') {
    return {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: title,
      description,
      datePublished: record.publishedAt,
      dateModified: record.updatedAt,
      publisher: {
        '@type': 'Organization',
        name: 'VerifiedYojana.com',
      },
      mainEntityOfPage: canonicalUrl,
    };
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'GovernmentService',
    name: title,
    description,
    serviceType: record.type === 'scholarship' ? 'Government Scholarship' : 'Government Welfare Scheme',
    provider: {
      '@type': 'GovernmentOrganization',
      name: orgName,
    },
    areaServed: {
      '@type': 'AdministrativeArea',
      name: pick(record.stateName, lang),
    },
    url: canonicalUrl,
  };
}
