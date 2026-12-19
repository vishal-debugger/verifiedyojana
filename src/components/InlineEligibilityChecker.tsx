import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, ExternalLink, ShieldCheck } from 'lucide-react';
import type { EligibilityCriteria, Language } from '../types/yojana';

interface InlineEligibilityCheckerProps {
  criteria: EligibilityCriteria;
  applyUrl: string;
  lang: Language;
  stateName: string;
}

export default function InlineEligibilityChecker({
  criteria,
  applyUrl,
  lang,
  stateName,
}: InlineEligibilityCheckerProps) {
  const [residentMatch, setResidentMatch] = useState<'yes' | 'no'>('yes');
  const [age, setAge] = useState<string>(
    typeof criteria.minAge === 'number' ? String(Math.max(criteria.minAge, 22)) : '25'
  );
  const [gender, setGender] = useState<'female' | 'male'>(
    criteria.gender === 'female' ? 'female' : 'female'
  );
  const [income, setIncome] = useState<string>('200000');
  const [checked, setChecked] = useState(false);

  const parsedAge = Number(age);
  const parsedIncome = Number(income);

  const isStateOk = criteria.states.includes('all') || residentMatch === 'yes';
  const isAgeOk =
    Number.isNaN(parsedAge)
      ? true
      : (typeof criteria.minAge !== 'number' || parsedAge >= criteria.minAge) &&
        (typeof criteria.maxAge !== 'number' || parsedAge <= criteria.maxAge);
  const isGenderOk =
    !criteria.gender || criteria.gender === 'all' || criteria.gender === gender;
  const isIncomeOk =
    typeof criteria.maxAnnualIncomeInr !== 'number' ||
    Number.isNaN(parsedIncome) ||
    parsedIncome <= criteria.maxAnnualIncomeInr;

  const isEligible = isStateOk && isAgeOk && isGenderOk && isIncomeOk;

  const reasons: string[] = [];
  if (!isStateOk) {
    reasons.push(
      lang === 'hi'
        ? `यह योजना मुख्य रूप से ${stateName} के निवासियों के लिए है।`
        : `This listing is primarily for residents of ${stateName}.`
    );
  }
  if (!isAgeOk) {
    reasons.push(
      lang === 'hi'
        ? `आयु सीमा ${criteria.minAge ?? 0} से ${criteria.maxAge ?? 'अधिकतम'} वर्ष होनी चाहिए।`
        : `Required age range is ${criteria.minAge ?? 0} to ${criteria.maxAge ?? 'any'} years.`
    );
  }
  if (!isGenderOk) {
    reasons.push(
      lang === 'hi'
        ? 'यह योजना केवल महिला आवेदकों के लिए है।'
        : 'This scheme is exclusively for female applicants.'
    );
  }
  if (!isIncomeOk && typeof criteria.maxAnnualIncomeInr === 'number') {
    reasons.push(
      lang === 'hi'
        ? `वार्षिक पारिवारिक आय ₹${criteria.maxAnnualIncomeInr.toLocaleString('en-IN')} से कम होनी चाहिए।`
        : `Annual family income must be up to ₹${criteria.maxAnnualIncomeInr.toLocaleString('en-IN')}.`
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-verified-600" />
        <h2 className="text-lg font-extrabold text-navy-900">
          {lang === 'hi'
            ? 'पात्रता जांचें (Instant Eligibility Checker)'
            : 'Instant Eligibility Checker'}
        </h2>
      </div>
      <p className="mt-1 text-xs text-slate-600">
        {lang === 'hi'
          ? 'फॉर्म भरने से पहले नीचे दिए गए आसान सवालों से तुरंत अपनी पात्रता जांचें।'
          : 'Answer these quick questions to verify if you meet the primary criteria before applying.'}
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {!criteria.states.includes('all') && (
          <div>
            <label className="block text-xs font-bold text-slate-600">
              {lang === 'hi' ? `क्या आप ${stateName} के निवासी हैं?` : `Resident of ${stateName}?`}
            </label>
            <select
              value={residentMatch}
              onChange={(e) => {
                setResidentMatch(e.target.value as 'yes' | 'no');
                setChecked(false);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900"
            >
              <option value="yes">{lang === 'hi' ? 'हाँ (Yes)' : 'Yes'}</option>
              <option value="no">{lang === 'hi' ? 'नहीं (No)' : 'No'}</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-600">
            {lang === 'hi' ? 'आपकी आयु (वर्ष)' : 'Your Age (Years)'}
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={age}
            onChange={(e) => {
              setAge(e.target.value);
              setChecked(false);
            }}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900"
          />
        </div>

        {criteria.gender === 'female' && (
          <div>
            <label className="block text-xs font-bold text-slate-600">
              {lang === 'hi' ? 'आवेदक का लिंग' : 'Applicant Gender'}
            </label>
            <select
              value={gender}
              onChange={(e) => {
                setGender(e.target.value as 'female' | 'male');
                setChecked(false);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900"
            >
              <option value="female">{lang === 'hi' ? 'महिला (Female)' : 'Female'}</option>
              <option value="male">{lang === 'hi' ? 'पुरुष (Male)' : 'Male'}</option>
            </select>
          </div>
        )}

        {typeof criteria.maxAnnualIncomeInr === 'number' && (
          <div>
            <label className="block text-xs font-bold text-slate-600">
              {lang === 'hi' ? 'वार्षिक पारिवारिक आय (₹)' : 'Annual Family Income (₹)'}
            </label>
            <input
              type="number"
              min={0}
              step={10000}
              value={income}
              onChange={(e) => {
                setIncome(e.target.value);
                setChecked(false);
              }}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-navy-900"
            />
          </div>
        )}
      </div>

      <div className="mt-4">
        <button
          type="button"
          onClick={() => setChecked(true)}
          className="rounded-xl bg-navy-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-navy-800 transition"
        >
          {lang === 'hi' ? 'पात्रता जांचें (Check Eligibility)' : 'Check Eligibility'}
        </button>
      </div>

      {checked && (
        <div
          className={`mt-4 rounded-xl border p-4 ${
            isEligible
              ? 'border-verified-200 bg-verified-50 text-verified-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {isEligible ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-verified-600" />
                <div>
                  <p className="text-sm font-extrabold">
                    {lang === 'hi'
                      ? 'बधाई हो! आप इस योजना के प्राथमिक मानदंडों के लिए पात्र प्रतीत होते हैं।'
                      : 'Good news! You appear eligible based on the primary criteria.'}
                  </p>
                  <p className="mt-0.5 text-xs opacity-90">
                    {lang === 'hi'
                      ? 'आवेदन करने से पहले आवश्यक दस्तावेज़ तैयार रखें और आधिकारिक पोर्टल पर अंतिम नियम जांचें।'
                      : 'Keep your required documents ready and confirm final terms on the official portal.'}
                  </p>
                </div>
              </div>
              <a
                href={applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-verified-600 px-4 py-2 text-xs font-bold text-white hover:bg-verified-700"
              >
                <span>{lang === 'hi' ? 'आवेदन करें' : 'Apply Now'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="text-sm font-extrabold">
                  {lang === 'hi'
                    ? 'आपकी दर्ज जानकारी कुछ मानदंडों से मेल नहीं खाती:'
                    : 'Your entered details may not match all criteria:'}
                </p>
                <ul className="mt-1 list-disc pl-4 text-xs space-y-0.5">
                  {reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
