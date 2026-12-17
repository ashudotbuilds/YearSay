// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { isSeasonalSkinAvailable, SEASONAL_SKIN_STORAGE_KEY } from '../skins/skinConfig';
import { useSeasonalSkin } from './useSeasonalSkin';

describe('isSeasonalSkinAvailable', () => {
  it('returns false when config is null', () => {
    expect(isSeasonalSkinAvailable(null)).toBe(false);
  });

  it('respects startDate and endDate boundaries', () => {
    const config = {
      id: 'doomsday' as const,
      label: 'Doomsday',
      startDate: '2026-12-01T00:00:00Z',
      endDate: '2026-12-31T23:59:59Z',
    };

    expect(isSeasonalSkinAvailable(config, new Date('2026-11-30T23:59:59Z'))).toBe(false);
    expect(isSeasonalSkinAvailable(config, new Date('2026-12-15T12:00:00Z'))).toBe(true);
    expect(isSeasonalSkinAvailable(config, new Date('2027-01-01T00:00:00Z'))).toBe(false);
  });
});

describe('useSeasonalSkin', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('skin-doomsday');
  });

  it('applies skin-doomsday class to html element by default and removes it on toggle', () => {
    const { result } = renderHook(() => useSeasonalSkin());

    expect(result.current.skinActive).toBe(true);
    expect(document.documentElement.classList.contains('skin-doomsday')).toBe(true);

    act(() => {
      result.current.toggleSkin();
    });

    expect(result.current.skinActive).toBe(false);
    expect(document.documentElement.classList.contains('skin-doomsday')).toBe(false);
    expect(localStorage.getItem(SEASONAL_SKIN_STORAGE_KEY)).toBe('off');
  });

  it('restores saved opt-out preference from localStorage', () => {
    localStorage.setItem(SEASONAL_SKIN_STORAGE_KEY, 'off');
    const { result } = renderHook(() => useSeasonalSkin());

    expect(result.current.skinActive).toBe(false);
    expect(document.documentElement.classList.contains('skin-doomsday')).toBe(false);
  });

  it('cleans up skin-doomsday class on unmount', () => {
    const { unmount } = renderHook(() => useSeasonalSkin());
    expect(document.documentElement.classList.contains('skin-doomsday')).toBe(true);

    unmount();
    expect(document.documentElement.classList.contains('skin-doomsday')).toBe(false);
  });
});
