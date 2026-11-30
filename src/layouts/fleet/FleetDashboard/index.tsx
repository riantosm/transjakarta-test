import { useEffect } from "react";
import { AlertTriangle, RotateCcw, WifiOff } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/atoms/Button";
import { Spinner } from "@/components/atoms/Spinner";
import { Pagination } from "@/components/molecules/Pagination";
import { StatusMessage } from "@/components/molecules/StatusMessage";
import { PAGE_SIZE_OPTIONS } from "@/constants/api";
import { VEHICLE_STATUS_LABEL, VEHICLE_STATUSES } from "@/constants/vehicle-status";
import { STATUS_TONE_CLASS } from "@/constants/vehicle-status-tone";
import { retryWhenOnline, useOnlineStatus } from "@/hooks/use-online-status";
import { useVehicleFilters, useVehicleListParams } from "@/hooks/use-vehicle-list-params";
import { useRefreshVehicles, useVehicles, useVehiclesTotal } from "@/hooks/use-vehicles";
import { getApiErrorMessage } from "@/services/api-client";
import { useFleetStore } from "@/store/use-fleet-store";
import { cn } from "@/utils/cn";
import { getPageRange } from "@/utils/pagination";
import { FilterBar } from "@/layouts/fleet/FilterBar";
import { FleetFooter } from "@/layouts/fleet/FleetFooter";
import { FleetHeader } from "@/layouts/fleet/FleetHeader";
import { VehicleDetailDialog } from "@/layouts/fleet/VehicleDetailDialog";
import { VehicleGrid, VehicleGridSkeleton } from "@/layouts/fleet/VehicleGrid";

