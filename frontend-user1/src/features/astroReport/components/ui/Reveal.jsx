import { useEffect, useRef, useState } from "react";

const canObserve = () =>
  typeof window !== "undefined" && "IntersectionObserver" in window;

/**
 * Fades + lifts its children into view the first time they scroll on screen.
 * Falls back to "already visible" where IntersectionObserver is missing, and
 * the CSS disables the motion for visitors who prefer reduced motion.
 */
const Reveal = ({ delay = 0, className = "", children }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(() => !canObserve());

  useEffect(() => {
    if (shown) return undefined;

    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      className={`ar-reveal ${shown ? "is-in" : ""} ${className}`}
      style={{ "--ar-delay": `${delay}ms` }}
    >
      {children}
    </div>
  );
};

export default Reveal;