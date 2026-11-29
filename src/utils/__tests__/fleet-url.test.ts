import { describe, expect, it } from "vitest";
import { initialFleetState } from "@/store/use-fleet-store";
import { parseFleetSearchParams, toFleetSearchParams } from "@/utils/fleet-url";

describe("toFleetSearchParams", () => {
  it("state default menghasilkan URL kosong", () => {
    expect(toFleetSearchParams(initialFleetState)).toBe("");
  });

  it("menulis filter, halaman, ukuran, dan popup yang terbuka", () => {
    const query = toFleetSearchParams({
      ...initialFleetState,
      selectedRouteIds: ["Orange", "Red"],
      selectedTrips: [{ id: "77871021", routeId: "Red" }],
      page: 2,
      pageSize: 24,
      openVehicleId: "y1824",
      isDetailOpen: true,
    });
    expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
      route: "Orange,Red",
      trip: "Red:77871021",
      page: "2",
      size: "24",
      vehicle: "y1824",
    });
  });
});

describe("parseFleetSearchParams", () => {
  it("kebalikan dari toFleetSearchParams", () => {
    expect(
      parseFleetSearchParams("?route=Red,Green-B&trip=Green-B:123&page=3&size=48&vehicle=y1"),
    ).toEqual({
      selectedRouteIds: ["Red", "Green-B"],
      selectedTrips: [{ id: "123", routeId: "Green-B" }],
      page: 3,
      pageSize: 48,
      openVehicleId: "y1",
      isDetailOpen: true,
    });
  });

  it("mengabaikan nilai yang tidak valid", () => {
    expect(parseFleetSearchParams("?page=-2&size=13&trip=tanparute")).toEqual({});
  });
});
