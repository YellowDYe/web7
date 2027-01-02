export const TIP_DURATIONS = ['1', '2', '4'] as const;
export type TipDuration = (typeof TIP_DURATIONS)[number];

export interface TipTier {
  presets: number[];
  max: number;
}

export type TipPresetsSetting = Record<TipDuration, TipTier>;

export const TIP_PRESET_COUNT = 3;
export const TIP_MAX_LIMIT = 10000;
export const DEFAULT_TIP_TIER: TipTier = { presets: [10, 20, 50], max: 500 };

export const isValidTipAmount = (n: unknown): n is number =>
  typeof n === 'number' && Number.isFinite(n) && n > 0 && n <= TIP_MAX_LIMIT && Math.abs(Math.round(n * 100) - n * 100) < 1e-6;

export const isValidTipTier = (tier: unknown): tier is TipTier => {
  if (!tier || typeof tier !== 'object') return false;
  const { presets, max } = tier as Partial<TipTier>;
  return (
    isValidTipAmount(max) &&
    Array.isArray(presets) &&
    presets.length === TIP_PRESET_COUNT &&
    presets.every((p) => isValidTipAmount(p) && p <= max)
  );
};

export const resolveTipTier = (setting: unknown, planDuration: number | null | undefined): TipTier => {
  const key = TIP_DURATIONS.find((d) => Number(d) === planDuration) ?? '1';
  const tier = setting && typeof setting === 'object' ? (setting as Record<string, unknown>)[key] : undefined;
  return isValidTipTier(tier) ? tier : DEFAULT_TIP_TIER;
};
