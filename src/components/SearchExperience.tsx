import React, { useEffect, useState } from 'react';
import {
  Filter,
  Loader2,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import RecordsBrowser from './RecordsBrowser';
import { CATEGORIES, STATES } from '../data/categories';
import type { Language, SearchResult } from '../types/yojana';

interface SearchExperienceProps {
  lang: Language;
  initialQuery: string;
  initialType: string;
  initialCategory: string;
  initialState: string;
  initialStatus: string;
  initialSort: string;
  initialResult: SearchResult;
}

export default function SearchExperience({
  lang,
  initialQuery,
  initialType,
  initialCategory,
  initialState,
  initialStatus,
  initialSort,
  initialResult,
}: SearchExperienceProps) {
  const [query, setQuery] = useState(initialQuery);
  const [type, setType] = useState(initialType);
  const [category, setCategory] = useState(initialCategory);
  const [state, setState] = useState(initialState);
  const [status, setStatus] = useState(initialStatus);
  const [sort, setSort] = useState(initialSort);
  const [result, setResult] = useState<SearchResult>(initialResult);
  const [loading, setLoading] = useState(false);

  const runSearch = async (paramsObj: {
    q: string;
    type: string;
    category: string;
    state: string;
    status: string;
    sort: string;
  }) => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (paramsObj.q.trim()) sp.set('q', paramsObj.q.trim());
      if (paramsObj.type !== 'all') sp.set('type', paramsObj.type);
      if (paramsObj.category !== 'all') sp.set('category', paramsObj.category);
      if (paramsObj.state !== 'all') sp.set('state', paramsObj.state);
      if (paramsObj.status !== 'all') sp.set('status', paramsObj.status);
      if (paramsObj.sort !== 'relevance') sp.set('sort', paramsObj.sort);
      if (lang === 'hi') sp.set('lang', 'hi');

      // Update browser URL cleanly without full reload
      const nextUrl = sp.toString() ? `/search?${sp.toString()}` : '/search';
      window.history.replaceState({}, '', nextUrl);

      const res = await fetch(`/api/search?${sp.toString()}&limit=24`);
      if (res.ok) {
        const data: SearchResult = await res.json();
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  };

  // Trigger search when dropdown filters change
  useEffect(() => {
    const isInitial =
      query === initialQuery &&
      type === initialType &&
      category === initialCategory &&
      state === initialState &&
      status === initialStatus &&
      sort === initialSort;
    if (isInitial) return;

    const timer = setTimeout(() => {
      runSearch({ q: query, type, category, state, status, sort });
    }, 150);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, category, state, status, sort]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch({ q: query, type, category, state, status, sort });
  };

  const clearAll = () => {
    setQuery('');
    setType('all');
    setCategory('all');
    setState('all');
    setStatus('all');
    setSort('relevance');
    runSearch({
      q: '',
      type: 'all',
      category: 'all',
      state: 'all',
      status: 'all',
      sort: 'relevance',
    });
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    type !== 'all' ||
    category !== 'all' ||
    state !== 'all' ||
    status !== 'all';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Search Bar Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
          {lang === 'hi' ? 'सत्यापित अवसर खोजें' : 'Search Verified Opportunities'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {lang === 'hi'
            ? 'केंद्र और उत्तर प्रदेश की योजनाएं, सरकारी नौकरियां और छात्रवृत्तियां हिंदी या अंग्रेज़ी में खोजें।'
            : 'Search Central & Uttar Pradesh schemes, government jobs, and scholarships in English or Hindi.'}
        </p>

        <form onSubmit={handleFormSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'योजना, विभाग, नौकरी या कीवर्ड लिखें...'
                  : 'Search by scheme name, department, job, or keyword...'
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm font-medium text-slate-900 focus:border-navy-600 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-navy-800 transition"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>{lang === 'hi' ? 'खोजें' : 'Search'}</span>
          </button>
        </form>
      </div>

      {/* Main Content: Filters + Results */}
      <div className="mt-6 grid gap-6 lg:grid-cols-4">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-navy-900">
                <Filter className="h-4 w-4 text-navy-700" />
                {lang === 'hi' ? 'फ़िल्टर' : 'Filters'}
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                >
                  <X className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'सभी हटाएं' : 'Clear All'}
                </button>
              )}
            </div>

            <div className="mt-4 space-y-4">
              {/* Type Filter */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {lang === 'hi' ? 'प्रकार' : 'Type'}
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
                >
                  <option value="all">{lang === 'hi' ? 'सभी प्रकार' : 'All Types'}</option>
                  <option value="scheme">{lang === 'hi' ? 'योजनाएं (Schemes)' : 'Schemes'}</option>
                  <option value="job">{lang === 'hi' ? 'सरकारी नौकरियां (Jobs)' : 'Government Jobs'}</option>
                  <option value="scholarship">{lang === 'hi' ? 'छात्रवृत्ति (Scholarships)' : 'Scholarships'}</option>
                  <option value="update">{lang === 'hi' ? 'ताज़ा अपडेट (Updates)' : 'Official Updates'}</option>
                </select>
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {lang === 'hi' ? 'श्रेणी' : 'Category'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
                >
                  <option value="all">{lang === 'hi' ? 'सभी श्रेणियां' : 'All Categories'}</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name[lang]}
                    </option>
                  ))}
                </select>
              </div>

              {/* State Filter */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {lang === 'hi' ? 'राज्य / स्तर' : 'State / Level'}
                </label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
                >
                  {STATES.map((st) => (
                    <option key={st.code} value={st.code}>
                      {st.name[lang]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500">
                  {lang === 'hi' ? 'आवेदन स्थिति' : 'Application Status'}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
                >
                  <option value="all">{lang === 'hi' ? 'सभी स्थितियां' : 'All Statuses'}</option>
                  <option value="open">{lang === 'hi' ? 'आवेदन चालू' : 'Open Now'}</option>
                  <option value="ongoing">{lang === 'hi' ? 'निरंतर चालू' : 'Ongoing'}</option>
                  <option value="closing-soon">{lang === 'hi' ? 'अंतिम तिथि निकट' : 'Closing Soon'}</option>
                  <option value="upcoming">{lang === 'hi' ? 'आगामी' : 'Upcoming'}</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-3">
          {/* Result Bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <p className="text-sm font-semibold text-slate-700">
              <span className="font-extrabold text-navy-900">{result.total}</span>{' '}
              {lang === 'hi' ? 'सत्यापित परिणाम मिले' : 'verified results found'}
              <span className="ml-2 text-xs text-slate-400">({result.tookMs}ms)</span>
            </p>

            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-slate-500">
                {lang === 'hi' ? 'क्रमबद्ध:' : 'Sort:'}
              </label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-900 focus:outline-none"
              >
                <option value="relevance">{lang === 'hi' ? 'प्रासंगिकता' : 'Relevance'}</option>
                <option value="newest">{lang === 'hi' ? 'नवीनतम' : 'Recently Verified'}</option>
                <option value="popular">{lang === 'hi' ? 'लोकप्रिय' : 'Most Popular'}</option>
                <option value="closing-soon">{lang === 'hi' ? 'अंतिम तिथि पहले' : 'Closing Soon'}</option>
              </select>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-4 w-24 rounded bg-slate-200" />
                  <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                  <div className="mt-2 h-4 w-full rounded bg-slate-100" />
                  <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          )}

          {/* Results Grid / List */}
          {!loading && result.items.length > 0 && (
            <RecordsBrowser records={result.items} lang={lang} columns={2} />
          )}

          {/* Empty State */}
          {!loading && result.items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <SearchX className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-navy-900">
                {lang === 'hi'
                  ? 'कोई मेल खाता सत्यापित रिकॉर्ड नहीं मिला'
                  : 'No matching verified records found'}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                {lang === 'hi'
                  ? 'कुछ फ़िल्टर हटाएं या हिंदी/अंग्रेज़ी में सामान्य कीवर्ड के साथ खोजें।'
                  : 'Try clearing some filters or searching with broader keywords in English or Hindi.'}
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-navy-800"
              >
                {lang === 'hi' ? 'सभी फ़िल्टर रीसेट करें' : 'Reset All Filters'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
