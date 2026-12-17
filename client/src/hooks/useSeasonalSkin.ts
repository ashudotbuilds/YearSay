import { useCallback, useEffect, useState } from 'react';
import {
  ACTIVE_SEASONAL_SKIN,
  isSeasonalSkinAvailable,
  SEASONAL_SKIN_STORAGE_KEY,
} from '../skins/skinConfig';

const DOOMSDAY_CLASS = 'skin-doomsday';

export function useSeasonalSkin() {
  const available = isSeasonalSkinAvailable(ACTIVE_SEASONAL_SKIN);

  const [skinEnabled, setSkinEnabled] = useState<boolean>(() => {
    if (!available) return false;
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem(SEASONAL_SKIN_STORAGE_KEY);
    if (saved === 'off') return false;
    return true;
  });

  const skinActive = available && skinEnabled;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (skinActive) {
      root.classList.add(DOOMSDAY_CLASS);
    } else {
      root.classList.remove(DOOMSDAY_CLASS);
    }
    return () => {
      root.classList.remove(DOOMSDAY_CLASS);
    };
  }, [skinActive]);

  const toggleSkin = useCallback(() => {
    if (!available) return;
    setSkinEnabled((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem(SEASONAL_SKIN_STORAGE_KEY, next ? 'on' : 'off');
      }
      return next;
    });
  }, [available]);

  return {
    skinAvailable: available,
    skinActive,
    skinLabel: ACTIVE_SEASONAL_SKIN?.label ?? null,
    toggleSkin,
  };
}
