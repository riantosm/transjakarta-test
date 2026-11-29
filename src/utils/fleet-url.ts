import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/constants/api";
import type { FleetState, SelectedTrip } from "@/store/use-fleet-store";

/**
 * Sinkron state dashboard ↔ URL, supaya refresh / berbagi link tidak mereset tampilan:
 * `?route=Red,Orange&trip=Red:77871021&page=2&size=24&vehicle=y1824`.
 * Trip disimpan bersama rutenya (`rute:trip`) agar tetap bisa dibuang saat rutenya di-unselect.
 */

type UrlState = Pick<
  FleetState,
  "selectedRouteIds" | "selectedTrips" | "page" | "pageSize" | "openVehicleId" | "isDetailOpen"
>;

const TRIP_SEPARATOR = ":";

function splitList(value: string | null): string[] {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseTrip(value: string): SelectedTrip | null {
  const index = value.lastIndexOf(TRIP_SEPARATOR);
  if (index <= 0 || index === value.length - 1) return null;
  return { routeId: value.slice(0, index), id: value.slice(index + 1) };
}

export function parseFleetSearchParams(search: string): Partial<UrlState> {
  const params = new URLSearchParams(search);
  const state: Partial<UrlState> = {};

  const routes = splitList(params.get("route"));
  if (routes.length) state.selectedRouteIds = routes;

  const trips = splitList(params.get("trip"))
    .map(parseTrip)
    .filter((trip): trip is SelectedTrip => trip !== null);
  if (trips.length) state.selectedTrips = trips;

  const page = Number(params.get("page"));
  if (Number.isInteger(page) && page > 1) state.page = page;

  const size = Number(params.get("size"));
  if ((PAGE_SIZE_OPTIONS as readonly number[]).includes(size)) state.pageSize = size;

  const vehicle = params.get("vehicle");
  if (vehicle) {
    state.openVehicleId = vehicle;
    state.isDetailOpen = true;
  }

  return state;
}

/** Hanya nilai yang berbeda dari default yang ditulis, supaya URL tetap pendek. */
export function toFleetSearchParams(state: UrlState): string {
  const params = new URLSearchParams();
  if (state.selectedRouteIds.length) params.set("route", state.selectedRouteIds.join(","));
  if (state.selectedTrips.length) {
    params.set(
      "trip",
      state.selectedTrips.map((trip) => `${trip.routeId}${TRIP_SEPARATOR}${trip.id}`).join(","),
    );
  }
  if (state.page > 1) params.set("page", String(state.page));
  if (state.pageSize !== DEFAULT_PAGE_SIZE) params.set("size", String(state.pageSize));
  if (state.isDetailOpen && state.openVehicleId) params.set("vehicle", state.openVehicleId);
  return params.toString();
}
