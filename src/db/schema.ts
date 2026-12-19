import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  index,
} from 'drizzle-orm/pg-core';
import type { BilingualText, EligibilityCriteria, FaqItem, GuideImage } from '../types/yojana';

/**
 * Core records table for VerifiedYojana.com
 * Stores Schemes, Government Jobs, Scholarships, and Official Updates.
 */
export const yojanaRecords = pgTable(
  'yojana_records',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    type: text('type').notNull(), // 'scheme' | 'job' | 'scholarship' | 'update'
    title: jsonb('title').$type<BilingualText>().notNull(),
    shortSummary: jsonb('short_summary').$type<BilingualText>().notNull(),
    description: jsonb('description').$type<BilingualText>().notNull(),
    department: jsonb('department').$type<BilingualText>().notNull(),
    ministryOrBody: jsonb('ministry_or_body').$type<BilingualText>().notNull(),
    level: text('level').notNull(), // 'central' | 'state'
    stateCode: text('state_code').notNull(), // 'IN', 'UP', etc.
    stateName: jsonb('state_name').$type<BilingualText>().notNull(),
    category: text('category').notNull(),
    status: text('status').notNull(), // 'open' | 'closing-soon' | 'upcoming' | 'closed' | 'ongoing'
    benefitHighlight: jsonb('benefit_highlight').$type<BilingualText>().notNull(),
    benefits: jsonb('benefits').$type<BilingualText[]>().notNull(),
    eligibilitySummary: jsonb('eligibility_summary').$type<BilingualText[]>().notNull(),
    eligibilityCriteria: jsonb('eligibility_criteria').$type<EligibilityCriteria>().notNull(),
    requiredDocuments: jsonb('required_documents').$type<BilingualText[]>().notNull(),
    applicationProcess: jsonb('application_process').$type<BilingualText[]>().notNull(),
    applyUrl: text('apply_url').notNull(),
    lastDate: text('last_date'),
    vacancies: integer('vacancies'),
    qualification: jsonb('qualification').$type<BilingualText>(),
    scholarshipAmount: jsonb('scholarship_amount').$type<BilingualText>(),
    tags: jsonb('tags').$type<string[]>().notNull(),
    guideImages: jsonb('guide_images').$type<GuideImage[]>(),
    faqs: jsonb('faqs').$type<FaqItem[]>(),
    isVerified: boolean('is_verified').default(true).notNull(),
    verifiedAt: timestamp('verified_at').notNull(),
    officialSourceName: jsonb('official_source_name').$type<BilingualText>().notNull(),
    officialPortalUrl: text('official_portal_url').notNull(),
    notificationRef: text('notification_ref'),
    verificationMethod: jsonb('verification_method').$type<BilingualText>().notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    isPopular: boolean('is_popular').default(false).notNull(),
    reviewStatus: text('review_status').default('published').notNull(), // 'pending' | 'published' | 'rejected'
    publishedAt: timestamp('published_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_yojana_type').on(table.type),
    index('idx_yojana_state').on(table.stateCode),
    index('idx_yojana_category').on(table.category),
    index('idx_yojana_status').on(table.status),
  ]
);
