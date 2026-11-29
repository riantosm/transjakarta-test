import { useInfiniteQuery } from "@tanstack/react-query";
import { FILTER_PAGE_LIMIT, STALE_TIME } from "@/constants/api";
import { queryKeys } from "@/constants/query-keys";
import { routeService } from "@/services/route.service";

/**
 * Daftar rute untuk dropdown dengan infinite scroll. Halaman berikutnya diambil saat sentinel
 * di bawah daftar terlihat (IntersectionObserver) dengan memanggil `fetchNextPage()`.
 */
export function useInfiniteRoutes(enabled = true) {
  return useInfiniteQuery({
    queryKey: queryKeys.routes.infinite,
    queryFn: ({ pageParam, signal }) => routeService.listPage(pageParam, FILTER_PAGE_LIMIT, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
    select: (data) => data.pages.flatMap((page) => page.routes),
    staleTime: STALE_TIME.routes,
    enabled,
  });
}
