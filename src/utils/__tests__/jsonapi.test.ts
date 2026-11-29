import { describe, expect, it } from "vitest";
import {
  getNextOffset,
  getOffsetFromLink,
  getTotalFromSingleItemPage,
  getTotalPages,
  indexIncluded,
} from "@/utils/jsonapi";

const link = (offset: number, limit = 12) =>
  `https://api-v3.mbta.com/vehicles?page[limit]=${limit}&page[offset]=${offset}&sort=label`;

describe("getOffsetFromLink", () => {
  it("membaca page[offset] dari link MBTA (bracket literal maupun ter-encode)", () => {
    expect(getOffsetFromLink(link(718))).toBe(718);
    expect(getOffsetFromLink("https://x.test/v?page%5Boffset%5D=24")).toBe(24);
  });

  it("null kalau link atau parameter tidak ada", () => {
    expect(getOffsetFromLink(undefined)).toBeNull();
    expect(getOffsetFromLink("https://x.test/v?page[limit]=1")).toBeNull();
  });
});

describe("getTotalPages", () => {
  it("offset terakhir / limit + 1", () => {
    expect(getTotalPages({ last: link(24) }, 12, 12)).toBe(3);
    expect(getTotalPages({ last: link(0) }, 12, 5)).toBe(1);
  });

  it("tanpa links: 1 halaman kalau ada data, 0 kalau kosong", () => {
    expect(getTotalPages(undefined, 12, 3)).toBe(1);
    expect(getTotalPages(undefined, 12, 0)).toBe(0);
  });
});

describe("getTotalFromSingleItemPage", () => {
  it("total = offset terakhir + 1 pada request page[limit]=1", () => {
    expect(getTotalFromSingleItemPage({ last: link(718, 1) }, 1)).toBe(719);
  });

  it("0 kalau tidak ada data", () => {
    expect(getTotalFromSingleItemPage(undefined, 0)).toBe(0);
  });
});

describe("getNextOffset", () => {
  it("null di halaman terakhir", () => {
    expect(getNextOffset({ next: link(20, 20) })).toBe(20);
    expect(getNextOffset({ last: link(0) })).toBeNull();
  });
});

describe("indexIncluded", () => {
  it("mengindeks resource per type:id", () => {
    const index = indexIncluded([
      { id: "Red", type: "route", attributes: {} },
      { id: "1", type: "trip", attributes: {} },
    ]);
    expect(index.get("route:Red")?.id).toBe("Red");
    expect(index.get("trip:1")?.type).toBe("trip");
  });
});
