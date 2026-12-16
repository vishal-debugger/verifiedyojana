import React, { useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, ExternalLink, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { matchEligibleRecords } from '../lib/eligibility';
import type { Language, YojanaRecord } from '../types/yojana';

interface PersonalizedFinderProps {
  lang: Language;
}

export default function PersonalizedFinder({ lang }: PersonalizedFinderProps) {
  const [state, setState] = useState('UP');
  const [age, setAge] = useState<string>('24');
  const [occupation, setOccupation] = useState('all');
  const [category, setCategory] = useState('all');
  const [income, setIncome] = useState<string>('300000');

  const matches = useMemo(() => {
    const parsedAge = age ? Number(age) : undefined;
    const parsedIncome = income && income !== 'any' ? Number(income) : undefined;
    return matchEligibleRecords({
      state,
      age: parsedAge,
      occupation,
      category,
      annualIncomeInr: parsedIncome,
    });
  }, [state, age, occupation, category, income]);

  const topMatches = matches.slice(0, 3);

  const resetForm = () => {
    setState('UP');
    setAge('24');
    setOccupation('all');
    setCategory('all');
    setIncome('300000');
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
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy-800">
            <Sparkles className="h-3.5 w-3.5 text-verified-600" />
            {lang === 'hi' ? 'व्यक्तिगत योजना खोजक' : 'Personalized Scheme Finder'}
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            {lang === 'hi'
              ? 'अपनी प्रोफ़ाइल के अनुसार पात्र योजनाएं खोजें'
              : 'Find Schemes Tailored to Your Profile'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {lang === 'hi'
              ? 'अपना राज्य, आयु, व्यवसाय और आय चुनें — तुरंत सत्यापित सरकारी लाभ देखें।'
              : 'Select your state, age, occupation, and income bracket to instantly filter eligible benefits.'}
          </p>
        </div>

        <button
          type="button"
          onClick={resetForm}
          className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-navy-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'रीसेट' : 'Reset'}
        </button>
      </div>

      {/* Filter Controls */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            {lang === 'hi' ? 'राज्य / स्तर' : 'State / UT'}
          </label>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
          >
            <option value="UP">{lang === 'hi' ? 'उत्तर प्रदेश (UP)' : 'Uttar Pradesh (UP)'}</option>
            <option value="all">{lang === 'hi' ? 'सभी राज्य / केंद्र सरकार' : 'All India (Central Govt)'}</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            {lang === 'hi' ? 'आयु (वर्ष)' : 'Age (Years)'}
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="24"
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            {lang === 'hi' ? 'प्रोफ़ाइल / व्यवसाय' : 'Profile / Occupation'}
          </label>
          <select
            value={occupation}
            onChange={(e) => setOccupation(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
          >
            <option value="all">{lang === 'hi' ? 'सभी प्रोफ़ाइल' : 'All Profiles'}</option>
            <option value="student">{lang === 'hi' ? 'छात्र / विद्यार्थी' : 'Student'}</option>
            <option value="farmer">{lang === 'hi' ? 'किसान' : 'Farmer'}</option>
            <option value="unemployed">{lang === 'hi' ? 'नौकरी की तलाश (बेरोजगार)' : 'Job Seeker'}</option>
            <option value="self-employed">{lang === 'hi' ? 'कारीगर / स्वरोजगार' : 'Artisan / Self-Employed'}</option>
            <option value="woman">{lang === 'hi' ? 'महिला / बालिका' : 'Woman / Girl Child'}</option>
            <option value="senior-citizen">{lang === 'hi' ? 'वरिष्ठ नागरिक (60+)' : 'Senior Citizen (60+)'}</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            {lang === 'hi' ? 'सामाजिक श्रेणी' : 'Category'}
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
          >
            <option value="all">{lang === 'hi' ? 'सभी श्रेणियां' : 'All Categories'}</option>
            <option value="general">General</option>
            <option value="obc">OBC</option>
            <option value="sc">SC</option>
            <option value="st">ST</option>
            <option value="ews">EWS</option>
            <option value="minority">{lang === 'hi' ? 'अल्पसंख्यक' : 'Minority'}</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            {lang === 'hi' ? 'वार्षिक पारिवारिक आय' : 'Annual Income'}
          </label>
          <select
            value={income}
            onChange={(e) => setIncome(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-navy-900 focus:border-navy-600 focus:bg-white focus:outline-none"
          >
            <option value="100000">{lang === 'hi' ? '₹1 लाख से कम' : 'Up to ₹1 Lakh'}</option>
            <option value="250000">{lang === 'hi' ? '₹2.5 लाख से कम' : 'Up to ₹2.5 Lakh'}</option>
            <option value="300000">{lang === 'hi' ? '₹3 लाख से कम' : 'Up to ₹3 Lakh'}</option>
            <option value="500000">{lang === 'hi' ? '₹5 लाख से कम' : 'Up to ₹5 Lakh'}</option>
            <option value="any">{lang === 'hi' ? 'कोई आय सीमा नहीं' : 'Any Income'}</option>
          </select>
        </div>
      </div>

      {/* Live Match Summary & Preview Cards */}
      <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-verified-100 text-verified-700">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <p className="text-sm font-bold text-navy-900">
              <span className="text-verified-700">{matches.length}</span>{' '}
              {lang === 'hi' ? 'पात्र सत्यापित अवसर मिले' : 'eligible verified opportunities found'}
            </p>
          </div>
          <a
            href={`/search?state=${encodeURIComponent(state)}${lang === 'hi' ? '&lang=hi' : ''}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:text-verified-700"
          >
            <span>{lang === 'hi' ? 'खोज पृष्ठ पर सभी देखें' : 'View all matches in Search'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {topMatches.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {topMatches.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold text-white">
                      {item.stateName[lang] || item.stateName.en}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-verified-700">
                      <BadgeCheck className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'सत्यापित' : 'Verified'}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-navy-900 line-clamp-2">
                    {item.title[lang] || item.title.en}
                  </h3>
                  <p className="mt-1.5 text-xs font-semibold text-verified-700">
                    {item.benefitHighlight[lang] || item.benefitHighlight.en}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                  <a
                    href={getDetailHref(item)}
                    className="text-xs font-bold text-navy-900 hover:underline"
                  >
                    {lang === 'hi' ? 'विवरण देखें →' : 'View Details →'}
                  </a>
                  <a
                    href={item.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy-900"
                  >
                    {lang === 'hi' ? 'पोर्टल' : 'Portal'}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            {lang === 'hi'
              ? 'इस संयोजन के लिए कोई सीधा मिलान नहीं मिला। कृपया आय या प्रोफ़ाइल फ़िल्टर बदलकर देखें।'
              : 'No exact match for this specific combination. Try broadening your occupation or income filter.'}
          </p>
        )}
      </div>
    </div>
  );
}
