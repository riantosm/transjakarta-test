import type { Route, RouteResource } from "@/types/route.types";
import type { Stop, StopResource } from "@/types/stop.types";
import type { Trip, TripResource } from "@/types/trip.types";
import type { Vehicle, VehicleResource } from "@/types/vehicle.types";

/** Ubah resource JSON:API mentah menjadi model camelCase yang dipakai komponen. */

function toHexColor(value: string | null | undefined, fallback: string): string {
  return value && /^[0-9a-f]{6}$/i.test(value) ? `#${value.toUpperCase()}` : fallback;
}

export function toVehicle(resource: VehicleResource): Vehicle {
  const a = resource.attributes;
  const r = resource.relationships;
  return {
    id: resource.id,
    label: a.label,
    status: a.current_status,
    latitude: a.latitude,
    longitude: a.longitude,
    bearing: a.bearing,
    speed: a.speed,
    occupancyStatus: a.occupancy_status,
    directionId: a.direction_id,
    currentStopSequence: a.current_stop_sequence,
    isRevenue: a.revenue !== "NON_REVENUE",
    updatedAt: a.updated_at,
    routeId: r?.route?.data?.id ?? null,
    tripId: r?.trip?.data?.id ?? null,
    stopId: r?.stop?.data?.id ?? null,
  };
}

export function toRoute(resource: RouteResource): Route {
  const a = resource.attributes;
  return {
    id: resource.id,
    shortName: a.short_name ?? "",
    longName: a.long_name ?? "",
    description: a.description ?? "",
    type: a.type,
    color: toHexColor(a.color, "#476788"),
    textColor: toHexColor(a.text_color, "#FFFFFF"),
    directionNames: a.direction_names ?? [],
    directionDestinations: a.direction_destinations ?? [],
  };
}

export function toTrip(resource: TripResource): Trip {
  const a = resource.attributes;
  return {
    id: resource.id,
    headsign: a.headsign ?? "",
    name: a.name ?? "",
    directionId: a.direction_id,
    wheelchairAccessible: a.wheelchair_accessible,
    bikesAllowed: a.bikes_allowed,
    isRevenue: a.revenue !== "NON_REVENUE",
    routeId: resource.relationships?.route?.data?.id ?? null,
  };
}

export function toStop(resource: StopResource): Stop {
  const a = resource.attributes;
  return {
    id: resource.id,
    name: a.name,
    description: a.description,
    platformName: a.platform_name,
    municipality: a.municipality,
    latitude: a.latitude,
    longitude: a.longitude,
  };
}

/** Label rute untuk badge: nomor/nama pendek, atau nama panjang kalau nama pendek kosong (mis. "Red Line"). */
export function getRouteBadgeLabel(route: Pick<Route, "shortName" | "longName" | "id">): string {
  return route.shortName || route.longName || route.id;
}
