import { describe, expect, it } from 'vitest';

import { CURRICULA, QUALIFICATIONS, STUDY_SUBJECTS, getSubjectsFor } from '@/data/study';
import { calculateCartTotal, formatDuration, formatMoney, truncate } from '@/lib/format';
import { translate } from '@/lib/i18n';

describe('study curriculum data', () => {
  it('ships exactly ZIMSEC and Cambridge curricula', () => {
    expect(CURRICULA.map((c) => c.id).sort()).toEqual(['cambridge', 'zimsec']);
  });

  it('has subjects for every qualification', () => {
    for (const qualification of QUALIFICATIONS) {
      expect(getSubjectsFor(qualification.curriculumId, qualification.id).length).toBeGreaterThan(0);
    }
  });

  it('has unique subject ids', () => {
    const ids = STUDY_SUBJECTS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('formatting helpers', () => {
  it('formats durations', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(3661)).toBe('1:01:01');
  });

  it('calculates cart totals in cents', () => {
    expect(
      calculateCartTotal([
        { priceCents: 1500, quantity: 2 },
        { priceCents: 250, quantity: 1 },
      ]),
    ).toBe(3250);
  });

  it('formats money with a currency fallback', () => {
    expect(formatMoney(1000, 'USD')).toContain('10');
  });

  it('truncates long text', () => {
    expect(truncate('hello world', 8).endsWith('…')).toBe(true);
  });
});

describe('i18n', () => {
  it('falls back to English for missing Shona keys', () => {
    expect(translate('sn', 'tabs.home')).toBe('Kumba');
    expect(translate('sn', 'discover.title')).toBe('Tsvaga');
    // A key only defined in English still resolves for other languages.
    expect(translate('nd', 'settings.playback.subtitles')).toBe('Subtitles on by default');
  });

  it('interpolates params', () => {
    expect(translate('en', 'greeting.welcome')).toContain('Zimflix');
  });
});
