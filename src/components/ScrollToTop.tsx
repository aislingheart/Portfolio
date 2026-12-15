import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getRouteMetaByPath } from "../lib/routeMeta";

/**
 * Resets scroll position and syncs the document title whenever the route changes.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const meta = getRouteMetaByPath(pathname);
    document.title = meta.title;
  }, [pathname]);

  return null;
}
