import { describe, it, expect } from 'vitest';
import { matchesKeywords } from '../keywords';

describe('matchesKeywords', () => {
  it('matches whole words only', () => {
    expect(matchesKeywords('Ghana is leading again', ['AI'])).toBe(false);
    expect(matchesKeywords('New AI policy for Ghana', ['AI'])).toBe(true);
  });

  it('is case-insensitive', () => {
    expect(matchesKeywords('BREAKING: Black Stars win', ['black stars'])).toBe(true);
    expect(matchesKeywords('Breaking news from Accra', ['BREAKING'])).toBe(true);
  });

  it('matches any of several keywords', () => {
    expect(matchesKeywords('Budget presentation today', ['election', 'budget'])).toBe(true);
    expect(matchesKeywords('Weather update', ['election', 'budget'])).toBe(false);
  });

  it('escapes regular-expression characters in keywords', () => {
    expect(matchesKeywords('Price rose by 5.5% this year', ['5.5%'])).toBe(true);
    expect(matchesKeywords('C++ developers meet', ['C++'])).toBe(true);
  });

  it('returns false for an empty keyword list', () => {
    expect(matchesKeywords('anything at all', [])).toBe(false);
  });
});
