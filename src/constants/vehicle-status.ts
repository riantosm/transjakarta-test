import type { RouteType } from "@/types/route.types";
import type { OccupancyStatus, VehicleStatus } from "@/types/vehicle.types";

export const VEHICLE_STATUS_LABEL: Record<VehicleStatus, string> = {
  IN_TRANSIT_TO: "Dalam perjalanan",
  STOPPED_AT: "Berhenti di halte",
  INCOMING_AT: "Mendekati halte",
};

export const VEHICLE_STATUSES = Object.keys(VEHICLE_STATUS_LABEL) as VehicleStatus[];

export const OCCUPANCY_LABEL: Record<OccupancyStatus, string> = {
  EMPTY: "Kosong",
  MANY_SEATS_AVAILABLE: "Banyak kursi tersedia",
  FEW_SEATS_AVAILABLE: "Sedikit kursi tersedia",
  STANDING_ROOM_ONLY: "Hanya tempat berdiri",
  CRUSHED_STANDING_ROOM_ONLY: "Sangat padat",
  FULL: "Penuh",
  NOT_ACCEPTING_PASSENGERS: "Tidak menerima penumpang",
  NO_DATA_AVAILABLE: "Tidak ada data",
  NOT_BOARDABLE: "Tidak bisa dinaiki",
};

export const ROUTE_TYPE_LABEL: Record<RouteType, string> = {
  0: "Light rail",
  1: "Subway",
  2: "Commuter rail",
  3: "Bus",
  4: "Ferry",
};
