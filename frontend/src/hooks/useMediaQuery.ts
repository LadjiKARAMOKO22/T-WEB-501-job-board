import { useSyncExternalStore } from "react";

/**
 * Renvoie true tant que la media query CSS est satisfaite (ex: "(min-width: 1024px)").
 */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mediaQuery = window.matchMedia(query);
      mediaQuery.addEventListener("change", onChange);
      return () => mediaQuery.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
