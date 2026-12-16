import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Lock, PlusCircle, Loader2 } from 'lucide-react';
import { CATEGORIES } from '../data/categories';

export default function AdminPublisher() {
  const [secret, setSecret] = useState('');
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
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900">
          <Lock className="h-4 w-4" />
          Admin Secret (from .env ADMIN_SECRET)
        </label>
        <input
          type="password"
          required
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder="Enter ADMIN_SECRET"
          className="mt-2 w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-medium focus:outline-none"
        />
      </div>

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
        <span>Save & Publish to PostgreSQL</span>
      </button>
    </form>
  );
}
