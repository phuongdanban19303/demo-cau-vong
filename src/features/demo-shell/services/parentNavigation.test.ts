import { describe, expect, it } from 'vitest';
import { createParentJourneyState } from '@/features/parent-onboarding';
import { getParentNavigationMode, normalizeParentTabForMode } from './parentNavigation';

describe('parentNavigation', () => {
  it('returns discovery until activatedAt or legacyActivated is true', () => {
    const base = createParentJourneyState();
    expect(getParentNavigationMode(base)).toBe('discovery');
    expect(getParentNavigationMode({ ...base, stage: 'assessed' })).toBe('discovery');
    expect(getParentNavigationMode({ ...base, activatedAt: '2026-12-03T09:00:00Z' })).toBe(
      'active'
    );
    expect(getParentNavigationMode({ ...base, legacyActivated: true })).toBe('active');
  });

  it('normalizes tabs to valid entries for each navigation mode', () => {
    expect(normalizeParentTabForMode('home', 'discovery')).toBe('home');
    expect(normalizeParentTabForMode('understand', 'discovery')).toBe('understand');
    expect(normalizeParentTabForMode('today', 'discovery')).toBe('home');
    expect(normalizeParentTabForMode('schedule', 'discovery')).toBe('home');

    expect(normalizeParentTabForMode('today', 'active')).toBe('today');
    expect(normalizeParentTabForMode('progress', 'active')).toBe('progress');
    expect(normalizeParentTabForMode('home', 'active')).toBe('today');
    expect(normalizeParentTabForMode('understand', 'active')).toBe('today');
    expect(normalizeParentTabForMode('account', 'active')).toBe('today');
  });
});
