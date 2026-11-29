import type { VehicleStatus } from "@/types/vehicle.types";

/** Kelas warna (token semantik) per status kendaraan: badge dan titik legenda. */
export const STATUS_TONE_CLASS: Record<VehicleStatus, { badge: string; dot: string }> = {
  IN_TRANSIT_TO: { badge: "bg-status-transit-soft text-status-transit", dot: "bg-status-transit" },
  STOPPED_AT: { badge: "bg-status-stopped-soft text-status-stopped", dot: "bg-status-stopped" },
  INCOMING_AT: {
    badge: "bg-status-incoming-soft text-status-incoming",
    dot: "bg-status-incoming",
  },
};
