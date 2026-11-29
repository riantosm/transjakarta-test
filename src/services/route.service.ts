import { FILTER_PAGE_LIMIT } from "@/constants/api";
import type { JsonApiListResponse } from "@/types/jsonapi.types";
import type { RoutePage, RouteResource } from "@/types/route.types";
import { getNextOffset } from "@/utils/jsonapi";
import { toRoute } from "@/utils/mbta-mappers";
import { apiGet } from "./api-client";

const ROUTE_FIELDS =
  "short_name,long_name,description,type,color,text_color,direction_names,direction_destinations";

export const routeService = {
  /** Satu potong daftar rute untuk infinite scroll dropdown. */
  async listPage(
    offset: number,
    limit: number = FILTER_PAGE_LIMIT,
    signal?: AbortSignal,
  ): Promise<RoutePage> {
    const response = await apiGet<JsonApiListResponse<RouteResource>>("/routes", {
      signal,
      params: {
        "page[offset]": offset,
        "page[limit]": limit,
        sort: "sort_order",
        "fields[route]": ROUTE_FIELDS,
      },
    });
    return { routes: response.data.map(toRoute), nextOffset: getNextOffset(response.links) };
  },
};
