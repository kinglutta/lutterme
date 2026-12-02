import { describe, it, expect, vi } from 'vitest';
import { readJSON, writeJSON, removeItem, makeId } from '../storage';

describe('storage helpers', () => {
  it('returns the fallback when a key is absent', () => {
    expect(readJSON('missing', { ok: true })).toEqual({ ok: true });
  });

  it('round-trips JSON values', () => {
    writeJSON('profile', { name: 'Ama', tags: ['news'] });
    expect(readJSON('profile', null)).toEqual({ name: 'Ama', tags: ['news'] });
  });

  it('returns the fallback for corrupted JSON and warns', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    localStorage.setItem('broken', '{not valid json');
    expect(readJSON('broken', { safe: true })).toEqual({ safe: true });
    expect(warn).toHaveBeenCalled();
  });

  it('removes stored values', () => {
    writeJSON('temp', 42);
    removeItem('temp');
    expect(readJSON('temp', null)).toBeNull();
  });

  it('creates unique, prefixed ids', () => {
    const first = makeId('article');
    const second = makeId('article');
    expect(first.startsWith('article-')).toBe(true);
    expect(first).not.toBe(second);
  });
});
