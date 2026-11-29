import { http, HttpResponse } from "msw";
import { MBTA_API_BASE_URL } from "@/constants/api";

/** Data contoh berbentuk respons MBTA v3 untuk test. */

export const VEHICLES_URL = `${MBTA_API_BASE_URL}/vehicles`;
export const ROUTES_URL = `${MBTA_API_BASE_URL}/routes`;
export const TRIPS_URL = `${MBTA_API_BASE_URL}/trips`;

export function makeVehicle(index: number, overrides: Record<string, unknown> = {}) {
  return {
    id: `y${1800 + index}`,
    type: "vehicle",
    attributes: {
      label: String(1800 + index),
      current_status: ["IN_TRANSIT_TO", "STOPPED_AT", "INCOMING_AT"][index % 3],
      latitude: 42.3 + index / 1000,
      longitude: -71.05 - index / 1000,
      updated_at: "2026-11-27T07:01:52-05:00",
      ...overrides,
    },
    relationships: {
      route: { data: { id: "Red", type: "route" } },
      trip: { data: { id: `t${index}`, type: "trip" } },
      stop: { data: { id: "70085", type: "stop" } },
    },
  };
}

export const redRoute = {
  id: "Red",
  type: "route",
  attributes: {
    color: "DA291C",
    text_color: "FFFFFF",
    short_name: "",
    long_name: "Red Line",
    description: "Rapid Transit",
    type: 1,
    direction_names: ["South", "North"],
    direction_destinations: ["Ashmont/Braintree", "Alewife"],
    fare_class: "Rapid Transit",
    sort_order: 10010,
  },
};

/** Handler `/vehicles` yang membedakan request daftar dan request hitung total. */
export function vehiclesHandler({ total, pageSize = 12 }: { total: number; pageSize?: number }) {
  return http.get(VEHICLES_URL, ({ request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("page[limit]") ?? pageSize);
    const offset = Number(url.searchParams.get("page[offset]") ?? 0);

    if (total === 0) return HttpResponse.json({ data: [] });

    const count = Math.max(0, Math.min(limit, total - offset));
    const lastOffset = Math.floor((total - 1) / limit) * limit;
    return HttpResponse.json({
      data: Array.from({ length: count }, (_, i) => makeVehicle(offset + i)),
      included: [redRoute],
      links: { last: `${VEHICLES_URL}?page[limit]=${limit}&page[offset]=${lastOffset}` },
    });
  });
}

export const routesHandler = http.get(ROUTES_URL, () =>
  HttpResponse.json({ data: [redRoute], links: {} }),
);
