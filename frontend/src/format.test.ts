import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate, shortId } from './format';

describe('format helpers', () => {
  it('formats amounts as US dollars', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });

  it('formats valid ISO dates and falls back for invalid ones', () => {
    expect(formatDate('2026-11-20T10:15:00Z')).toContain('2026');
    expect(formatDate('not-a-date')).toBe('not-a-date');
  });

  it('shortens identifiers to eight characters', () => {
    expect(shortId('1b2c3d4e-0000-4000-8000-000000000001')).toBe('1b2c3d4e');
  });
});
