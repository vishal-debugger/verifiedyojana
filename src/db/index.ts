import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

type EnvResolver = (key: string) => string | undefined;

let runtimeResolver: EnvResolver | null = null;

/**
 * Allows Astro middleware to plug in `astro:env/server` `getSecret`
 * so Cloudflare Workers runtime secrets are resolved without breaking
 * standalone Node/tsx scripts (like `src/db/seed.ts`).
 */
export function registerEnvResolver(resolver: EnvResolver) {
  runtimeResolver = resolver;
}

export function getEnvVar(key: string): string | undefined {
  if (runtimeResolver) {
    const val = runtimeResolver(key);
    if (val) return val;
  }
  if (typeof process !== 'undefined' && process.env?.[key]) {
    return process.env[key];
  }
  if (typeof import.meta !== 'undefined') {
    const metaEnv = (import.meta as { env?: Record<string, string | undefined> }).env;
    if (metaEnv?.[key]) return metaEnv[key];
  }
  return undefined;
}

export function getDatabaseUrl(): string | undefined {
  return getEnvVar('DATABASE_URL');
}

export function getDb() {
  const url = getDatabaseUrl();
  if (!url) return null;
  const sql = neon(url);
  return drizzle(sql, { schema });
}
