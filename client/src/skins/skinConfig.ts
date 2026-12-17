export type SeasonalSkinId = 'doomsday';

export interface SeasonalSkinConfig {
  id: SeasonalSkinId;
  label: string;
  /** Optional ISO date window. Leave undefined for manual toggle control. */
  startDate?: string;
  endDate?: string;
}

/**
 * Active seasonal skin configuration.
 * Set to `null` (or let `endDate` pass) to disable the seasonal skin globally.
 */
export const ACTIVE_SEASONAL_SKIN: SeasonalSkinConfig | null = {
  id: 'doomsday',
  label: 'Doomsday',
};

export const SEASONAL_SKIN_STORAGE_KEY = 'yearsay_seasonal_skin';
export const DOOMSDAY_SOUND_STORAGE_KEY = 'yearsay_doomsday_sound';

export function isSeasonalSkinAvailable(
  config: SeasonalSkinConfig | null = ACTIVE_SEASONAL_SKIN,
  now: Date = new Date()
): boolean {
  if (!config) return false;

  const envOverride = import.meta.env?.VITE_SEASONAL_SKIN as string | undefined;
  if (envOverride !== undefined && envOverride !== '' && envOverride !== config.id) {
    return false;
  }

  const nowMs = now.getTime();
  if (config.startDate) {
    const startMs = Date.parse(config.startDate);
    if (!Number.isNaN(startMs) && nowMs < startMs) return false;
  }
  if (config.endDate) {
    const endMs = Date.parse(config.endDate);
    if (!Number.isNaN(endMs) && nowMs > endMs) return false;
  }

  return true;
}
