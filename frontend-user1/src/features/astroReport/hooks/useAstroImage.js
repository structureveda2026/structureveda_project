import { useCallback, useState } from "react";

import { isDevBuild, resolveAstroImage } from "../utils/resolveAstroImage";

/**
 * Resolves an image value from `astroReportImages.js` and handles failure.
 *
 * Returns `{ src, onError }`:
 *  - `src` is the URL to render, or `null` when there is no image OR the image
 *    failed to load (wrong path, deleted file, offline). Callers then show their
 *    built-in illustration instead of a broken-image icon.
 *  - Attach `onError` to the <img>. In development it also logs the bad path.
 */
const useAstroImage = (value) => {
  const resolved = resolveAstroImage(value);
  const [failed, setFailed] = useState(null);

  const onError = useCallback(() => {
    if (isDevBuild()) {
      console.warn(
        `[astro-report] Image could not be loaded: "${resolved}". ` +
          'Check the path in src/features/astroReport/data/astroReportImages.js ' +
          '(public files are referenced as "/images/..." without the word "public").',
      );
    }
    setFailed(resolved);
  }, [resolved]);

  return { src: resolved && failed !== resolved ? resolved : null, onError };
};

export default useAstroImage;