import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

export function getDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    (typeof import.meta !== 'undefined' ? (import.meta as { env?: Record<string, string> }).env?.DATABASE_URL : undefined)
  );
}

export function getDb() {
  const url = getDatabaseUrl();
  if (!url) return null;
  const sql = neon(url);
  return drizzle(sql, { schema });
}
