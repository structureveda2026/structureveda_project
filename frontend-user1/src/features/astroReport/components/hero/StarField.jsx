/**
 * Deterministic star field. Positions come from a seeded generator at module
 * scope, so render output is stable (no Math.random during render).
 */
const STAR_COUNT = 70;

const buildStars = () => {
  let seed = 20270101;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  return Array.from({ length: STAR_COUNT }, (_, index) => {
    const size = 1 + next() * 1.8;
    return {
      id: index,
      left: `${(next() * 100).toFixed(2)}%`,
      top: `${(next() * 100).toFixed(2)}%`,
      size: `${size.toFixed(2)}px`,
      delay: `${(next() * 6).toFixed(2)}s`,
      duration: `${(3.5 + next() * 4.5).toFixed(2)}s`,
      gold: next() > 0.72,
    };
  });
};

const STARS = buildStars();

const StarField = () => (
  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
    {STARS.map((star) => (
      <span
        key={star.id}
        className={`ar-star ${star.gold ? "ar-star--gold" : ""}`}
        style={{
          left: star.left,
          top: star.top,
          width: star.size,
          height: star.size,
          "--ar-star-delay": star.delay,
          "--ar-twinkle": star.duration,
        }}
      />
    ))}
  </div>
);

export default StarField;