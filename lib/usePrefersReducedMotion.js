"use client";

import { useEffect, useState } from "react";

/**
 * Mount-safe `prefers-reduced-motion` detection.
 *
 * The first render (server and client) always reports `false`, so markup stays
 * identical during hydration. A reduced-motion visitor then gets `true` on the
 * next render. Effects that must not run at all still check the media query
 * before doing any work.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);

    update();
    query.addEventListener("change", update);

    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}
