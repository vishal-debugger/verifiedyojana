import { and, desc, eq } from 'drizzle-orm';
import { getDb } from './index';
import { yojanaRecords } from './schema';
import { YOJANA_RECORDS } from '../data/yojanaRecords';
import type {
  ApplicationStatus,
  GovernmentLevel,
  RecordType,
  ReviewStatus,
  SchemeCategory,
  YojanaRecord,
} from '../types/yojana';

type DbRow = typeof yojanaRecords.$inferSelect;

function mapRowToRecord(row: DbRow): YojanaRecord {
  return {
    id: row.id,
    slug: row.slug,
    type: row.type as RecordType,
    title: row.title,
    shortSummary: row.shortSummary,
    description: row.description,
    department: row.department,
    ministryOrBody: row.ministryOrBody,
    level: row.level as GovernmentLevel,
    stateCode: row.stateCode,
    stateName: row.stateName,
    category: row.category as SchemeCategory,
    status: row.status as ApplicationStatus,
    benefitHighlight: row.benefitHighlight,
    benefits: row.benefits,
    eligibilitySummary: row.eligibilitySummary,
    eligibilityCriteria: row.eligibilityCriteria,
    requiredDocuments: row.requiredDocuments,
    applicationProcess: row.applicationProcess,
    applyUrl: row.applyUrl,
    lastDate: row.lastDate ?? undefined,
    vacancies: row.vacancies ?? undefined,
    qualification: row.qualification ?? undefined,
    scholarshipAmount: row.scholarshipAmount ?? undefined,
    tags: row.tags,
    guideImages: row.guideImages ?? undefined,
    faqs: row.faqs ?? undefined,
    isFeatured: row.isFeatured,
    isPopular: row.isPopular,
    reviewStatus: (row.reviewStatus as ReviewStatus) || 'published',
    publishedAt: row.publishedAt.toISOString().slice(0, 10),
    updatedAt: row.updatedAt.toISOString().slice(0, 10),
    verification: {
      isVerified: row.isVerified,
      verifiedAt: row.verifiedAt.toISOString().slice(0, 10),
      officialSourceName: row.officialSourceName,
      officialPortalUrl: row.officialPortalUrl,
      notificationRef: row.notificationRef ?? undefined,
      verificationMethod: row.verificationMethod,
    },
  };
}

/**
 * Fetches all verified records from PostgreSQL when DATABASE_URL is configured;
 * falls back to local curated records if DATABASE_URL is not yet set.
 */
export async function getAllRecords(): Promise<YojanaRecord[]> {
  const db = getDb();
  if (!db) return YOJANA_RECORDS;

  try {
    const rows = await db
      .select()
      .from(yojanaRecords)
      .where(eq(yojanaRecords.reviewStatus, 'published'))
      .orderBy(desc(yojanaRecords.updatedAt));
    if (rows.length === 0) return YOJANA_RECORDS;
    return rows.map(mapRowToRecord);
  } catch (err) {
    console.warn('DB read failed, falling back to local records:', err);
    return YOJANA_RECORDS;
  }
}

export async function getRecordsByType(type: RecordType): Promise<YojanaRecord[]> {
  const db = getDb();
  if (!db) return YOJANA_RECORDS.filter((r) => r.type === type);

  try {
    const rows = await db
      .select()
      .from(yojanaRecords)
      .where(and(eq(yojanaRecords.type, type), eq(yojanaRecords.reviewStatus, 'published')))
      .orderBy(desc(yojanaRecords.updatedAt));
    if (rows.length === 0) return YOJANA_RECORDS.filter((r) => r.type === type);
    return rows.map(mapRowToRecord);
  } catch (err) {
    console.warn('DB getRecordsByType failed, falling back:', err);
    return YOJANA_RECORDS.filter((r) => r.type === type);
  }
}

export async function getRecordBySlug(
  slug: string,
  type: RecordType
): Promise<YojanaRecord | undefined> {
  const db = getDb();
  if (!db) return YOJANA_RECORDS.find((r) => r.slug === slug && r.type === type);

  try {
    const rows = await db
      .select()
      .from(yojanaRecords)
      .where(
        and(
          eq(yojanaRecords.slug, slug),
          eq(yojanaRecords.type, type),
          eq(yojanaRecords.reviewStatus, 'published')
        )
      )
      .limit(1);
    if (rows.length > 0) return mapRowToRecord(rows[0]);
    return YOJANA_RECORDS.find((r) => r.slug === slug && r.type === type);
  } catch (err) {
    console.warn('DB getRecordBySlug failed, falling back:', err);
    return YOJANA_RECORDS.find((r) => r.slug === slug && r.type === type);
  }
}

