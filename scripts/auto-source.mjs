#!/usr/bin/env node
/**
 * Automated Official Scheme, Yojana & Job Collector for VerifiedYojana.com
 * Pulls latest announcements from official .gov.in / .nic.in domains via RSS,
 * optionally enriches & translates via Gemini API, and queues them in PostgreSQL
 * with reviewStatus = 'pending' (never overwriting existing records).
 */

const SITE_URL = (process.env.SITE_URL || 'https://verifiedyojana.k100myaggg.workers.dev').replace(/\/$/, '');
const ADMIN_SECRET = process.env.ADMIN_SECRET;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!ADMIN_SECRET) {
  console.error('ERROR: ADMIN_SECRET is required.');
  process.exit(1);
}

const FEEDS = [
  {
    type: 'scheme',
    stateCode: 'IN',
    url: 'https://news.google.com/rss/search?q=(yojana+OR+scheme)+AND+(site:pib.gov.in+OR+site:newsonair.gov.in+OR+site:ddnews.gov.in)&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    type: 'scheme',
    stateCode: 'UP',
    url: 'https://news.google.com/rss/search?q=("Uttar+Pradesh"+OR+UP)+(yojana+OR+scheme)+AND+(site:up.gov.in+OR+site:newsonair.gov.in+OR+site:pib.gov.in)&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    type: 'job',
    stateCode: 'IN',
    url: 'https://news.google.com/rss/search?q=(recruitment+OR+notification+OR+vacancy)+AND+(site:ssc.gov.in+OR+site:upsc.gov.in+OR+site:uppsc.up.nic.in+OR+site:upsssc.gov.in+OR+site:employmentnews.gov.in)&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    type: 'scholarship',
    stateCode: 'IN',
    url: 'https://news.google.com/rss/search?q=scholarship+AND+(site:scholarships.gov.in+OR+site:scholarship.up.gov.in+OR+site:pib.gov.in)&hl=en-IN&gl=IN&ceid=IN:en',
  },
];

function decodeXml(str = '') {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractTag(block, tag) {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return match ? decodeXml(match[1]) : '';
}

function toSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

async function enrichWithGemini(title, description, defaultType, defaultState) {
  if (!GEMINI_API_KEY) return null;
  try {
    const prompt = `Convert this Indian government announcement into a concise JSON object for VerifiedYojana.com.
Title: ${title}
Description: ${description}
Return ONLY valid JSON with keys:
{
  "titleEn": "clean English title",
  "titleHi": "accurate Hindi title",
  "summaryEn": "1-2 sentence English summary",
  "summaryHi": "1-2 sentence Hindi summary",
  "category": "one of: agriculture, education, healthcare, housing, employment, women-child, social-welfare, business-msme",
  "stateCode": "UP or IN",
  "benefitHighlightEn": "short benefit or pay highlight"
}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function run() {
  let queued = 0;
  let skipped = 0;

  for (const feed of FEEDS) {
    console.log(`Checking ${feed.type} (${feed.stateCode}) feed...`);
    const res = await fetch(feed.url, {
      headers: { 'User-Agent': 'VerifiedYojana-AutoSource/1.0' },
    });
    if (!res.ok) {
      console.warn(`  Feed returned ${res.status}, skipping.`);
      continue;
    }

    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)]
      .map((m) => m[1])
      .slice(0, 5);

    for (const block of items) {
      const rawTitle = extractTag(block, 'title').replace(/\s+-\s+[^-]+$/, '').trim();
      const link = extractTag(block, 'link');
      const sourceName = extractTag(block, 'source') || 'Official Government Source';
      const rawDesc = extractTag(block, 'description').replace(/<[^>]+>/g, '').trim();

      if (!rawTitle || !link) continue;

      const slug = toSlug(rawTitle);
      if (!slug) continue;

      const ai = await enrichWithGemini(rawTitle, rawDesc, feed.type, feed.stateCode);
      const stateCode = ai?.stateCode === 'UP' || feed.stateCode === 'UP' ? 'UP' : 'IN';

      const payload = {
        slug,
        type: feed.type,
        title: {
          en: ai?.titleEn || rawTitle,
          hi: ai?.titleHi || rawTitle,
        },
        shortSummary: {
          en: ai?.summaryEn || rawDesc || rawTitle,
          hi: ai?.summaryHi || rawDesc || rawTitle,
        },
        department: {
          en: sourceName,
          hi: sourceName,
        },
        level: stateCode === 'IN' ? 'central' : 'state',
        stateCode,
        category: ai?.category || (feed.type === 'job' ? 'employment' : feed.type === 'scholarship' ? 'education' : 'social-welfare'),
        status: 'open',
        benefitHighlight: {
          en: ai?.benefitHighlightEn || `Sourced from ${sourceName}`,
          hi: ai?.benefitHighlightEn || `${sourceName} से प्राप्त`,
        },
        applyUrl: link,
        reviewStatus: 'pending',
        skipIfExists: true,
        verification: {
          isVerified: true,
          verifiedAt: new Date().toISOString().slice(0, 10),
          officialSourceName: { en: sourceName, hi: sourceName },
          officialPortalUrl: link,
          verificationMethod: {
            en: `Auto-sourced from ${sourceName} official feed (pending admin review).`,
            hi: `${sourceName} आधिकारिक फ़ीड से स्वतः प्राप्त (समीक्षा लंबित)।`,
          },
        },
      };

      const postRes = await fetch(`${SITE_URL}/api/admin/records`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': ADMIN_SECRET,
        },
        body: JSON.stringify(payload),
      });

      const postData = await postRes.json();
      if (postData.skipped) {
        skipped++;
      } else if (postRes.ok) {
        queued++;
        console.log(`  + Queued for review: ${slug}`);
      } else {
        console.warn(`  ! Failed ${slug}:`, postData.error);
      }
    }
  }

  console.log(`Auto-source finished. Queued=${queued}, SkippedExisting=${skipped}`);
}

run().catch((err) => {
  console.error('Auto-source error:', err);
  process.exit(1);
});
