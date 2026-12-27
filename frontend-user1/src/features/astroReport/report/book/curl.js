/** Geometry of a turning page: `strips` narrow vertical slices hinged to each other. */

const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (n) => Math.min(1, Math.max(0, n));

/** How far the outer edge runs ahead of the spine: this is what bends the paper. */
const LEAD = 0.38;

/** Angle of every slice from the flat right-hand page, in degrees (0 = right, 180 = left). */
export const stripAngles = (progress, strips) =>
  Array.from({ length: strips }, (_, i) => {
    const lag = LEAD * (1 - i / (strips - 1));
    return 180 * smooth(clamp01(progress * (1 + LEAD) - lag));
  });

/** 0..1: how much light a slice loses at this angle. */
export const shadeAt = (angle) => Math.sin((angle * Math.PI) / 180);