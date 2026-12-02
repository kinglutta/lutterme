import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatArticleDate } from '../dates';

describe('formatArticleDate', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns a fallback for missing values', () => {
    expect(formatArticleDate(undefined)).toBe('Recently');
    expect(formatArticleDate('')).toBe('Recently');
  });

  it('returns unparseable values unchanged', () => {
    expect(formatArticleDate('not-a-date')).toBe('not-a-date');
  });

  it('shows "Just now" for the current moment', () => {
    expect(formatArticleDate(new Date().toISOString())).toBe('Just now');
  });

  it('pluralises minutes correctly', () => {
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    expect(formatArticleDate(oneMinuteAgo)).toBe('1 min ago');
    expect(formatArticleDate(fiveMinutesAgo)).toBe('5 mins ago');
  });

  it('pluralises hours correctly', () => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    expect(formatArticleDate(oneHourAgo)).toBe('1 hour ago');
    expect(formatArticleDate(threeHoursAgo)).toBe('3 hours ago');
  });

  it('pluralises days correctly', () => {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    expect(formatArticleDate(oneDayAgo)).toBe('1 day ago');
    expect(formatArticleDate(threeDaysAgo)).toBe('3 days ago');
  });

  it('falls back to an absolute date after a week', () => {
    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
    expect(formatArticleDate(tenDaysAgo)).toMatch(/^\d{1,2} [A-Za-z]{3} \d{4}$/);
  });

  it('handles future dates without a relative label', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    expect(formatArticleDate(tomorrow)).toMatch(/^\d{1,2} [A-Za-z]{3} \d{4}$/);
  });
});
