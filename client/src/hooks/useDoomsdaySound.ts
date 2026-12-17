import { useCallback, useEffect, useState } from 'react';
import { DOOMSDAY_SOUND_STORAGE_KEY } from '../skins/skinConfig';
import { doomsdayAudio } from '../utils/doomsdayAudio';

export function useDoomsdaySound(skinActive: boolean = false) {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(DOOMSDAY_SOUND_STORAGE_KEY) === 'on';
  });

  const active = soundEnabled;

  useEffect(() => {
    return () => {
      doomsdayAudio.dispose();
    };
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem(DOOMSDAY_SOUND_STORAGE_KEY, next ? 'on' : 'off');
      }
      if (next) {
        if (skinActive) doomsdayAudio.playDoomAwaken();
        else doomsdayAudio.playRadioLock();
      }
      return next;
    });
  }, [skinActive]);

  const playClick = useCallback(() => {
    if (!active) return;
    if (skinActive) doomsdayAudio.playDoomClick();
    else doomsdayAudio.playRelayClick();
  }, [active, skinActive]);

  const playStamp = useCallback(() => {
    if (!active) return;
    if (skinActive) doomsdayAudio.playDoomStamp();
    else doomsdayAudio.playTaskStamp();
  }, [active, skinActive]);

  return {
    soundEnabled,
    soundActive: active,
    toggleSound,
    playClick,
    playStamp,
  };
}
