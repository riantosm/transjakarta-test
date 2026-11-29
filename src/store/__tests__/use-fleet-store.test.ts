import { beforeEach, describe, expect, it } from "vitest";
import { AUTO_REFRESH_STORAGE_KEY } from "@/constants/storage-keys";
import { initialFleetState, useFleetStore } from "@/store/use-fleet-store";

const store = () => useFleetStore.getState();

describe("useFleetStore", () => {
  beforeEach(() => useFleetStore.setState(initialFleetState));

  it("ganti rute → kembali ke halaman 1 dan buang trip dari rute yang di-unselect", () => {
    store().setRoutes(["Red", "Orange"]);
    store().setTrips([
      { id: "t-red", routeId: "Red" },
      { id: "t-orange", routeId: "Orange" },
    ]);
    store().setPage(3);

    store().setRoutes(["Red"]);

    expect(store().selectedRouteIds).toEqual(["Red"]);
    expect(store().selectedTrips).toEqual([{ id: "t-red", routeId: "Red" }]);
    expect(store().page).toBe(1);
  });

  it("hapus satu rute lewat chip juga membuang trip-nya", () => {
    store().setRoutes(["Red", "Orange"]);
    store().setTrips([
      { id: "t-red", routeId: "Red" },
      { id: "t-orange", routeId: "Orange" },
    ]);
    store().removeRoute("Orange");
    expect(store().selectedRouteIds).toEqual(["Red"]);
    expect(store().selectedTrips).toEqual([{ id: "t-red", routeId: "Red" }]);
  });

  it("hapus satu trip", () => {
    store().setRoutes(["Red"]);
    store().setTrips([
      { id: "t1", routeId: "Red" },
      { id: "t2", routeId: "Red" },
    ]);
    store().removeTrip("t1");
    expect(store().selectedTrips).toEqual([{ id: "t2", routeId: "Red" }]);
  });

  it("ganti jumlah per halaman → kembali ke halaman 1", () => {
    store().setPage(4);
    store().setPageSize(48);
    expect(store()).toMatchObject({ page: 1, pageSize: 48 });
  });

  it("halaman tidak bisa kurang dari 1", () => {
    store().setPage(0);
    expect(store().page).toBe(1);
  });

  it("reset filter mengosongkan rute dan trip", () => {
    store().setRoutes(["Red"]);
    store().setTrips([{ id: "t1", routeId: "Red" }]);
    store().resetFilters();
    expect(store()).toMatchObject({ selectedRouteIds: [], selectedTrips: [], page: 1 });
  });

  it("tutup popup menyimpan id terakhir supaya animasi keluar tetap berisi", () => {
    store().openVehicle("y3340");
    expect(store()).toMatchObject({ openVehicleId: "y3340", isDetailOpen: true });
    store().closeVehicle();
    expect(store()).toMatchObject({ openVehicleId: "y3340", isDetailOpen: false });
  });

  it("hydrate dari URL membuang trip yang rutenya tidak dipilih", () => {
    store().hydrate({
      selectedRouteIds: ["Red"],
      selectedTrips: [
        { id: "a", routeId: "Red" },
        { id: "b", routeId: "Blue" },
      ],
      page: 2,
    });
    expect(store()).toMatchObject({
      selectedRouteIds: ["Red"],
      selectedTrips: [{ id: "a", routeId: "Red" }],
      page: 2,
    });
  });

  it("auto-refresh default aktif dan pilihan disimpan di localStorage", () => {
    expect(store().autoRefresh).toBe(true);

    store().setAutoRefresh(false);
    expect(store().autoRefresh).toBe(false);
    expect(localStorage.getItem(AUTO_REFRESH_STORAGE_KEY)).toBe("off");

    store().setAutoRefresh(true);
    expect(localStorage.getItem(AUTO_REFRESH_STORAGE_KEY)).toBe("on");
  });
});
