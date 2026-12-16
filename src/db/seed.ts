import { YOJANA_RECORDS } from '../data/yojanaRecords.ts';
import { getDb } from './index.ts';
import { upsertYojanaRecord } from './repository.ts';

async function main() {
  const db = getDb();
  if (!db) {
    console.error('ERROR: DATABASE_URL is not set. Add DATABASE_URL to your environment or .env file.');
    process.exit(1);
  }

  console.log(`Seeding ${YOJANA_RECORDS.length} verified records into PostgreSQL...`);
  for (const record of YOJANA_RECORDS) {
    await upsertYojanaRecord(record);
    console.log(`  ✓ ${record.id} (${record.slug})`);
  }
  console.log('Database seed complete!');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
