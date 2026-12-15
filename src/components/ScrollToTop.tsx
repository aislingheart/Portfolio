import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getRouteMetaByPath, normalizeRoutePath } from "../lib/routeMeta";

/**
 * Resets scroll position and syncs the document title whenever the route changes.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  const normalizedPath = normalizeRoutePath(pathname);

  useEffect(() => {
    window.scrollTo(0, 0);
    const meta = getRouteMetaByPath(normalizedPath);
    document.title = meta.title;
  }, [normalizedPath]);

  return null;
}
