import type { APIRoute } from 'astro';
import { getDb, getEnvVar } from '../../../db';
import {
  getPendingRecords,
  updateRecordReviewStatus,
  upsertYojanaRecord,
} from '../../../db/repository';
import { yojanaRecords } from '../../../db/schema';
import { eq } from 'drizzle-orm';
import type { ReviewStatus, YojanaRecord } from '../../../types/yojana';

export const prerender = false;

function checkAuth(request: Request): Response | null {
  const configuredSecret = getEnvVar('ADMIN_SECRET');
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
  return null;
}

export const GET: APIRoute = async ({ request }) => {
  const authErr = checkAuth(request);
  if (authErr) return authErr;

  const items = await getPendingRecords();
  return new Response(JSON.stringify({ items }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request }) => {
  const authErr = checkAuth(request);
  if (authErr) return authErr;

  try {
    const payload = (await request.json()) as Partial<YojanaRecord> & {
      skipIfExists?: boolean;
    };

    if (!payload.slug || !payload.title?.en || !payload.applyUrl) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: slug, title.en, applyUrl' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const cleanSlug = payload.slug.trim().toLowerCase();
    if (payload.skipIfExists) {
      const db = getDb()!;
      const existing = await db
        .select({ id: yojanaRecords.id })
        .from(yojanaRecords)
        .where(eq(yojanaRecords.slug, cleanSlug))
        .limit(1);
      if (existing.length > 0) {
        return new Response(JSON.stringify({ ok: true, skipped: true, slug: cleanSlug }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    const today = new Date().toISOString().slice(0, 10);
    const record: YojanaRecord = {
      id: payload.id || `${payload.type || 'sch'}-${cleanSlug}`,
      slug: cleanSlug,
      type: payload.type || 'scheme',
      title: {
        en: payload.title.en.trim(),
        hi: payload.title.hi?.trim() || payload.title.en.trim(),
      },
      shortSummary: {
        en: payload.shortSummary?.en?.trim() || payload.title.en.trim(),
        hi:
          payload.shortSummary?.hi?.trim() ||
          payload.shortSummary?.en?.trim() ||
          payload.title.en.trim(),
      },
      description: {
        en:
          payload.description?.en?.trim() ||
          payload.shortSummary?.en?.trim() ||
          payload.title.en.trim(),
        hi:
          payload.description?.hi?.trim() ||
          payload.shortSummary?.hi?.trim() ||
          payload.title.en.trim(),
      },
      department: {
        en: payload.department?.en?.trim() || 'Government Department',
        hi:
          payload.department?.hi?.trim() ||
          payload.department?.en?.trim() ||
          'सरकारी विभाग',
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
        hi:
          payload.benefitHighlight?.hi?.trim() ||
          payload.benefitHighlight?.en?.trim() ||
          'आधिकारिक सत्यापित लाभ',
      },
      benefits: payload.benefits?.length
        ? payload.benefits
        : [
            {
              en: payload.benefitHighlight?.en || 'See official portal for full benefits.',
              hi: 'पूर्ण लाभ के लिए आधिकारिक पोर्टल देखें।',
            },
          ],
      eligibilitySummary: payload.eligibilitySummary?.length
        ? payload.eligibilitySummary
        : [
            {
              en: 'Check official notification for complete eligibility.',
              hi: 'पूर्ण पात्रता के लिए आधिकारिक अधिसूचना देखें।',
            },
          ],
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
        : [
            {
              en: `Apply online at ${payload.applyUrl}`,
              hi: `${payload.applyUrl} पर ऑनलाइन आवेदन करें।`,
            },
          ],
      applyUrl: payload.applyUrl.trim(),
      lastDate: payload.lastDate || undefined,
      publishedAt: payload.publishedAt || today,
      updatedAt: today,
      isFeatured: Boolean(payload.isFeatured),
      isPopular: Boolean(payload.isPopular),
      reviewStatus: payload.reviewStatus || 'published',
      tags: payload.tags?.length ? payload.tags : [cleanSlug, payload.stateCode || 'UP'],
      guideImages: payload.guideImages?.length ? payload.guideImages : undefined,
      faqs: payload.faqs?.length ? payload.faqs : undefined,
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

    return new Response(
      JSON.stringify({ ok: true, id: record.id, slug: record.slug, reviewStatus: record.reviewStatus }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Admin upsert error:', err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Failed to save record.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

export const PATCH: APIRoute = async ({ request }) => {
  const authErr = checkAuth(request);
  if (authErr) return authErr;

  try {
    const body = (await request.json()) as { id?: string; reviewStatus?: ReviewStatus };
    if (!body.id || !body.reviewStatus) {
      return new Response(JSON.stringify({ error: 'Missing id or reviewStatus' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    await updateRecordReviewStatus(body.id, body.reviewStatus);
    return new Response(JSON.stringify({ ok: true, id: body.id, reviewStatus: body.reviewStatus }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Failed to update status.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
