"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";

/** Search param holding the castle whose detail view is open: `/?datum=…&van=…&tot=…&kussen=<slug>`. */
export const DETAIL_PARAM = "kussen";

/**
 * The open detail view lives in the URL, so it can be shared and survives a reload.
 * It uses the native History API (which Next keeps in sync with `useSearchParams`) instead of the
 * router, so opening a castle doesn't re-render availability on the server. Opening pushes a history
 * entry, so the back button closes the panel; closing a panel opened that way goes back, and closing
 * one that came from a direct link replaces the URL. The slot params stay in both cases.
 */
export function useCastleDetail() {
  const searchParams = useSearchParams();
  const slug = searchParams.get(DETAIL_PARAM);
  const pushed = useRef(false);

  useEffect(() => {
    if (!slug) pushed.current = false;
  }, [slug]);

  const hrefFor = useCallback(
    (next: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (next) params.set(DETAIL_PARAM, next);
      else params.delete(DETAIL_PARAM);
      const query = params.toString();
      return query ? `?${query}` : window.location.pathname;
    },
    [searchParams],
  );

  const open = useCallback(
    (next: string) => {
      window.history.pushState(null, "", hrefFor(next));
      pushed.current = true;
    },
    [hrefFor],
  );

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", hrefFor(null));
    }
  }, [hrefFor]);

  const linkFor = useCallback((next: string) => detailHref(searchParams, next), [searchParams]);

  return { slug, open, close, linkFor };
}

/** `?<current params>&kussen=<slug>`: the href of links that open the detail view (also for new tabs and no-JS). */
function detailHref(searchParams: { toString(): string }, slug: string): string {
  const params = new URLSearchParams(searchParams.toString());
  params.set(DETAIL_PARAM, slug);
  return `?${params}`;
}

const DESKTOP_QUERY = "(min-width: 640px)";

/** Dialog on `sm` and up, bottom sheet below. The server assumes desktop; panels only render on the client. */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(DESKTOP_QUERY);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => true,
  );
}
