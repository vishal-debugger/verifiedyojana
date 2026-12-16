import { getAllRecords } from '../../db/repository';
import type { SearchFilters, SearchResult, YojanaRecord } from '../../types/yojana';
import type { SearchProvider } from './types';

function scoreRecord(record: YojanaRecord, q: string): number {
  if (!q) return 0;
  const query = q.toLowerCase().trim();
  const terms = query.split(/\s+/).filter(Boolean);

  const haystackTitle = `${record.title.en} ${record.title.hi}`.toLowerCase();
  const haystackDept = `${record.department.en} ${record.department.hi} ${record.ministryOrBody.en} ${record.ministryOrBody.hi}`.toLowerCase();
  const haystackSummary = `${record.shortSummary.en} ${record.shortSummary.hi} ${record.stateName.en} ${record.stateName.hi}`.toLowerCase();
  const haystackTags = record.tags.join(' ').toLowerCase();

  let score = 0;

  if (haystackTitle.includes(query)) score += 20;
  if (haystackTags.includes(query)) score += 12;

  for (const term of terms) {
    if (haystackTitle.includes(term)) score += 10;
    if (haystackTags.includes(term)) score += 6;
    if (haystackDept.includes(term)) score += 5;
    if (haystackSummary.includes(term)) score += 3;
  }

  return score;
}

export class LocalSearchProvider implements SearchProvider {
  readonly name = 'local' as const;

  async search(filters: SearchFilters): Promise<SearchResult> {
    const start = Date.now();
    const query = filters.query?.trim() ?? '';
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(50, Math.max(1, filters.limit ?? 12));

    const allRecords = await getAllRecords();

    // Score and text-filter first
    const textMatched = allRecords.map((record) => ({
      record,
      score: query ? scoreRecord(record, query) : 1,
    }))
      .filter(({ score }) => (query ? score > 0 : true));

    // Compute facets on text-matched set (before narrow filters)
    const facets = {
      types: {} as Record<string, number>,
      categories: {} as Record<string, number>,
      states: {} as Record<string, number>,
      statuses: {} as Record<string, number>,
    };

    for (const { record } of textMatched) {
      facets.types[record.type] = (facets.types[record.type] ?? 0) + 1;
      facets.categories[record.category] = (facets.categories[record.category] ?? 0) + 1;
      facets.states[record.stateCode] = (facets.states[record.stateCode] ?? 0) + 1;
      facets.statuses[record.status] = (facets.statuses[record.status] ?? 0) + 1;
    }

    // Apply structured filters
    const filtered = textMatched.filter(({ record }) => {
      if (filters.type && filters.type !== 'all' && record.type !== filters.type) return false;
      if (filters.category && filters.category !== 'all' && record.category !== filters.category) return false;
      if (filters.state && filters.state !== 'all') {
        if (filters.state === 'UP') {
          if (record.stateCode !== 'UP' && record.stateCode !== 'IN') return false;
        } else if (record.stateCode !== filters.state) {
          return false;
        }
      }
      if (filters.status && filters.status !== 'all' && record.status !== filters.status) return false;
      if (filters.level && filters.level !== 'all' && record.level !== filters.level) return false;
      return true;
    });

    // Sort
    const sort = filters.sort ?? 'relevance';
    filtered.sort((a, b) => {
      if (sort === 'newest') {
        return b.record.updatedAt.localeCompare(a.record.updatedAt);
      }
      if (sort === 'popular') {
        return Number(Boolean(b.record.isPopular)) - Number(Boolean(a.record.isPopular)) || b.score - a.score;
      }
      if (sort === 'closing-soon') {
        const aDate = a.record.lastDate ?? '9999-12-31';
        const bDate = b.record.lastDate ?? '9999-12-31';
        return aDate.localeCompare(bDate);
      }
      // relevance
      return b.score - a.score || b.record.updatedAt.localeCompare(a.record.updatedAt);
    });

    const total = filtered.length;
    const offset = (page - 1) * limit;
    const items = filtered.slice(offset, offset + limit).map((x) => x.record);

    return {
      items,
      total,
      page,
      limit,
      facets,
      provider: this.name,
      tookMs: Date.now() - start,
    };
  }
}
