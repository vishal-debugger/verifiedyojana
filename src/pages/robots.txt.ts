import type { APIRoute } from 'astro';
import { getSiteUrl } from '../lib/seo';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const siteUrl = url.origin || getSiteUrl();
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${siteUrl}/sitemap.xml
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
