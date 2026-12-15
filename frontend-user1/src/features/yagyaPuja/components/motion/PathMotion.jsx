import { useState, useEffect, useRef } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  animate,
} from "framer-motion";

export const PATH_EASE = [0.22, 1, 0.36, 1];
export const REVEAL_DURATION = 0.5;
export const HOVER_DURATION = 0.2;
export const STAGGER_DELAY = 0.07;
export const VIEWPORT_ONCE = { once: true, amount: 0.2 };

/**
 * Page-level wrapper: applies MotionConfig reducedMotion="user" and a calm 0.25s fade-in.
 */
export const PageFade = ({ children, className = "", ...props }) => {
  const shouldReduce = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={shouldReduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduce ? 0 : 0.25, ease: PATH_EASE }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
};

/**
 * Scroll-triggered reveal (once, max 16px transform + opacity).
 */
export const Reveal = ({
  children,
  direction = "up",
  distance = 14,
  delay = 0,
  duration = REVEAL_DURATION,
  className = "",
  immediate = false,
}) => {
  const shouldReduce = useReducedMotion();
  const cappedDistance = Math.min(16, Math.max(0, distance));

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  const offset =
    direction === "up"
      ? { y: cappedDistance }
      : direction === "down"
      ? { y: -cappedDistance }
      : direction === "left"
      ? { x: -cappedDistance }
      : direction === "right"
      ? { x: cappedDistance }
      : {};

  const initial = { opacity: 0, ...offset };
  const target = { opacity: 1, x: 0, y: 0 };

  if (immediate) {
    return (
      <motion.div
        initial={initial}
        animate={target}
        transition={{ duration, delay, ease: PATH_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      whileInView={target}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: PATH_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Stagger container & item (once on scroll into view).
 */
export const Stagger = ({
  children,
  stagger = STAGGER_DELAY,
  delayChildren = 0,
  className = "",
}) => {
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem = ({ children, className = "", distance = 14 }) => {
  const shouldReduce = useReducedMotion();
  const capped = Math.min(16, Math.max(0, distance));

  if (shouldReduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: capped },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: REVEAL_DURATION, ease: PATH_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * HoverCard: lifts 4px on hover, border shifts to orange at 40% opacity in 0.2s.
 * Child images with group-hover:scale-[1.04] zoom smoothly inside their frame.
 */
export const HoverCard = ({ children, className = "" }) => {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      whileHover={shouldReduce ? undefined : { y: -4 }}
      transition={{ duration: HOVER_DURATION, ease: PATH_EASE }}
      className={`group rounded-2xl border border-[#F1E4CC] bg-white shadow-sm transition-colors duration-200 hover:border-[#FCA312]/40 hover:shadow-md ${className}`}
    >
      {children}
    </motion.div>
  );
};

/**
 * Word-by-word blur-in text (0.6s total, once on load).
 */
export const BlurText = ({ text, className = "", totalDuration = 0.6 }) => {
  const shouldReduce = useReducedMotion();
  const str = String(text || "");

  if (shouldReduce || !str) {
    return <span className={className}>{str}</span>;
  }

  const words = str.split(/\s+/).filter(Boolean);
  const wordDur = 0.35;
  const stepDelay =
    words.length > 1 ? Math.max(0.03, (totalDuration - wordDur) / (words.length - 1)) : 0;

  return (
    <span className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: "blur(6px)", y: 8 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{
            duration: wordDur,
            delay: idx * stepDelay,
            ease: PATH_EASE,
          }}
          className="inline-block mr-[0.26em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

/**
 * CountUp / Number Ticker: animates numeric changes smoothly (0.35s).
 */
export const CountUp = ({
  value,
  prefix = "",
  suffix = "",
  duration = 0.35,
  locale = "en-IN",
  className = "",
}) => {
  const shouldReduce = useReducedMotion();
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    if (shouldReduce) {
      setDisplay(target);
      prevRef.current = target;
      return;
    }

    const from = prevRef.current;
    if (from === target) return;

    const controls = animate(from, target, {
      duration,
      ease: PATH_EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
      onComplete: () => {
        prevRef.current = target;
        setDisplay(target);
      },
    });

    return () => controls.stop();
  }, [target, duration, shouldReduce]);

  return (
    <span className={className}>
      {prefix}
      {Number(display).toLocaleString(locale)}
      {suffix}
    </span>
  );
};

/**
 * PathImage: soft cream shimmer skeleton while loading, then fades image in (0.3s).
 */
export const PathImage = ({
  src,
  alt,
  className = "",
  loading = "lazy",
  onError,
  ...rest
}) => {
  const shouldReduce = useReducedMotion();
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FFF8EB]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#F6ECDA] animate-pulse"
        />
      )}
      <motion.img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        onError={(e) => {
          setLoaded(true);
          if (onError) onError(e);
        }}
        initial={shouldReduce ? false : { opacity: 0 }}
        animate={{ opacity: loaded ? 1 : 0 }}
        transition={{ duration: shouldReduce ? 0 : 0.3, ease: PATH_EASE }}
        className={className}
        {...rest}
      />
    </div>
  );
};
