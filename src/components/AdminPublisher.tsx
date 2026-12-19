import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Lock,
  PlusCircle,
  Loader2,
  RefreshCw,
  Check,
  X,
  ExternalLink,
  Inbox,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import type { YojanaRecord } from '../types/yojana';

export default function AdminPublisher() {
  const [secret, setSecret] = useState('');
  const [pending, setPending] = useState<YojanaRecord[]>([]);
  const [loadingQueue, setLoadingQueue] = useState(false);
  const [queueMessage, setQueueMessage] = useState<string | null>(null);

  const [type, setType] = useState('scheme');
  const [slug, setSlug] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [titleHi, setTitleHi] = useState('');
  const [summaryEn, setSummaryEn] = useState('');
  const [summaryHi, setSummaryHi] = useState('');
  const [departmentEn, setDepartmentEn] = useState('');
  const [stateCode, setStateCode] = useState('UP');
  const [category, setCategory] = useState('women-child');
  const [status, setStatus] = useState('open');
  const [benefitEn, setBenefitEn] = useState('');
  const [applyUrl, setApplyUrl] = useState('');
  const [lastDate, setLastDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const loadPendingQueue = async () => {
    if (!secret.trim()) {
      setQueueMessage('Enter ADMIN_SECRET above first.');
      return;
    }
    setLoadingQueue(true);
    setQueueMessage(null);
    try {
      const res = await fetch('/api/admin/records', {
        headers: { 'x-admin-secret': secret },
      });
      const data = await res.json();
      if (!res.ok) {
        setQueueMessage(data.error || 'Failed to load queue.');
      } else {
        setPending(data.items ?? []);
        if ((data.items ?? []).length === 0) {
          setQueueMessage('No pending auto-sourced items in queue.');
        }
      }
    } catch {
      setQueueMessage('Network error loading pending queue.');
    } finally {
      setLoadingQueue(false);
    }
  };

  const handleReviewAction = async (id: string, reviewStatus: 'published' | 'rejected') => {
    try {
      const res = await fetch('/api/admin/records', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': secret,
        },
        body: JSON.stringify({ id, reviewStatus }),
      });
      if (res.ok) {
        setPending((prev) => prev.filter((item) => item.id !== id));
      } else {
        const data = await res.json();
        setQueueMessage(data.error || 'Failed to update status.');
      }
    } catch {
      setQueueMessage('Network error updating item.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': secret,
        },
        body: JSON.stringify({
          type,
          slug,
          title: { en: titleEn, hi: titleHi || titleEn },
          shortSummary: { en: summaryEn, hi: summaryHi || summaryEn },
          department: { en: departmentEn || 'Government Department', hi: departmentEn || 'सरकारी विभाग' },
          level: stateCode === 'IN' ? 'central' : 'state',
          stateCode,
          category,
          status,
          benefitHighlight: { en: benefitEn, hi: benefitEn },
          applyUrl,
          lastDate: lastDate || undefined,
          isPopular: true,
          reviewStatus: 'published',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ ok: false, msg: data.error || 'Failed to publish record.' });
      } else {
        setFeedback({ ok: true, msg: `Published "${data.slug}" (${data.id}) to PostgreSQL!` });
        setSlug('');
        setTitleEn('');
        setTitleHi('');
        setSummaryEn('');
        setSummaryHi('');
        setBenefitEn('');
        setApplyUrl('');
      }
    } catch {
      setFeedback({ ok: false, msg: 'Network error while saving record.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Admin Secret Bar */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5">
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
          <Lock className="h-4 w-4" />
          Admin Secret (from .env / Cloudflare Secrets)
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            type="password"
            required
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Enter ADMIN_SECRET"
            className="flex-1 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm font-medium focus:outline-none"
          />
          <button
            type="button"
            onClick={loadPendingQueue}
            disabled={loadingQueue}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-2 text-xs font-bold text-white hover:bg-navy-800 disabled:opacity-60"
          >
            {loadingQueue ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
            <span>Load Auto-Sourced Queue</span>
          </button>
        </div>
      </div>

      {/* Pending Auto-Sourced Review Queue */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-navy-900">
            <Inbox className="h-4 w-4 text-verified-600" />
            Auto-Sourced Review Queue ({pending.length})
          </h2>
          <span className="text-xs text-slate-500">1-click Approve &amp; Publish or Reject</span>
        </div>

        {queueMessage && (
          <p className="mt-3 text-sm font-medium text-slate-600">{queueMessage}</p>
        )}

        {pending.length > 0 && (
          <div className="mt-4 divide-y divide-slate-100">
            {pending.map((item) => (
              <div key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      {item.stateCode} · {item.type}
                    </span>
                    <span className="text-xs text-slate-400">{item.updatedAt}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-navy-900">{item.title.en}</h3>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{item.shortSummary.en}</p>
                  <a
                    href={item.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-navy-700 hover:underline"
                  >
                    {item.applyUrl} <ExternalLink className="h-3 w-3" />
                  </a>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleReviewAction(item.id, 'published')}
                    className="inline-flex items-center gap-1 rounded-lg bg-verified-600 px-3 py-2 text-xs font-bold text-white hover:bg-verified-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReviewAction(item.id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Manual Publish Form */}
      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="text-base font-bold text-navy-900">Publish New Scheme / Job Manually</h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-slate-600">Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold">
              <option value="scheme">Scheme (Yojana)</option>
              <option value="job">Government Job</option>
              <option value="scholarship">Scholarship</option>
              <option value="update">Official Update</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600">State / Level</label>
            <select value={stateCode} onChange={(e) => setStateCode(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold">
              <option value="UP">Uttar Pradesh (UP)</option>
              <option value="IN">Central Govt (All India)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold">
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name.en}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-600">Slug (URL ID)*</label>
            <input required value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="up-cm-yuva-udyami-yojana" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Official Apply / Portal URL*</label>
            <input required type="url" value={applyUrl} onChange={(e) => setApplyUrl(e.target.value)} placeholder="https://msme.up.gov.in/" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-600">Title (English)*</label>
            <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="UP CM Yuva Udyami Vikas Abhiyan" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Title (Hindi)</label>
            <input value={titleHi} onChange={(e) => setTitleHi(e.target.value)} placeholder="यूपी सीएम युवा उद्यमी विकास अभियान" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-600">Short Summary (English)*</label>
            <textarea required rows={2} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Short Summary (Hindi)</label>
            <textarea rows={2} value={summaryHi} onChange={(e) => setSummaryHi(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-slate-600">Department</label>
            <input value={departmentEn} onChange={(e) => setDepartmentEn(e.target.value)} placeholder="MSME Dept, UP" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Benefit Highlight</label>
            <input value={benefitEn} onChange={(e) => setBenefitEn(e.target.value)} placeholder="Up to ₹5 Lakh Interest-Free" className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold">
              <option value="open">Open Now</option>
              <option value="ongoing">Ongoing</option>
              <option value="closing-soon">Closing Soon</option>
              <option value="upcoming">Upcoming</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600">Last Date (optional)</label>
            <input type="date" value={lastDate} onChange={(e) => setLastDate(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm" />
          </div>
        </div>

        {feedback && (
          <div className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${feedback.ok ? 'border-verified-200 bg-verified-50 text-verified-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
            {feedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
            <span>{feedback.msg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-sm font-bold text-white hover:bg-navy-800 disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
          <span>Save &amp; Publish to PostgreSQL</span>
        </button>
      </form>
    </div>
  );
}
