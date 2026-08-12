import { useEffect, useState } from "react";

const DEFAULT_QUERY = "(max-width: 768px)";

/**
 * Picks between a desktop and mobile background image and keeps that
 * choice in sync with the viewport in real time (rotating a tablet,
 * resizing a browser window, etc.), without waiting for a page reload.
 *
 * Uses matchMedia + a "change" listener instead of a "resize" listener,
 * so it only re-renders when the viewport actually crosses the
 * breakpoint rather than on every pixel of resizing.
 *
 * @param {string} desktopSrc - image to use above the breakpoint
 * @param {string} mobileSrc - image to use at/below the breakpoint
 * @param {string} query - a media query string, defaults to 768px
 * @returns {string} the src that should currently be rendered
 */
export function useResponsiveBackground(desktopSrc, mobileSrc, query = DEFAULT_QUERY) {
  const getIsMobile = () =>
    typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia(query).matches
      : false;

  const [isMobile, setIsMobile] = useState(getIsMobile);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;

    const mql = window.matchMedia(query);
    const handleChange = (event) => setIsMobile(event.matches);

    // Sync immediately in case the viewport changed between the first
    // render and this effect attaching (e.g. orientation change mid-mount).
    setIsMobile(mql.matches);

    // Modern browsers support addEventListener on MediaQueryList; fall
    // back to the deprecated addListener API for older WebViews.
    if (mql.addEventListener) {
      mql.addEventListener("change", handleChange);
      return () => mql.removeEventListener("change", handleChange);
    } else {
      mql.addListener(handleChange);
      return () => mql.removeListener(handleChange);
    }
  }, [query]);

  return isMobile ? mobileSrc : desktopSrc;
}
