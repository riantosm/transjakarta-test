import { useInfiniteQuery } from "@tanstack/react-query";
import { FILTER_PAGE_LIMIT, STALE_TIME } from "@/constants/api";
import { queryKeys } from "@/constants/query-keys";
import { tripService } from "@/services/trip.service";
import { toIsoDate } from "@/utils/format";

/**
 * Daftar trip untuk rute terpilih (infinite scroll). Nonaktif sampai minimal satu rute dipilih,
 * karena `GET /trips` wajib punya filter.
 */
export function useInfiniteTrips(routeIds: string[], date: string = toIsoDate()) {
  return useInfiniteQuery({
    queryKey: queryKeys.trips.infinite(routeIds, date),
    queryFn: ({ pageParam, signal }) =>
      tripService.listPage(routeIds, date, pageParam, FILTER_PAGE_LIMIT, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
    select: (data) => data.pages.flatMap((page) => page.trips),
    staleTime: STALE_TIME.trips,
    enabled: routeIds.length > 0,
  });
}
