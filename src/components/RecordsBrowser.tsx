import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  ExternalLink,
  Landmark,
  LayoutGrid,
  List,
  Users,
} from 'lucide-react';
import type { Language, YojanaRecord } from '../types/yojana';

interface RecordsBrowserProps {
  records: YojanaRecord[];
  lang: Language;
  columns?: 2 | 3;
}

const STORAGE_KEY = 'vy_view_mode';

const STATUS_LABELS: Record<string, { en: string; hi: string; classes: string }> = {
  open: {
    en: 'Open Now',
    hi: 'आवेदन चालू',
    classes: 'bg-verified-50 text-verified-700 border-verified-200',
  },
  'closing-soon': {
    en: 'Closing Soon',
    hi: 'अंतिम तिथि निकट',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  ongoing: {
    en: 'Ongoing',
    hi: 'निरंतर चालू',
    classes: 'bg-navy-50 text-navy-700 border-navy-200',
  },
  upcoming: {
    en: 'Upcoming',
    hi: 'आगामी',
    classes: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  closed: {
    en: 'Closed',
    hi: 'बंद',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export default function RecordsBrowser({ records, lang, columns = 3 }: RecordsBrowserProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'list' || saved === 'grid') setViewMode(saved);
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const changeView = (mode: 'grid' | 'list') => {
    setViewMode(mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage access issues
    }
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

  const gridClass =
    columns === 2 ? 'grid gap-5 sm:grid-cols-2' : 'grid gap-5 md:grid-cols-2 lg:grid-cols-3';

  return (
    <div>
      {/* Toolbar: Count + Grid/List Toggle */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">
          <span className="font-extrabold text-navy-900">{records.length}</span>{' '}
          {lang === 'hi' ? 'सत्यापित रिकॉर्ड' : 'verified listings'}
        </p>

        <div
          className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
          role="group"
          aria-label="View mode"
        >
          <button
            type="button"
            onClick={() => changeView('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'grid'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'ग्रिड' : 'Grid'}</span>
          </button>
          <button
            type="button"
            onClick={() => changeView('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'list'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>{lang === 'hi' ? 'सूची' : 'List'}</span>
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className={gridClass}>
          {records.map((record) => {
            const st = STATUS_LABELS[record.status] ?? STATUS_LABELS.ongoing;
            const detailUrl = getDetailHref(record);
            return (
              <article key={record.id} className="card-surface flex h-full flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                        <Landmark className="h-3 w-3 text-verified-400" />
                        {record.stateName[lang] || record.stateName.en}
                      </span>
                      <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.classes}`}>
                        {st[lang]}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-verified-200 bg-verified-50 px-2.5 py-0.5 text-xs font-semibold text-verified-700">
                      <BadgeCheck className="h-3.5 w-3.5 text-verified-600" />
                      {lang === 'hi' ? 'सत्यापित' : 'Verified'}
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-base font-bold leading-snug text-navy-900">
                    <a href={detailUrl} className="hover:text-navy-700 transition">
                      {record.title[lang] || record.title.en}
                    </a>
                  </h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {record.department[lang] || record.department.en}
                  </p>
                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {record.shortSummary[lang] || record.shortSummary.en}
                  </p>
                  <div className="mt-3.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2">
                    <p className="text-xs font-bold text-navy-800">
                      {record.benefitHighlight[lang] || record.benefitHighlight.en}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {record.lastDate
                        ? `${lang === 'hi' ? 'अंतिम तिथि:' : 'Last Date:'} ${record.lastDate}`
                        : `${lang === 'hi' ? 'स्रोत:' : 'Source:'} ${record.publishedAt}`}
                    </span>
                    {typeof record.vacancies === 'number' && (
                      <span className="inline-flex items-center gap-1 font-semibold text-navy-800">
                        <Users className="h-3.5 w-3.5 text-navy-600" />
                        {record.vacancies.toLocaleString('en-IN')} {lang === 'hi' ? 'पद' : 'Vacancies'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={detailUrl}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition"
                    >
                      <span>{lang === 'hi' ? 'विवरण देखें' : 'View Details'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                    <a
                      href={record.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-verified-300 hover:bg-verified-50 hover:text-verified-700 transition"
                    >
                      <span>{lang === 'hi' ? 'आधिकारिक पोर्टल' : 'Official Portal'}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="space-y-3">
          {records.map((record) => {
            const st = STATUS_LABELS[record.status] ?? STATUS_LABELS.ongoing;
            const detailUrl = getDetailHref(record);
            return (
              <article
                key={record.id}
                className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                      <Landmark className="h-3 w-3 text-verified-400" />
                      {record.stateName[lang] || record.stateName.en}
                    </span>
                    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.classes}`}>
                      {st[lang]}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-verified-200 bg-verified-50 px-2 py-0.5 text-[11px] font-semibold text-verified-700">
                      <BadgeCheck className="h-3 w-3 text-verified-600" />
                      {lang === 'hi' ? 'सत्यापित' : 'Verified'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 ml-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {record.lastDate
                        ? `${lang === 'hi' ? 'अंतिम तिथि:' : 'Last Date:'} ${record.lastDate}`
                        : `${lang === 'hi' ? 'स्रोत:' : 'Source:'} ${record.publishedAt}`}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-navy-900">
                    <a href={detailUrl} className="hover:text-navy-700 transition">
                      {record.title[lang] || record.title.en}
                    </a>
                  </h3>

                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {record.department[lang] || record.department.en} ·{' '}
                    <span className="font-bold text-navy-800">
                      {record.benefitHighlight[lang] || record.benefitHighlight.en}
                    </span>
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={detailUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition"
                  >
                    <span>{lang === 'hi' ? 'विवरण देखें' : 'View Details'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={record.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-verified-300 hover:bg-verified-50 hover:text-verified-700 transition"
                  >
                    <span>{lang === 'hi' ? 'पोर्टल' : 'Portal'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
