import { useCallback, useEffect, useRef } from "react";

/**
 * Infinite scroll: kembalikan ref untuk elemen "sentinel" di bawah daftar. Saat sentinel masuk
 * area terlihat (termasuk di dalam container yang di-scroll), `onReach` dipanggil.
 */
export function useInfiniteSentinel(onReach: () => void, enabled: boolean) {
  const onReachRef = useRef(onReach);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    onReachRef.current = onReach;
  }, [onReach]);

  useEffect(() => () => observerRef.current?.disconnect(), []);

  return useCallback(
    (node: HTMLElement | null) => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (!node || !enabled || typeof IntersectionObserver === "undefined") return;

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) onReachRef.current();
        },
        // Mulai memuat sedikit sebelum benar-benar mentok di bawah.
        { rootMargin: "0px 0px 120px 0px" },
      );
      observerRef.current.observe(node);
    },
    [enabled],
  );
}
