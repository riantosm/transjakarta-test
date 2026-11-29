import type { VehicleFilters, VehicleListParams } from "@/types/vehicle.types";

/** Satu-satunya sumber query key TanStack Query, supaya invalidasi & prefetch konsisten. */
export const queryKeys = {
  vehicles: {
    all: ["vehicles"] as const,
    list: (params: VehicleListParams) => ["vehicles", "list", params] as const,
    total: (filters: VehicleFilters) => ["vehicles", "total", filters] as const,
    detail: (id: string) => ["vehicles", "detail", id] as const,
  },
  routes: {
    infinite: ["routes", "infinite"] as const,
  },
  trips: {
    infinite: (routeIds: string[], date: string) => ["trips", "infinite", routeIds, date] as const,
  },
};
