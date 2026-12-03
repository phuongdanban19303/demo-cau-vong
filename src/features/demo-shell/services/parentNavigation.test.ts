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

  it('normalizes tabs to the 4 fixed mobile menu tabs (home, materials, schedule, settings)', () => {
    expect(normalizeParentTabForMode('home', 'discovery')).toBe('home');
    expect(normalizeParentTabForMode('materials', 'discovery')).toBe('materials');
    expect(normalizeParentTabForMode('schedule', 'discovery')).toBe('schedule');
    expect(normalizeParentTabForMode('settings', 'discovery')).toBe('settings');
    expect(normalizeParentTabForMode('today', 'discovery')).toBe('schedule');
    expect(normalizeParentTabForMode('understand', 'discovery')).toBe('settings');

    expect(normalizeParentTabForMode('home', 'active')).toBe('home');
    expect(normalizeParentTabForMode('materials', 'active')).toBe('materials');
    expect(normalizeParentTabForMode('schedule', 'active')).toBe('schedule');
    expect(normalizeParentTabForMode('settings', 'active')).toBe('settings');
    expect(normalizeParentTabForMode('today', 'active')).toBe('schedule');
    expect(normalizeParentTabForMode('progress', 'active')).toBe('schedule');
  });
});
