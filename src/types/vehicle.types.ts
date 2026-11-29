import type { JsonApiRelationship, JsonApiResource } from "./jsonapi.types";
import type { Route, RouteResource } from "./route.types";
import type { Stop, StopResource } from "./stop.types";
import type { Trip, TripResource } from "./trip.types";

export type VehicleStatus = "IN_TRANSIT_TO" | "STOPPED_AT" | "INCOMING_AT";

export type OccupancyStatus =
  | "EMPTY"
  | "MANY_SEATS_AVAILABLE"
  | "FEW_SEATS_AVAILABLE"
  | "STANDING_ROOM_ONLY"
  | "CRUSHED_STANDING_ROOM_ONLY"
  | "FULL"
  | "NOT_ACCEPTING_PASSENGERS"
  | "NO_DATA_AVAILABLE"
  | "NOT_BOARDABLE";

export interface VehicleAttributes {
  label: string;
  current_status: VehicleStatus;
  current_stop_sequence: number | null;
  direction_id: 0 | 1 | null;
  latitude: number | null;
  longitude: number | null;
  bearing: number | null;
  speed: number | null;
  occupancy_status: OccupancyStatus | null;
  revenue: "REVENUE" | "NON_REVENUE";
  updated_at: string;
}

export type VehicleResource = JsonApiResource<
  "vehicle",
  VehicleAttributes,
  {
    route: JsonApiRelationship<"route">;
    trip: JsonApiRelationship<"trip">;
    stop: JsonApiRelationship<"stop">;
  }
>;

export type VehicleIncluded = RouteResource | TripResource | StopResource;

export interface Vehicle {
  id: string;
  label: string;
  status: VehicleStatus;
  latitude: number | null;
  longitude: number | null;
  bearing: number | null;
  /** meter per detik, sering `null` di data MBTA. */
  speed: number | null;
  occupancyStatus: OccupancyStatus | null;
  directionId: 0 | 1 | null;
  currentStopSequence: number | null;
  isRevenue: boolean;
  updatedAt: string;
  routeId: string | null;
  tripId: string | null;
  stopId: string | null;
}

/** Filter yang dipilih user di dropdown. */
export interface VehicleFilters {
  routeIds: string[];
  tripIds: string[];
}

export interface VehicleListParams extends VehicleFilters {
  /** Mulai dari 1. */
  page: number;
  pageSize: number;
}

export interface VehicleListResult {
  vehicles: Vehicle[];
  /** Rute yang ikut di-`include`, untuk badge warna di kartu. */
  routesById: Record<string, Route>;
  totalPages: number;
}

export interface VehicleDetail {
  vehicle: Vehicle;
  route: Route | null;
  trip: Trip | null;
  stop: Stop | null;
}
