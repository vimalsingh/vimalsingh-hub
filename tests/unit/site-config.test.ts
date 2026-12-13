import { describe, it, expect } from 'vitest';
import {
  SITE_CONFIG,
  CATEGORIES,
  CATEGORY_SLUGS,
  DISCLAIMERS,
  getCategoryBySlug,
  getStatusMeta,
} from '../../src/site.config';
import { formatIsoDate, getUtcYear } from '../../src/utils/dates';

describe('SITE_CONFIG single source of truth', () => {
  it('contains Vimal Singh personal metadata and domain', () => {
    expect(SITE_CONFIG.name).toBe('Vimal Singh');
    expect(SITE_CONFIG.domain).toBe('vimalsingh.com');
    expect(SITE_CONFIG.siteUrl).toBe('https://vimalsingh.com');
    expect(SITE_CONFIG.tagline).toContain("Product mind, builder's hands");
    expect(SITE_CONFIG.socials).toEqual([]);
  });

  it('defines all 9 unique categories with light & dark AA accent tokens', () => {
    expect(CATEGORIES.length).toBe(9);
    const uniqueSlugs = new Set(CATEGORY_SLUGS);
    expect(uniqueSlugs.size).toBe(9);

    for (const cat of CATEGORIES) {
      expect(cat.accentLight).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(cat.accentDark).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(getCategoryBySlug(cat.slug)?.label).toBe(cat.label);
    }
  });

  it('enforces Honest-AI disclaimers on riyaaz, finance, health, fitness, and spirituality', () => {
    expect(getCategoryBySlug('riyaaz')?.defaultDisclaimer).toBe('health');
    expect(getCategoryBySlug('finance')?.defaultDisclaimer).toBe('finance');
    expect(getCategoryBySlug('health')?.defaultDisclaimer).toBe('health');
    expect(getCategoryBySlug('fitness')?.defaultDisclaimer).toBe('health');
    expect(getCategoryBySlug('spirituality')?.defaultDisclaimer).toBe('spiritual');

    for (const key of ['general', 'health', 'finance', 'spiritual'] as const) {
      expect(DISCLAIMERS[key].short).toContain('starting point');
    }
  });

  it('orders lifecycle statuses from live down to archived', () => {
    expect(getStatusMeta('live').order).toBeLessThan(getStatusMeta('building').order);
    expect(getStatusMeta('building').order).toBeLessThan(getStatusMeta('archived').order);
  });

  it('formats dates deterministically in UTC', () => {
    const dt = new Date('2026-11-28T00:00:00.000Z');
    expect(formatIsoDate(dt)).toBe('2026-11-28');
    expect(getUtcYear(dt)).toBe(2026);
  });
});
