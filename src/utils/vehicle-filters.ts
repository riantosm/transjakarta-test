import type { VehicleFilters } from "@/types/vehicle.types";

/**
 * Parameter filter untuk `GET /vehicles`.
 *
 * Di MBTA, `filter[trip]` MENIMPA `filter[route]` (bukan AND). Karena trip yang bisa dipilih
 * selalu berasal dari rute terpilih, cukup kirim `filter[trip]` saat ada trip dipilih,
 * dan `filter[route]` kalau belum.
 */
export function buildVehicleFilterParams(filters: VehicleFilters): Record<string, string> {
  if (filters.tripIds.length > 0) return { "filter[trip]": filters.tripIds.join(",") };
  if (filters.routeIds.length > 0) return { "filter[route]": filters.routeIds.join(",") };
  return {};
}

/** Urutkan + buang duplikat supaya query key stabil untuk pilihan yang sama. */
export function normalizeIds(ids: readonly string[]): string[] {
  return [...new Set(ids)].sort();
}
