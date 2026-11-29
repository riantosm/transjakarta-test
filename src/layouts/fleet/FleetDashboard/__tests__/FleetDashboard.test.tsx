import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
import { onlineManager } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { initialFleetState, useFleetStore } from "@/store/use-fleet-store";
import { server } from "@/test/msw/server";
import {
  makeVehicle,
  redRoute,
  routesHandler,
  vehiclesHandler,
  VEHICLES_URL,
} from "@/test/msw/fixtures";
import { renderWithProviders } from "@/test/render";
import { FleetDashboard } from "@/layouts/fleet/FleetDashboard";

describe("FleetDashboard", () => {
  beforeEach(() => useFleetStore.setState(initialFleetState));
  afterEach(() => onlineManager.setOnline(true));

  it("menampilkan kartu kendaraan, rentang data, dan pagination", async () => {
    server.use(vehiclesHandler({ total: 34 }), routesHandler);
    renderWithProviders(<FleetDashboard />);

    const list = await screen.findByRole("list", { name: "Daftar kendaraan" });
    expect(within(list).getAllByRole("button")).toHaveLength(12);
    expect(within(list).getAllByText("Red Line")[0]).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveTextContent(
        "Menampilkan 1–12 dari 34 data",
      ),
    );
    expect(screen.getByText(/Halaman 1 dari 3/)).toBeInTheDocument();
  });

  it("pindah ke halaman berikutnya", async () => {
    server.use(vehiclesHandler({ total: 34 }), routesHandler);
    const user = userEvent.setup();
    renderWithProviders(<FleetDashboard />);

    await screen.findByRole("list", { name: "Daftar kendaraan" });
    await user.click(screen.getByRole("button", { name: "Halaman berikutnya" }));

    expect(useFleetStore.getState().page).toBe(2);
    expect(
      await screen.findByRole("button", { name: "Lihat detail kendaraan 1812" }),
    ).toBeInTheDocument();
  });

  it("empty state dengan tombol reset saat filter tidak menghasilkan data", async () => {
    useFleetStore.setState({ selectedRouteIds: ["Red"] });
    server.use(vehiclesHandler({ total: 0 }), routesHandler);
    const user = userEvent.setup();
    renderWithProviders(<FleetDashboard />);

    expect(await screen.findByText("Tidak ada kendaraan")).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: /Reset filter/ }).at(-1)!);
    expect(useFleetStore.getState().selectedRouteIds).toEqual([]);
  });

  it("pesan error yang mudah dipahami saat server gagal", async () => {
    server.use(
      http.get(VEHICLES_URL, () => new HttpResponse(null, { status: 500 })),
      routesHandler,
    );
    renderWithProviders(<FleetDashboard />);

    expect(await screen.findByText("Data kendaraan gagal dimuat")).toBeInTheDocument();
    expect(
      screen.getByText("Server sedang bermasalah. Silakan coba beberapa saat lagi."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Coba lagi" })).toBeInTheDocument();
  });

  it("klik kartu membuka popup detail berisi data rute dan trip", async () => {
    server.use(
      vehiclesHandler({ total: 3 }),
      routesHandler,
      http.get(`${VEHICLES_URL}/:id`, () =>
        HttpResponse.json({
          // Tanpa koordinat supaya test tidak memuat Leaflet.
          data: makeVehicle(0, {
            latitude: null,
            longitude: null,
            bearing: 90,
            speed: null,
            occupancy_status: "FEW_SEATS_AVAILABLE",
            current_stop_sequence: 4,
            direction_id: 1,
            revenue: "REVENUE",
          }),
          included: [
            redRoute,
            {
              id: "t0",
              type: "trip",
              attributes: {
                headsign: "Alewife",
                name: "",
                direction_id: 1,
                wheelchair_accessible: 1,
                bikes_allowed: 0,
                block_id: "B1",
                revenue: "REVENUE",
              },
              relationships: { route: { data: { id: "Red", type: "route" } } },
            },
          ],
        }),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<FleetDashboard />);

    await user.click(await screen.findByRole("button", { name: "Lihat detail kendaraan 1800" }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Kendaraan 1800")).toBeInTheDocument();
    expect(await within(dialog).findByText("Menuju Alewife")).toBeInTheDocument();
    expect(within(dialog).getByText("Sedikit kursi tersedia")).toBeInTheDocument();
    expect(within(dialog).getByText("90° · Timur")).toBeInTheDocument();
    expect(within(dialog).getByText("North → Alewife")).toBeInTheDocument();
    expect(within(dialog).getByText("Posisi kendaraan tidak tersedia.")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Tutup detail" }));
    expect(useFleetStore.getState().isDetailOpen).toBe(false);
  });

  it("switch Live mematikan dan menyalakan lagi auto-refresh", async () => {
    server.use(vehiclesHandler({ total: 3 }), routesHandler);
    const user = userEvent.setup();
    renderWithProviders(<FleetDashboard />);

    const toggle = screen.getByRole("switch", { name: /perbarui otomatis/ });
    expect(toggle).toHaveAttribute("aria-checked", "true");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(useFleetStore.getState().autoRefresh).toBe(false);

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(useFleetStore.getState().autoRefresh).toBe(true);
  });

  it("offline setelah data tampil: banner data terakhir + Coba lagi menyambungkan lagi", async () => {
    server.use(vehiclesHandler({ total: 3 }), routesHandler);
    const user = userEvent.setup();
    renderWithProviders(<FleetDashboard />);
    await screen.findByRole("list", { name: "Daftar kendaraan" });

    act(() => onlineManager.setOnline(false));

    expect(await screen.findByText(/Anda sedang offline/)).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: /perbarui otomatis/ })).toHaveTextContent("Offline");
    // Kartu terakhir tetap tampil.
    expect(screen.getByRole("list", { name: "Daftar kendaraan" })).toBeInTheDocument();

    // jsdom: navigator.onLine = true → "Coba lagi" menandai online lagi dan banner hilang.
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    await waitFor(() => expect(screen.queryByText(/Anda sedang offline/)).not.toBeInTheDocument());
    expect(onlineManager.isOnline()).toBe(true);
  });

  it("offline sebelum data pertama dimuat: pesan tanpa koneksi, bukan skeleton terus", async () => {
    onlineManager.setOnline(false);
    server.use(vehiclesHandler({ total: 3 }), routesHandler);
    renderWithProviders(<FleetDashboard />);

    expect(await screen.findByText("Tidak ada koneksi internet")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Coba lagi" })).toBeInTheDocument();
  });
});
