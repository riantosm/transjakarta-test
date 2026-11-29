import { describe, expect, it } from "vitest";
import { buildVehicleFilterParams, normalizeIds } from "@/utils/vehicle-filters";

describe("buildVehicleFilterParams", () => {
  it("tanpa filter: tidak ada parameter", () => {
    expect(buildVehicleFilterParams({ routeIds: [], tripIds: [] })).toEqual({});
  });

  it("hanya rute: filter[route] dipisah koma", () => {
    expect(buildVehicleFilterParams({ routeIds: ["Red", "Orange"], tripIds: [] })).toEqual({
      "filter[route]": "Red,Orange",
    });
  });

  it("ada trip: hanya filter[trip], karena di MBTA filter[trip] menimpa filter[route]", () => {
    expect(buildVehicleFilterParams({ routeIds: ["Red"], tripIds: ["1", "2"] })).toEqual({
      "filter[trip]": "1,2",
    });
  });
});

describe("normalizeIds", () => {
  it("urut dan tanpa duplikat", () => {
    expect(normalizeIds(["b", "a", "b"])).toEqual(["a", "b"]);
  });
});