export function FleetDashboard() {
  const params = useVehicleListParams();
  const filters = useVehicleFilters();
  const vehiclesQuery = useVehicles(params);
  const totalQuery = useVehiclesTotal(filters);
  const { refresh, isFetching } = useRefreshVehicles();
  const isOnline = useOnlineStatus();
  const { setPage, setPageSize, openVehicle, resetFilters, autoRefresh, setAutoRefresh } =
    useFleetStore(
      useShallow((state) => ({
        setPage: state.setPage,
        setPageSize: state.setPageSize,
        openVehicle: state.openVehicle,
        resetFilters: state.resetFilters,
        autoRefresh: state.autoRefresh,
        setAutoRefresh: state.setAutoRefresh,
      })),
    );

  // Saat offline query dijeda (bukan gagal), jadi "Coba lagi" perlu cek koneksi dulu.
  const retryConnection = () => retryWhenOnline(!isOnline, () => void refresh());

  const handleAutoRefreshChange = (enabled: boolean) => {
    setAutoRefresh(enabled);
    // Saat diaktifkan lagi, langsung ambil data terbaru tanpa menunggu interval berikutnya.
    if (enabled) void refresh();
  };

  const data = vehiclesQuery.data;
  const totalPages = data?.totalPages ?? 0;
  const total = totalQuery.data;
  const hasFilters = filters.routeIds.length > 0 || filters.tripIds.length > 0;
  const isChangingPage = vehiclesQuery.isPlaceholderData;

  // Jumlah kendaraan berubah real-time: kalau halaman aktif tidak ada lagi, pindah ke halaman terakhir.
  useEffect(() => {
    if (data && !isChangingPage && totalPages > 0 && params.page > totalPages) {
      setPage(totalPages);
    }
  }, [data, isChangingPage, totalPages, params.page, setPage]);

  const resetButton = (
    <Button variant="outline" onClick={resetFilters} leftIcon={<RotateCcw aria-hidden />}>
      Reset filter
    </Button>
  );

  let content;
  if (vehiclesQuery.isPending && !isOnline) {
    content = (
      <StatusMessage
        tone="error"
        title="Tidak ada koneksi internet"
        description="Data kendaraan belum bisa dimuat. Periksa koneksi Anda; data akan dimuat otomatis saat koneksi kembali."
        action={<Button onClick={retryConnection}>Coba lagi</Button>}
      />
    );
  } else if (vehiclesQuery.isPending) {
    content = <VehicleGridSkeleton count={params.pageSize} />;
  } else if (!data) {
    content = (
      <StatusMessage
        tone="error"
        title="Data kendaraan gagal dimuat"
        description={getApiErrorMessage(vehiclesQuery.error)}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => vehiclesQuery.refetch()} isLoading={vehiclesQuery.isFetching}>
              Coba lagi
            </Button>
            {hasFilters && resetButton}
          </div>
        }
      />
    );
  } else if (data.vehicles.length === 0) {
    content = hasFilters ? (
      <StatusMessage
        tone="empty"
        title="Tidak ada kendaraan"
        description="Tidak ada kendaraan yang sedang beroperasi untuk rute dan trip yang dipilih. Coba ubah atau hapus filter."
        action={resetButton}
      />
    ) : (
      <StatusMessage
        tone="empty"
        title="Belum ada kendaraan beroperasi"
        description={
          autoRefresh
            ? "Saat ini tidak ada kendaraan yang mengirim posisi. Data akan diperbarui otomatis."
            : "Saat ini tidak ada kendaraan yang mengirim posisi. Tekan Refresh untuk memeriksa lagi."
        }
      />
    );
  } else {
    content = (
      <VehicleGrid
        vehicles={data.vehicles}
        routesById={data.routesById}
        onSelect={openVehicle}
        isStale={isChangingPage}
      />
    );
  }

  const { start, end } = getPageRange(params.page, params.pageSize, total ?? 0);

  return (
    <div className="flex min-h-dvh flex-col">
      <FleetHeader
        lastUpdatedAt={vehiclesQuery.dataUpdatedAt}
        isRefreshing={isFetching && !vehiclesQuery.isPending}
        onRefresh={() => void refresh()}
        autoRefresh={autoRefresh}
        onAutoRefreshChange={handleAutoRefreshChange}
        isOffline={!isOnline}
      />

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-4 pt-8 pb-14 sm:px-10 sm:pt-10">
        <section>
          <h1 className="text-[28px] leading-tight font-bold sm:text-[38px]">Armada kendaraan</h1>
          <p className="mt-2 text-base leading-relaxed text-text-2">
            Pantau posisi dan status kendaraan secara real-time. Klik kartu untuk melihat detail.
          </p>
        </section>

        <FilterBar />

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="flex items-center gap-2 text-[15px] text-text-2" aria-live="polite">
            {data && data.vehicles.length > 0 ? (
              <span>
                Menampilkan{" "}
                <strong className="text-text">
                  {start}–{end}
                </strong>{" "}
                dari <strong className="text-text">{total ?? "…"}</strong> kendaraan
              </span>
            ) : (
              <span>{vehiclesQuery.isPending ? "Memuat data kendaraan…" : " "}</span>
            )}
            {isFetching && !vehiclesQuery.isPending && <Spinner label="Memperbarui data" />}
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] font-medium text-text-2">
            {VEHICLE_STATUSES.map((status) => (
              <li key={status} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={cn("size-2 rounded-full", STATUS_TONE_CLASS[status].dot)}
                />
                {VEHICLE_STATUS_LABEL[status]}
              </li>
            ))}
          </ul>
        </div>

        {!isOnline && data && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-warning bg-warning-soft px-4 py-3 text-sm text-warning-text"
          >
            <span className="flex items-center gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
              <WifiOff aria-hidden />
              Anda sedang offline. Data yang tampil adalah data terakhir dan akan diperbarui
              otomatis saat koneksi kembali.
            </span>
            <Button size="sm" variant="outline" onClick={retryConnection}>
              Coba lagi
            </Button>
          </div>
        )}

        {isOnline && vehiclesQuery.isRefetchError && data && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-warning bg-warning-soft px-4 py-3 text-sm text-warning-text"
          >
            <span className="flex items-center gap-2 [&_svg]:size-4">
              <AlertTriangle aria-hidden />
              Gagal memperbarui data. {getApiErrorMessage(vehiclesQuery.error)} Data yang tampil
              adalah data terakhir.
            </span>
            <Button size="sm" variant="outline" onClick={() => vehiclesQuery.refetch()}>
              Coba lagi
            </Button>
          </div>
        )}

        {content}

        {data && totalPages > 0 && (
          <Pagination
            page={Math.min(params.page, totalPages)}
            totalPages={totalPages}
            totalItems={total}
            pageSize={params.pageSize}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageChange={(page) => {
              setPage(page);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onPageSizeChange={setPageSize}
            itemLabel="data"
          />
        )}
      </main>

      <FleetFooter />

      <VehicleDetailDialog />
    </div>
  );
}
