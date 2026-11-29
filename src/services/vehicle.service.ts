import type { JsonApiListResponse, JsonApiSingleResponse } from "@/types/jsonapi.types";
import type { Route, RouteResource } from "@/types/route.types";
import type { StopResource } from "@/types/stop.types";
import type { TripResource } from "@/types/trip.types";
import type {
  VehicleDetail,
  VehicleFilters,
  VehicleIncluded,
  VehicleListParams,
  VehicleListResult,
  VehicleResource,
} from "@/types/vehicle.types";
import {
  findIncluded,
  getTotalFromSingleItemPage,
  getTotalPages,
  indexIncluded,
} from "@/utils/jsonapi";
import { toRoute, toStop, toTrip, toVehicle } from "@/utils/mbta-mappers";
import { buildVehicleFilterParams } from "@/utils/vehicle-filters";
import { apiGet } from "./api-client";

/** Sparse fieldset: hanya kolom yang dipakai kartu, supaya payload kecil. */
const LIST_VEHICLE_FIELDS = "label,current_status,latitude,longitude,updated_at,route";
const ROUTE_FIELDS =
  "short_name,long_name,description,type,color,text_color,direction_names,direction_destinations";

export const vehicleService = {
  /** Satu halaman kendaraan (pagination server-side `page[offset]` / `page[limit]`). */
  async list(params: VehicleListParams, signal?: AbortSignal): Promise<VehicleListResult> {
    const response = await apiGet<JsonApiListResponse<VehicleResource, RouteResource>>(
      "/vehicles",
      {
        signal,
        params: {
          ...buildVehicleFilterParams(params),
          "page[offset]": (params.page - 1) * params.pageSize,
          "page[limit]": params.pageSize,
          sort: "label",
          include: "route",
          "fields[vehicle]": LIST_VEHICLE_FIELDS,
          "fields[route]": ROUTE_FIELDS,
        },
      },
    );

    const routesById: Record<string, Route> = {};
    for (const resource of response.included ?? []) {
      if (resource.type === "route") routesById[resource.id] = toRoute(resource);
    }

    return {
      vehicles: response.data.map(toVehicle),
      routesById,
      totalPages: getTotalPages(response.links, params.pageSize, response.data.length),
    };
  },

  /**
   * Total kendaraan untuk filter tertentu. MBTA tidak mengirim total, jadi minta 1 item tanpa
   * atribut dan baca offset `links.last`. Di-cache per filter, bukan per halaman.
   */
  async count(filters: VehicleFilters, signal?: AbortSignal): Promise<number> {
    const response = await apiGet<JsonApiListResponse<VehicleResource>>("/vehicles", {
      signal,
      params: {
        ...buildVehicleFilterParams(filters),
        "page[limit]": 1,
        "fields[vehicle]": "",
      },
    });
    return getTotalFromSingleItemPage(response.links, response.data.length);
  },

  /** Detail satu kendaraan + rute, trip, dan halte saat ini dalam satu request. */
  async detail(id: string, signal?: AbortSignal): Promise<VehicleDetail> {
    const response = await apiGet<JsonApiSingleResponse<VehicleResource, VehicleIncluded>>(
      `/vehicles/${encodeURIComponent(id)}`,
      { signal, params: { include: "route,trip,stop" } },
    );

    const vehicle = toVehicle(response.data);
    const included = indexIncluded(response.included);
    const route = findIncluded(included, "route", vehicle.routeId) as RouteResource | undefined;
    const trip = findIncluded(included, "trip", vehicle.tripId) as TripResource | undefined;
    const stop = findIncluded(included, "stop", vehicle.stopId) as StopResource | undefined;

    return {
      vehicle,
      route: route ? toRoute(route) : null,
      trip: trip ? toTrip(trip) : null,
      stop: stop ? toStop(stop) : null,
    };
  },
};
