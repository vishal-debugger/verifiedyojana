import React, { useEffect, useRef, useState } from 'react';
import { BadgeCheck, Search, ArrowRight, Loader2 } from 'lucide-react';
import type { Language, YojanaRecord } from '../types/yojana';

interface UniversalSearchBarProps {
  lang: Language;
  placeholder: string;
  buttonLabel: string;
  popularLabel: string;
}

const POPULAR_SUGGESTIONS = [
  { label: { en: 'PM-KISAN', hi: 'पीएम-किसान' }, query: 'PM-KISAN' },
  { label: { en: 'Kanya Sumangala (UP)', hi: 'कन्या सुमंगला (यूपी)' }, query: 'Kanya Sumangala' },
  { label: { en: 'UP Scholarship', hi: 'यूपी छात्रवृत्ति' }, query: 'UP Scholarship' },
  { label: { en: 'UPPSC PCS', hi: 'UPPSC PCS' }, query: 'UPPSC' },
  { label: { en: 'Ayushman Bharat', hi: 'आयुष्मान भारत' }, query: 'Ayushman' },
  { label: { en: 'Vishwakarma Yojana', hi: 'विश्वकर्मा योजना' }, query: 'Vishwakarma' },
];

export default function UniversalSearchBar({
  lang,
  placeholder,
  buttonLabel,
  popularLabel,
}: UniversalSearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<YojanaRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&limit=5&lang=${lang}`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.items ?? []);
          setOpen(true);
        }
      } catch {
        // Ignore transient network errors during typeahead
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query, lang]);

  const navigateToSearch = (q: string) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (lang === 'hi') params.set('lang', 'hi');
    window.location.href = `/search?${params.toString()}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateToSearch(query);
  };

  const getDetailHref = (record: YojanaRecord) => {
    const prefix =
      record.type === 'job'
        ? '/jobs'
        : record.type === 'scholarship'
          ? '/scholarships'
          : record.type === 'update'
            ? '/updates'
            : '/schemes';
    return lang === 'hi' ? `${prefix}/${record.slug}?lang=hi` : `${prefix}/${record.slug}`;
  };

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-3xl">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-white p-2 shadow-2xl shadow-navy-950/30 sm:flex-row sm:items-center"
      >
        <div className="relative flex flex-1 items-center">
          <Search className="ml-3 h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (suggestions.length > 0) setOpen(true);
            }}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full bg-transparent px-3 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
          />
          {loading && <Loader2 className="mr-3 h-4 w-4 animate-spin text-navy-600" />}
        </div>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-navy-800 focus:outline-none focus:ring-2 focus:ring-verified-500 focus:ring-offset-2 sm:text-base"
        >
          <span>{buttonLabel}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {/* Instant Typeahead Dropdown */}
      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl">
          <div className="divide-y divide-slate-100">
            {suggestions.map((item) => (
              <a
                key={item.id}
                href={getDetailHref(item)}
                className="flex items-start justify-between gap-3 px-4 py-3 transition hover:bg-slate-50"
              >
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    {item.title[lang] || item.title.en}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.stateName[lang] || item.stateName.en} ·{' '}
                    {item.department[lang] || item.department.en}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-verified-50 px-2 py-0.5 text-[11px] font-semibold text-verified-700">
                  <BadgeCheck className="h-3 w-3" />
                  {lang === 'hi' ? 'सत्यापित' : 'Verified'}
                </span>
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => navigateToSearch(query)}
            className="flex w-full items-center justify-center gap-1.5 border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs font-bold text-navy-800 hover:bg-navy-50"
          >
            <span>
              {lang === 'hi'
                ? `"${query}" के सभी परिणाम देखें`
                : `See all search results for "${query}"`}
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Popular Search Suggestions */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs font-semibold text-slate-300">{popularLabel}</span>
        {POPULAR_SUGGESTIONS.map((s) => (
          <button
            key={s.query}
            type="button"
            onClick={() => navigateToSearch(s.query)}
            className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs transition hover:border-verified-400/50 hover:bg-white/20"
          >
            {s.label[lang]}
          </button>
        ))}
      </div>
    </div>
  );
}
