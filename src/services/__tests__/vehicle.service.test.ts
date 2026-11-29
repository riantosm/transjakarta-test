import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { MBTA_API_BASE_URL } from "@/constants/api";
import { ApiError, NETWORK_ERROR_MESSAGE } from "@/services/api-client";
import { vehicleService } from "@/services/vehicle.service";
import { server } from "@/test/msw/server";

const VEHICLES_URL = `${MBTA_API_BASE_URL}/vehicles`;

const vehicleResource = {
  id: "y3340",
  type: "vehicle",
  attributes: {
    label: "3340",
    current_status: "STOPPED_AT",
    current_stop_sequence: 1,
    direction_id: 1,
    latitude: 42.41275,
    longitude: -70.99218,
    bearing: 45,
    speed: null,
    occupancy_status: "MANY_SEATS_AVAILABLE",
    revenue: "REVENUE",
    updated_at: "2026-11-27T07:01:52-05:00",
  },
  relationships: {
    route: { data: { id: "116", type: "route" } },
    trip: { data: { id: "78647561", type: "trip" } },
    stop: { data: { id: "15796", type: "stop" } },
  },
};

const routeResource = {
  id: "116",
  type: "route",
  attributes: {
    color: "FFC72C",
    text_color: "000000",
    short_name: "116",
    long_name: "Wonderland Station - Maverick Station",
    description: "Frequent Bus",
    type: 3,
    direction_names: ["Outbound", "Inbound"],
    direction_destinations: ["Wonderland Station", "Maverick Station"],
    fare_class: "Local Bus",
    sort_order: 51160,
  },
};

describe("vehicleService.list", () => {
  it("mengirim parameter pagination + filter dan memetakan hasilnya", async () => {
    let requestUrl: URL | undefined;
    server.use(
      http.get(VEHICLES_URL, ({ request }) => {
        requestUrl = new URL(request.url);
        return HttpResponse.json({
          data: [vehicleResource],
          included: [routeResource],
          links: { last: `${VEHICLES_URL}?page[limit]=12&page[offset]=24` },
        });
      }),
    );

    const result = await vehicleService.list({
      page: 2,
      pageSize: 12,
      routeIds: ["116"],
      tripIds: [],
    });

    expect(requestUrl?.searchParams.get("page[offset]")).toBe("12");
    expect(requestUrl?.searchParams.get("page[limit]")).toBe("12");
    expect(requestUrl?.searchParams.get("filter[route]")).toBe("116");
    expect(requestUrl?.searchParams.get("include")).toBe("route");
    expect(result.totalPages).toBe(3);
    expect(result.vehicles[0]).toMatchObject({
      id: "y3340",
      label: "3340",
      status: "STOPPED_AT",
      routeId: "116",
      tripId: "78647561",
    });
    expect(result.routesById["116"]).toMatchObject({ shortName: "116", color: "#FFC72C" });
  });

  it("melempar ApiError dengan pesan ramah saat server error", async () => {
    server.use(http.get(VEHICLES_URL, () => new HttpResponse(null, { status: 503 })));

    await expect(
      vehicleService.list({ page: 1, pageSize: 12, routeIds: [], tripIds: [] }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 503,
      message: "Server sedang bermasalah. Silakan coba beberapa saat lagi.",
    });
  });

  it("menghitung sisa detik rate limit dari x-ratelimit-reset", async () => {
    const reset = Math.ceil(Date.now() / 1000) + 30;
    server.use(
      http.get(
        VEHICLES_URL,
        () =>
          new HttpResponse(null, { status: 429, headers: { "x-ratelimit-reset": String(reset) } }),
      ),
    );

    const error = await vehicleService
      .list({ page: 1, pageSize: 12, routeIds: [], tripIds: [] })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).retryAfterSeconds).toBeGreaterThanOrEqual(29);
    expect((error as ApiError).retryAfterSeconds).toBeLessThanOrEqual(31);
  });

  it("gagal jaringan menjadi ApiError status 0", async () => {
    server.use(http.get(VEHICLES_URL, () => HttpResponse.error()));

    await expect(
      vehicleService.list({ page: 1, pageSize: 12, routeIds: [], tripIds: [] }),
    ).rejects.toMatchObject({ status: 0, message: NETWORK_ERROR_MESSAGE });
  });
});

describe("vehicleService.count", () => {
  it("total = offset links.last + 1, dengan filter[trip] menggantikan filter[route]", async () => {
    let requestUrl: URL | undefined;
    server.use(
      http.get(VEHICLES_URL, ({ request }) => {
        requestUrl = new URL(request.url);
        return HttpResponse.json({
          data: [{ id: "y1", type: "vehicle", attributes: {} }],
          links: { last: `${VEHICLES_URL}?page[limit]=1&page[offset]=33` },
        });
      }),
    );

    const total = await vehicleService.count({ routeIds: ["Red"], tripIds: ["t1"] });

    expect(total).toBe(34);
    expect(requestUrl?.searchParams.get("filter[trip]")).toBe("t1");
    expect(requestUrl?.searchParams.has("filter[route]")).toBe(false);
    expect(requestUrl?.searchParams.get("fields[vehicle]")).toBe("");
  });
});

describe("vehicleService.detail", () => {
  it("menggabungkan rute, trip, dan halte dari included", async () => {
    server.use(
      http.get(`${VEHICLES_URL}/y3340`, () =>
        HttpResponse.json({
          data: vehicleResource,
          included: [
            routeResource,
            {
              id: "78647561",
              type: "trip",
              attributes: {
                headsign: "Maverick",
                name: "",
                direction_id: 1,
                wheelchair_accessible: 1,
                bikes_allowed: 1,
                block_id: "L116-7",
                revenue: "REVENUE",
              },
              relationships: { route: { data: { id: "116", type: "route" } } },
            },
            {
              id: "15796",
              type: "stop",
              attributes: {
                name: "Wonderland",
                description: "Wonderland - Busway Berth A",
                platform_name: "Busway Berth A",
                municipality: "Revere",
                latitude: 42.413593,
                longitude: -70.992021,
              },
            },
          ],
        }),
      ),
    );

    const detail = await vehicleService.detail("y3340");

    expect(detail.vehicle.label).toBe("3340");
    expect(detail.route?.longName).toBe("Wonderland Station - Maverick Station");
    expect(detail.trip).toMatchObject({ headsign: "Maverick", routeId: "116" });
    expect(detail.stop?.name).toBe("Wonderland");
  });
});
