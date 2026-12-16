import type { SearchFilters, SearchResult } from '../../types/yojana';

export interface SearchProvider {
  readonly name: 'local' | 'meilisearch' | 'typesense';
  search(filters: SearchFilters): Promise<SearchResult>;
}
