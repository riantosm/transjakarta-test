import { create } from "zustand";
import { DEFAULT_PAGE_SIZE } from "@/constants/api";
import { AUTO_REFRESH_STORAGE_KEY } from "@/constants/storage-keys";
import { parseFleetSearchParams } from "@/utils/fleet-url";
import { normalizeIds } from "@/utils/vehicle-filters";

/** Trip terpilih disimpan bersama rutenya supaya bisa dibuang saat rutenya di-unselect. */
export interface SelectedTrip {
  id: string;
  routeId: string | null;
}

export interface FleetState {
  selectedRouteIds: string[];
  selectedTrips: SelectedTrip[];
  /** Mulai dari 1. */
  page: number;
  pageSize: number;
  /** Kendaraan terakhir yang dibuka; tetap tersimpan saat popup menutup supaya animasi keluar tidak kosong. */
  openVehicleId: string | null;
  isDetailOpen: boolean;
  /** Data kendaraan diperbarui otomatis tiap `VEHICLE_REFETCH_INTERVAL`. Disimpan di localStorage. */
  autoRefresh: boolean;
}

interface FleetActions {
  setRoutes: (routeIds: string[]) => void;
  setTrips: (trips: SelectedTrip[]) => void;
  removeRoute: (routeId: string) => void;
  removeTrip: (tripId: string) => void;
  resetFilters: () => void;
  setPage: (page: number) => void;
  setPageSize: (pageSize: number) => void;
  openVehicle: (vehicleId: string) => void;
  closeVehicle: () => void;
  setAutoRefresh: (enabled: boolean) => void;
  /** Isi state dari URL saat halaman dibuka. */
  hydrate: (state: Partial<FleetState>) => void;
}

export type FleetStore = FleetState & FleetActions;

export const initialFleetState: FleetState = {
  selectedRouteIds: [],
  selectedTrips: [],
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
  openVehicleId: null,
  isDetailOpen: false,
  autoRefresh: true,
};

/** Default on: hanya "off" yang tersimpan eksplisit yang mematikan auto-refresh. */
function readAutoRefresh(): boolean {
  try {
    return localStorage.getItem(AUTO_REFRESH_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function writeAutoRefresh(enabled: boolean) {
  try {
    localStorage.setItem(AUTO_REFRESH_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Storage diblokir (private mode): pilihan tetap berlaku untuk sesi ini.
  }
}

function uniqueTrips(trips: SelectedTrip[]): SelectedTrip[] {
  return [...new Map(trips.map((trip) => [trip.id, trip])).values()].sort((a, b) =>
    a.id.localeCompare(b.id),
  );
}

function keepTripsOfRoutes(trips: SelectedTrip[], routeIds: string[]): SelectedTrip[] {
  return trips.filter((trip) => trip.routeId !== null && routeIds.includes(trip.routeId));
}

function mergeState(state: FleetState, partial: Partial<FleetState>): FleetState {
  const selectedRouteIds = normalizeIds(partial.selectedRouteIds ?? state.selectedRouteIds);
  const selectedTrips = keepTripsOfRoutes(
    uniqueTrips(partial.selectedTrips ?? state.selectedTrips),
    selectedRouteIds,
  );
  return { ...state, ...partial, selectedRouteIds, selectedTrips };
}

/** State awal diambil dari URL (kalau ada) supaya request pertama langsung memakai filter yang benar. */
function getInitialState(): FleetState {
  if (typeof window === "undefined") return initialFleetState;
  return mergeState(
    { ...initialFleetState, autoRefresh: readAutoRefresh() },
    parseFleetSearchParams(window.location.search),
  );
}

/**
 * State UI dashboard (filter, pagination, popup, auto-refresh). Data API tidak disimpan di sini, melainkan
 * di cache TanStack Query. Komponen membaca per field lewat selector
 * (`useFleetStore((s) => s.page)`) supaya hanya re-render saat field itu berubah.
 */
export const useFleetStore = create<FleetStore>()((set) => ({
  ...getInitialState(),

  setRoutes: (routeIds) =>
    set((state) => {
      const selectedRouteIds = normalizeIds(routeIds);
      return {
        selectedRouteIds,
        // Trip dari rute yang tidak dipilih lagi ikut dibuang.
        selectedTrips: keepTripsOfRoutes(state.selectedTrips, selectedRouteIds),
        page: 1,
      };
    }),

  setTrips: (trips) => set({ selectedTrips: uniqueTrips(trips), page: 1 }),

  removeRoute: (routeId) =>
    set((state) => {
      const selectedRouteIds = state.selectedRouteIds.filter((id) => id !== routeId);
      return {
        selectedRouteIds,
        selectedTrips: keepTripsOfRoutes(state.selectedTrips, selectedRouteIds),
        page: 1,
      };
    }),

  removeTrip: (tripId) =>
    set((state) => ({
      selectedTrips: state.selectedTrips.filter((trip) => trip.id !== tripId),
      page: 1,
    })),

  resetFilters: () => set({ selectedRouteIds: [], selectedTrips: [], page: 1 }),

  setPage: (page) => set({ page: Math.max(1, Math.floor(page) || 1) }),

  setPageSize: (pageSize) => set({ pageSize, page: 1 }),

  openVehicle: (vehicleId) => set({ openVehicleId: vehicleId, isDetailOpen: true }),

  closeVehicle: () => set({ isDetailOpen: false }),

  setAutoRefresh: (enabled) => {
    writeAutoRefresh(enabled);
    set({ autoRefresh: enabled });
  },

  hydrate: (partial) => set((state) => mergeState(state, partial)),
}));
