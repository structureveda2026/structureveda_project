import { Link } from "react-router-dom";

/**
 * Renders responsive <picture> for desktop & mobile hero images
 * and applies saved focal position when dynamic configuration is active.
 */
export function HeroResponsiveImage({
  desktopImage,
  mobileImage,
  alt,
  className = "",
  focalPosition = "center",
  isDynamic = false,
}) {
  const showMobileSource =
    Boolean(mobileImage) && mobileImage !== desktopImage;

  return (
    <picture className="block h-full w-full">
      {showMobileSource && (
        <source media="(max-width: 767px)" srcSet={mobileImage} />
      )}
      <img
        src={desktopImage || mobileImage}
        alt={alt}
        className={className}
        style={isDynamic ? { objectPosition: focalPosition } : undefined}
        loading="eager"
      />
    </picture>
  );
}

/**
 * Renders a CTA button/link supporting #anchors, internal routes, external URLs,
 * and optional parent click handlers when falling back to static behavior.
 */
export function HeroCtaAction({
  href,
  defaultHref,
  onFallbackClick,
  isDynamic,
  className,
  children,
}) {
  const target = (href || defaultHref || "").trim();

  // If static fallback (or dynamic link still points to default #anchor) and handler exists
  if (
    onFallbackClick &&
    (!isDynamic || !target || target === defaultHref)
  ) {
    return (
      <button type="button" onClick={onFallbackClick} className={className}>
        {children}
      </button>
    );
  }

  if (target.startsWith("#")) {
    const handleAnchorClick = () => {
      const id = target.slice(1);
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      } else if (onFallbackClick) {
        onFallbackClick();
      }
    };

    return (
      <button type="button" onClick={handleAnchorClick} className={className}>
        {children}
      </button>
    );
  }

  if (target.startsWith("http://") || target.startsWith("https://")) {
    return (
      <a
        href={target}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link to={target || "/"} className={className}>
      {children}
    </Link>
  );
}
