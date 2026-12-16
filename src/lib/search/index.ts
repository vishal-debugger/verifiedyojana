import { LocalSearchProvider } from './localProvider';
import type { SearchProvider } from './types';

let cachedProvider: SearchProvider | null = null;

/**
 * Returns the configured search provider.
 * Future Meilisearch / Typesense adapters can be wired here based on
 * process.env.SEARCH_PROVIDER without changing any callers.
 */
export function getSearchProvider(): SearchProvider {
  if (cachedProvider) return cachedProvider;

  // Currently defaults to LocalSearchProvider; extendable for 'meilisearch' | 'typesense'
  cachedProvider = new LocalSearchProvider();
  return cachedProvider;
}
