import type { APIRoute } from 'astro';
import { getAllRecords } from '../db/repository';
import { getSiteUrl } from '../lib/seo';

export const prerender = false;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ url }) => {
  const siteUrl = url.origin || getSiteUrl();
  const records = await getAllRecords();

  const staticPaths = ['/', '/schemes', '/jobs', '/scholarships', '/updates', '/about'];
  const urls: Array<{ loc: string; lastmod?: string; priority: string }> = [];

  for (const p of staticPaths) {
    urls.push({ loc: `${siteUrl}${p}`, priority: p === '/' ? '1.0' : '0.8' });
    urls.push({ loc: `${siteUrl}${p}?lang=hi`, priority: p === '/' ? '0.9' : '0.7' });
  }

  for (const r of records) {
    const prefix =
      r.type === 'job'
        ? '/jobs'
        : r.type === 'scholarship'
          ? '/scholarships'
          : r.type === 'update'
            ? '/updates'
            : '/schemes';
    const path = `${prefix}/${r.slug}`;
    urls.push({ loc: `${siteUrl}${path}`, lastmod: r.updatedAt, priority: '0.9' });
    urls.push({ loc: `${siteUrl}${path}?lang=hi`, lastmod: r.updatedAt, priority: '0.8' });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
};
