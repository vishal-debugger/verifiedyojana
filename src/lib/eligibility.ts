import { YOJANA_RECORDS } from '../data/yojanaRecords';
import type { YojanaRecord } from '../types/yojana';

export interface EligibilityProfile {
  state: string; // e.g. 'UP', 'IN', 'all'
  age?: number;
  occupation?: string; // 'farmer' | 'student' | 'unemployed' | 'self-employed' | 'senior-citizen' | 'woman' | 'all'
  category?: string; // 'general' | 'obc' | 'sc' | 'st' | 'ews' | 'minority' | 'all'
  annualIncomeInr?: number;
  gender?: 'all' | 'female' | 'male';
}

export function matchEligibleRecords(profile: EligibilityProfile): YojanaRecord[] {
  return YOJANA_RECORDS.filter((record) => {
    const c = record.eligibilityCriteria;

    // State check: Central ('all') schemes apply everywhere; state schemes must match
    if (profile.state && profile.state !== 'all') {
      const stateMatch = c.states.includes('all') || c.states.includes(profile.state);
      if (!stateMatch) return false;
    }

    // Age check
    if (typeof profile.age === 'number' && !Number.isNaN(profile.age)) {
      if (typeof c.minAge === 'number' && profile.age < c.minAge) return false;
      if (typeof c.maxAge === 'number' && profile.age > c.maxAge) return false;
    }

    // Gender check
    if (profile.gender && profile.gender !== 'all') {
      if (c.gender && c.gender !== 'all' && c.gender !== profile.gender) return false;
    }

    // Occupation check
    if (profile.occupation && profile.occupation !== 'all') {
      if (
        c.occupations &&
        !c.occupations.includes('all') &&
        !c.occupations.includes(profile.occupation as never)
      ) {
        return false;
      }
    }

    // Social category check
    if (profile.category && profile.category !== 'all') {
      if (
        c.categories &&
        !c.categories.includes('all') &&
        !c.categories.includes(profile.category as never)
      ) {
        return false;
      }
    }

    // Income check
    if (typeof profile.annualIncomeInr === 'number' && typeof c.maxAnnualIncomeInr === 'number') {
      if (profile.annualIncomeInr > c.maxAnnualIncomeInr) return false;
    }

    return true;
  });
}
