import { FILTER_PAGE_LIMIT } from "@/constants/api";
import type { JsonApiListResponse } from "@/types/jsonapi.types";
import type { TripPage, TripResource } from "@/types/trip.types";
import { getNextOffset } from "@/utils/jsonapi";
import { toTrip } from "@/utils/mbta-mappers";
import { apiGet } from "./api-client";

export const tripService = {
  /**
   * Satu potong daftar trip untuk rute terpilih. `GET /trips` wajib punya minimal satu filter,
   * jadi pemanggil harus memastikan `routeIds` tidak kosong. `date` (YYYY-MM-DD) membatasi
   * ke trip yang berjalan hari itu.
   */
  async listPage(
    routeIds: string[],
    date: string,
    offset: number,
    limit: number = FILTER_PAGE_LIMIT,
    signal?: AbortSignal,
  ): Promise<TripPage> {
    const response = await apiGet<JsonApiListResponse<TripResource>>("/trips", {
      signal,
      params: {
        "filter[route]": routeIds.join(","),
        "filter[date]": date,
        "page[offset]": offset,
        "page[limit]": limit,
        "fields[trip]":
          "headsign,name,direction_id,wheelchair_accessible,bikes_allowed,revenue,route",
      },
    });
    return { trips: response.data.map(toTrip), nextOffset: getNextOffset(response.links) };
  },
};
