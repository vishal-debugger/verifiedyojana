import type { APIRoute } from 'astro';
import { getSearchProvider } from '../../lib/search';
import type {
  ApplicationStatus,
  GovernmentLevel,
  Language,
  RecordType,
  SchemeCategory,
} from '../../types/yojana';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  try {
    const provider = getSearchProvider();

    const query = url.searchParams.get('q') ?? '';
    const type = (url.searchParams.get('type') ?? 'all') as RecordType | 'all';
    const category = (url.searchParams.get('category') ?? 'all') as SchemeCategory | 'all';
    const state = url.searchParams.get('state') ?? 'all';
    const status = (url.searchParams.get('status') ?? 'all') as ApplicationStatus | 'all';
    const level = (url.searchParams.get('level') ?? 'all') as GovernmentLevel | 'all';
    const sort = (url.searchParams.get('sort') ?? 'relevance') as
      | 'relevance'
      | 'newest'
      | 'popular'
      | 'closing-soon';
    const lang = (url.searchParams.get('lang') ?? 'en') as Language;
    const page = Number(url.searchParams.get('page') ?? '1') || 1;
    const limit = Number(url.searchParams.get('limit') ?? '12') || 12;

    const result = await provider.search({
      query,
      type,
      category,
      state,
      status,
      level,
      sort,
      lang,
      page,
      limit,
    });

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
    });
  } catch (error) {
    console.error('Search API error:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to execute search query',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }
    );
  }
};
