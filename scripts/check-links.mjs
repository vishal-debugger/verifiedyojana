#!/usr/bin/env node
/**
 * Link Health Checker for VerifiedYojana.com
 * Verifies DNS resolution for every applyUrl and officialPortalUrl in PostgreSQL.
 */
import dns from 'node:dns/promises';
import { getAllRecords } from '../src/db/repository.ts';

async function main() {
  const records = await getAllRecords();
  const seen = new Set();
  let failures = 0;

  for (const r of records) {
    for (const url of [r.applyUrl, r.verification.officialPortalUrl]) {
      if (!url || seen.has(url)) continue;
      seen.add(url);
      try {
        const host = new URL(url).hostname;
        await dns.lookup(host);
        console.log(`OK   ${host} (${url})`);
      } catch (err) {
        failures++;
        console.error(`FAIL ${r.slug} -> ${url} (${err.code || err.message})`);
      }
    }
  }

  console.log(`\nChecked ${seen.size} unique URLs. Failures: ${failures}`);
  if (failures > 0) process.exit(1);
}

main();
