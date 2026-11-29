import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { useFleetStore } from "@/store/use-fleet-store";
import type { VehicleFilters, VehicleListParams } from "@/types/vehicle.types";

/** Filter aktif dari store, sebagai objek stabil (aman dipakai di query key & dependency effect). */
export function useVehicleFilters(): VehicleFilters {
  const { routeIds, trips } = useFleetStore(
    useShallow((state) => ({ routeIds: state.selectedRouteIds, trips: state.selectedTrips })),
  );
  return useMemo(() => ({ routeIds, tripIds: trips.map((trip) => trip.id) }), [routeIds, trips]);
}

/** Filter + halaman + ukuran halaman untuk `useVehicles()`. */
export function useVehicleListParams(): VehicleListParams {
  const filters = useVehicleFilters();
  const { page, pageSize } = useFleetStore(
    useShallow((state) => ({ page: state.page, pageSize: state.pageSize })),
  );
  return useMemo(() => ({ ...filters, page, pageSize }), [filters, page, pageSize]);
}
