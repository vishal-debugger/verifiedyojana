import type { APIRoute } from 'astro';
import { getDb } from '../../../db';
import { upsertYojanaRecord } from '../../../db/repository';
import type { YojanaRecord } from '../../../types/yojana';

export const prerender = false;

function getAdminSecret(): string | undefined {
  return (
    process.env.ADMIN_SECRET ||
    (typeof import.meta !== 'undefined'
      ? (import.meta as { env?: Record<string, string> }).env?.ADMIN_SECRET
      : undefined)
  );
}

export const POST: APIRoute = async ({ request }) => {
  const configuredSecret = getAdminSecret();
  const providedSecret = request.headers.get('x-admin-secret');

  if (!configuredSecret) {
    return new Response(
      JSON.stringify({ error: 'ADMIN_SECRET is not configured on the server.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  if (!providedSecret || providedSecret !== configuredSecret) {
    return new Response(JSON.stringify({ error: 'Unauthorized: Invalid admin secret.' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!getDb()) {
    return new Response(
      JSON.stringify({ error: 'DATABASE_URL is not configured. Connect PostgreSQL first.' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const payload = (await request.json()) as Partial<YojanaRecord>;

    if (!payload.slug || !payload.title?.en || !payload.applyUrl) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: slug, title.en, applyUrl' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const today = new Date().toISOString().slice(0, 10);
    const record: YojanaRecord = {
      id: payload.id || `${payload.type || 'sch'}-${payload.slug}`,
      slug: payload.slug.trim().toLowerCase(),
      type: payload.type || 'scheme',
      title: {
        en: payload.title.en.trim(),
        hi: payload.title.hi?.trim() || payload.title.en.trim(),
      },
      shortSummary: {
        en: payload.shortSummary?.en?.trim() || payload.title.en.trim(),
        hi: payload.shortSummary?.hi?.trim() || payload.shortSummary?.en?.trim() || payload.title.en.trim(),
      },
      description: {
        en: payload.description?.en?.trim() || payload.shortSummary?.en?.trim() || payload.title.en.trim(),
        hi: payload.description?.hi?.trim() || payload.shortSummary?.hi?.trim() || payload.title.en.trim(),
      },
      department: {
        en: payload.department?.en?.trim() || 'Government Department',
        hi: payload.department?.hi?.trim() || payload.department?.en?.trim() || 'सरकारी विभाग',
      },
      ministryOrBody: {
        en: payload.ministryOrBody?.en?.trim() || 'Government of India / State Govt',
        hi: payload.ministryOrBody?.hi?.trim() || 'भारत सरकार / राज्य सरकार',
      },
      level: payload.level || 'state',
      stateCode: payload.stateCode || 'UP',
      stateName: payload.stateName || {
        en: payload.stateCode === 'IN' ? 'Central Govt (All India)' : 'Uttar Pradesh',
        hi: payload.stateCode === 'IN' ? 'केंद्र सरकार (अखिल भारतीय)' : 'उत्तर प्रदेश',
      },
      category: payload.category || 'social-welfare',
      status: payload.status || 'open',
      benefitHighlight: {
        en: payload.benefitHighlight?.en?.trim() || 'Official Verified Benefit',
        hi: payload.benefitHighlight?.hi?.trim() || payload.benefitHighlight?.en?.trim() || 'आधिकारिक सत्यापित लाभ',
      },
      benefits: payload.benefits?.length
        ? payload.benefits
        : [{ en: payload.benefitHighlight?.en || 'See official portal for full benefits.', hi: 'पूर्ण लाभ के लिए आधिकारिक पोर्टल देखें।' }],
      eligibilitySummary: payload.eligibilitySummary?.length
        ? payload.eligibilitySummary
        : [{ en: 'Check official notification for complete eligibility.', hi: 'पूर्ण पात्रता के लिए आधिकारिक अधिसूचना देखें।' }],
      eligibilityCriteria: payload.eligibilityCriteria || {
        states: [payload.stateCode === 'IN' ? 'all' : payload.stateCode || 'UP'],
        categories: ['all'],
        occupations: ['all'],
        gender: 'all',
      },
      requiredDocuments: payload.requiredDocuments?.length
        ? payload.requiredDocuments
        : [{ en: 'Aadhaar Card & Bank Passbook', hi: 'आधार कार्ड एवं बैंक पासबुक' }],
      applicationProcess: payload.applicationProcess?.length
        ? payload.applicationProcess
        : [{ en: `Apply online at ${payload.applyUrl}`, hi: `${payload.applyUrl} पर ऑनलाइन आवेदन करें।` }],
      applyUrl: payload.applyUrl.trim(),
      lastDate: payload.lastDate || undefined,
      publishedAt: payload.publishedAt || today,
      updatedAt: today,
      isFeatured: Boolean(payload.isFeatured),
      isPopular: Boolean(payload.isPopular),
      tags: payload.tags?.length ? payload.tags : [payload.slug, payload.stateCode || 'UP'],
      verification: {
        isVerified: true,
        verifiedAt: today,
        officialSourceName: payload.verification?.officialSourceName || {
          en: 'Official Government Portal',
          hi: 'आधिकारिक सरकारी पोर्टल',
        },
        officialPortalUrl: payload.verification?.officialPortalUrl || payload.applyUrl.trim(),
        notificationRef: payload.verification?.notificationRef,
        verificationMethod: payload.verification?.verificationMethod || {
          en: 'Verified via official .gov.in / .nic.in portal.',
          hi: 'आधिकारिक .gov.in / .nic.in पोर्टल से सत्यापित।',
        },
      },
    };

    await upsertYojanaRecord(record);

    return new Response(JSON.stringify({ ok: true, id: record.id, slug: record.slug }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Admin upsert error:', err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Failed to save record.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
