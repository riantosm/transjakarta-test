import { useCallback, useEffect } from "react";
import { keepPreviousData, useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";
import { STALE_TIME, VEHICLE_REFETCH_INTERVAL } from "@/constants/api";
import { queryKeys } from "@/constants/query-keys";
import { vehicleService } from "@/services/vehicle.service";
import { useFleetStore } from "@/store/use-fleet-store";
import type {
  Vehicle,
  VehicleDetail,
  VehicleFilters,
  VehicleListParams,
  VehicleListResult,
} from "@/types/vehicle.types";

/** Interval auto-refresh sesuai toggle di header; `false` = berhenti (refresh manual saja). */
function useVehicleRefetchInterval(): number | false {
  const autoRefresh = useFleetStore((state) => state.autoRefresh);
  return autoRefresh ? VEHICLE_REFETCH_INTERVAL : false;
}

/**
 * Satu halaman kendaraan.
 * - `keepPreviousData`: saat pindah halaman/filter, kartu lama tetap tampil sampai data baru datang.
 * - Halaman berikutnya di-prefetch supaya klik "Berikutnya" terasa instan.
 * - Auto-refresh tiap 15 detik (bisa dimatikan lewat toggle), berhenti saat tab tidak aktif.
 */
export function useVehicles(params: VehicleListParams) {
  const queryClient = useQueryClient();
  const refetchInterval = useVehicleRefetchInterval();
  const query = useQuery({
    queryKey: queryKeys.vehicles.list(params),
    queryFn: ({ signal }) => vehicleService.list(params, signal),
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME.vehicles,
    refetchInterval,
  });

  const totalPages = query.data?.totalPages ?? 0;
  const hasNextPage = !query.isPlaceholderData && params.page < totalPages;

  // `params` harus stabil (pakai `useVehicleListParams()`), kalau tidak efek ini jalan tiap render.
  useEffect(() => {
    if (!hasNextPage) return;
    const next = { ...params, page: params.page + 1 };
    void queryClient.prefetchQuery({
      queryKey: queryKeys.vehicles.list(next),
      queryFn: ({ signal }) => vehicleService.list(next, signal),
      staleTime: STALE_TIME.vehicles,
    });
  }, [hasNextPage, params, queryClient]);

  return query;
}

/** Total kendaraan untuk teks "Menampilkan 1–12 dari N". Ikut auto-refresh karena jumlahnya berubah real-time. */
export function useVehiclesTotal(filters: VehicleFilters) {
  const refetchInterval = useVehicleRefetchInterval();
  return useQuery({
    queryKey: queryKeys.vehicles.total(filters),
    queryFn: ({ signal }) => vehicleService.count(filters, signal),
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME.vehicles,
    refetchInterval,
  });
}

/** Tombol "Refresh": muat ulang semua query kendaraan yang aktif (daftar, total, detail). */
export function useRefreshVehicles() {
  const queryClient = useQueryClient();
  const isFetching = useIsFetching({ queryKey: queryKeys.vehicles.all }) > 0;
  const refresh = useCallback(
    () => queryClient.invalidateQueries({ queryKey: queryKeys.vehicles.all }),
    [queryClient],
  );
  return { refresh, isFetching };
}

/** Cari kendaraan di cache daftar supaya popup bisa langsung tampil dengan data dasar. */
function findCachedVehicle(
  queryClient: ReturnType<typeof useQueryClient>,
  id: string,
): Vehicle | undefined {
  const lists = queryClient.getQueriesData<VehicleListResult>({ queryKey: ["vehicles", "list"] });
  for (const [, data] of lists) {
    const vehicle = data?.vehicles.find((item) => item.id === id);
    if (vehicle) return vehicle;
  }
  return undefined;
}

/**
 * Detail kendaraan untuk popup (include route, trip, stop).
 * `placeholderData` dari cache daftar → popup terbuka instan; rute/trip/halte menyusul.
 */
export function useVehicle(id: string | null) {
  const queryClient = useQueryClient();
  const refetchInterval = useVehicleRefetchInterval();
  return useQuery<VehicleDetail>({
    queryKey: queryKeys.vehicles.detail(id ?? ""),
    queryFn: ({ signal }) => vehicleService.detail(id as string, signal),
    enabled: id !== null,
    staleTime: STALE_TIME.vehicles,
    refetchInterval,
    placeholderData: (): VehicleDetail | undefined => {
      if (!id) return undefined;
      const vehicle = findCachedVehicle(queryClient, id);
      return vehicle ? { vehicle, route: null, trip: null, stop: null } : undefined;
    },
  });
}
