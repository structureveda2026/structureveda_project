/**
 * The report's own rule for reading a gem's power (from its Gem Selection text):
 *   over 75%      wear throughout life
 *   50% - 75%     wear in the dasha of a friendly planet / to strengthen an area
 *   under 50%     normally ignore (unless it rises above 50% in a particular dasha)
 */
export const GEM_TIERS = {
  lifelong: { key: "lifelong", label: "Wear throughout life", short: "75%+" },
  conditional: { key: "conditional", label: "Wear in a friendly dasha", short: "50–75%" },
  ignore: { key: "ignore", label: "Normally ignore", short: "Under 50%" },
};

export const gemTier = (power) => {
  if (power > 75) return GEM_TIERS.lifelong;
  if (power >= 50) return GEM_TIERS.conditional;
  return GEM_TIERS.ignore;
};