export async function getPendingRecords(): Promise<YojanaRecord[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db
      .select()
      .from(yojanaRecords)
      .where(eq(yojanaRecords.reviewStatus, 'pending'))
      .orderBy(desc(yojanaRecords.updatedAt));
    return rows.map(mapRowToRecord);
  } catch (err) {
    console.warn('DB getPendingRecords failed:', err);
    return [];
  }
}

export async function updateRecordReviewStatus(
  id: string,
  reviewStatus: ReviewStatus
): Promise<void> {
  const db = getDb();
  if (!db) throw new Error('DATABASE_URL is not configured.');
  await db
    .update(yojanaRecords)
    .set({ reviewStatus, updatedAt: new Date() })
    .where(eq(yojanaRecords.id, id));
}

export async function upsertYojanaRecord(record: YojanaRecord): Promise<{ savedToDb: boolean }> {
  const db = getDb();
  if (!db) {
    throw new Error('DATABASE_URL is not configured. Add it to .env to persist records.');
  }

  await db
    .insert(yojanaRecords)
    .values({
      id: record.id,
      slug: record.slug,
      type: record.type,
      title: record.title,
      shortSummary: record.shortSummary,
      description: record.description,
      department: record.department,
      ministryOrBody: record.ministryOrBody,
      level: record.level,
      stateCode: record.stateCode,
      stateName: record.stateName,
      category: record.category,
      status: record.status,
      benefitHighlight: record.benefitHighlight,
      benefits: record.benefits,
      eligibilitySummary: record.eligibilitySummary,
      eligibilityCriteria: record.eligibilityCriteria,
      requiredDocuments: record.requiredDocuments,
      applicationProcess: record.applicationProcess,
      applyUrl: record.applyUrl,
      lastDate: record.lastDate ?? null,
      vacancies: record.vacancies ?? null,
      qualification: record.qualification ?? null,
      scholarshipAmount: record.scholarshipAmount ?? null,
      tags: record.tags,
      guideImages: record.guideImages ?? null,
      faqs: record.faqs ?? null,
      isVerified: record.verification.isVerified,
      verifiedAt: new Date(record.verification.verifiedAt),
      officialSourceName: record.verification.officialSourceName,
      officialPortalUrl: record.verification.officialPortalUrl,
      notificationRef: record.verification.notificationRef ?? null,
      verificationMethod: record.verification.verificationMethod,
      isFeatured: Boolean(record.isFeatured),
      isPopular: Boolean(record.isPopular),
      reviewStatus: record.reviewStatus ?? 'published',
      publishedAt: new Date(record.publishedAt),
      updatedAt: new Date(record.updatedAt),
    })
    .onConflictDoUpdate({
      target: yojanaRecords.id,
      set: {
        slug: record.slug,
        type: record.type,
        title: record.title,
        shortSummary: record.shortSummary,
        description: record.description,
        department: record.department,
        ministryOrBody: record.ministryOrBody,
        level: record.level,
        stateCode: record.stateCode,
        stateName: record.stateName,
        category: record.category,
        status: record.status,
        benefitHighlight: record.benefitHighlight,
        benefits: record.benefits,
        eligibilitySummary: record.eligibilitySummary,
        eligibilityCriteria: record.eligibilityCriteria,
        requiredDocuments: record.requiredDocuments,
        applicationProcess: record.applicationProcess,
        applyUrl: record.applyUrl,
        lastDate: record.lastDate ?? null,
        vacancies: record.vacancies ?? null,
        qualification: record.qualification ?? null,
        scholarshipAmount: record.scholarshipAmount ?? null,
        tags: record.tags,
        guideImages: record.guideImages ?? null,
        faqs: record.faqs ?? null,
        isVerified: record.verification.isVerified,
        verifiedAt: new Date(record.verification.verifiedAt),
        officialSourceName: record.verification.officialSourceName,
        officialPortalUrl: record.verification.officialPortalUrl,
        notificationRef: record.verification.notificationRef ?? null,
        verificationMethod: record.verification.verificationMethod,
        isFeatured: Boolean(record.isFeatured),
        isPopular: Boolean(record.isPopular),
        reviewStatus: record.reviewStatus ?? 'published',
        updatedAt: new Date(record.updatedAt),
      },
    });

  return { savedToDb: true };
}
