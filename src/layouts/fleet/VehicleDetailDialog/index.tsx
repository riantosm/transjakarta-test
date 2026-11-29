import { lazy, Suspense, type ReactNode } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { AnimatePresence, m } from "motion/react";
import { Copy, ExternalLink, MapPinOff, X } from "lucide-react";
import { toast } from "sonner";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/atoms/Button";
import { Skeleton } from "@/components/atoms/Skeleton";
import { Spinner } from "@/components/atoms/Spinner";
import { StatusMessage } from "@/components/molecules/StatusMessage";
import { OCCUPANCY_LABEL, ROUTE_TYPE_LABEL } from "@/constants/vehicle-status";
import { useNow } from "@/hooks/use-now";
import { getQueryErrorMessage, retryWhenOnline } from "@/hooks/use-online-status";
import { useVehicle } from "@/hooks/use-vehicles";
import { ApiError, getApiErrorMessage } from "@/services/api-client";
import { useFleetStore } from "@/store/use-fleet-store";
import type { Route } from "@/types/route.types";
import type { AccessibilityFlag, Trip } from "@/types/trip.types";
import type { VehicleDetail } from "@/types/vehicle.types";
import { copyText } from "@/utils/clipboard";
import { cn } from "@/utils/cn";
import {
  bearingToCompass,
  formatCoordinate,
  formatDateTime,
  formatRelativeTime,
} from "@/utils/format";
import { fadeIn, popIn } from "@/utils/motion";
import { RouteBadge } from "@/layouts/fleet/RouteBadge";
import { VehicleStatusBadge } from "@/layouts/fleet/VehicleStatusBadge";

function MapUnavailable() {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 text-sm text-text-2 [&_svg]:size-6">
      <MapPinOff aria-hidden />
      Peta gagal dimuat.
    </div>
  );
}

// Leaflet hanya dimuat saat popup dibuka. Kalau chunk gagal dimuat, tampilkan pesan, bukan crash.
const VehicleMap = lazy(() =>
  import("@/layouts/fleet/VehicleMap").catch(() => ({ default: MapUnavailable })),
);

/** Popup detail kendaraan. Terbuka saat `openVehicle(id)` dipanggil (kartu diklik / URL `?vehicle=`). */
export function VehicleDetailDialog() {
  const { vehicleId, isOpen, close } = useFleetStore(
    useShallow((state) => ({
      vehicleId: state.openVehicleId,
      isOpen: state.isDetailOpen,
      close: state.closeVehicle,
    })),
  );

  return (
    <AnimatePresence>
      {isOpen && vehicleId && (
        <Dialog static open onClose={close} className="relative z-50">
          <m.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            aria-hidden
            className="fixed inset-0 bg-scrim"
          />
          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-start justify-center p-3 sm:p-10">
              <DialogPanel
                as={m.div}
                variants={popIn}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="w-full max-w-[920px] overflow-hidden rounded-dialog bg-surface shadow-pop"
              >
                <VehicleDetailContent vehicleId={vehicleId} onClose={close} />
              </DialogPanel>
            </div>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
}

function CloseButton({ onClose, className }: { onClose: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Tutup detail"
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-control transition focus-visible:ring-3 focus-visible:outline-none [&_svg]:size-[18px]",
        className,
      )}
    >
      <X aria-hidden />
    </button>
  );
}

function VehicleDetailContent({ vehicleId, onClose }: { vehicleId: string; onClose: () => void }) {
  const query = useVehicle(vehicleId);
  const detail = query.data;
  // Offline: query dijeda (bukan gagal). Kalau detail lengkap belum ada, tampilkan sebagai error
  // jaringan supaya ada "Coba lagi"; kalau sudah ada, biarkan data terakhir tampil.
  const isWaitingOffline = query.isPaused && (!detail || query.isPlaceholderData);
  const errorMessage = getQueryErrorMessage({ ...query, isPaused: isWaitingOffline });
  const retry = () => retryWhenOnline(query.isPaused, () => void query.refetch());

  if (!detail) {
    if (query.isPending && !query.isPaused) return <DetailSkeleton onClose={onClose} />;
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    return (
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <div className="flex justify-end">
          <CloseButton onClose={onClose} className="text-text-2 hover:bg-surface-2" />
        </div>
        <DialogTitle className="sr-only">Detail kendaraan</DialogTitle>
        <StatusMessage
          tone="error"
          className="border-none shadow-none"
          title={notFound ? "Kendaraan tidak ditemukan" : "Detail gagal dimuat"}
          description={
            notFound
              ? "Kendaraan ini mungkin sudah tidak beroperasi. Tutup popup dan pilih kendaraan lain."
              : (errorMessage ?? getApiErrorMessage(query.error))
          }
          action={
            notFound ? (
              <Button variant="dark" onClick={onClose}>
                Tutup
              </Button>
            ) : (
              <Button onClick={retry} isLoading={query.isFetching}>
                Coba lagi
              </Button>
            )
          }
        />
      </div>
    );
  }

  return (
    <DetailBody
      detail={detail}
      // Data dasar dari cache daftar; rute/trip/halte masih dimuat.
      isPartial={query.isPlaceholderData}
      error={errorMessage}
      onRetry={retry}
      onClose={onClose}
    />
  );
}

interface DetailBodyProps {
  detail: VehicleDetail;
  isPartial: boolean;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
}

function DetailBody({ detail, isPartial, error, onRetry, onClose }: DetailBodyProps) {
  const { vehicle, route, trip, stop } = detail;
  const now = useNow(5_000);
  const hasPosition = vehicle.latitude !== null && vehicle.longitude !== null;
  const coordinates = `${formatCoordinate(vehicle.latitude)}, ${formatCoordinate(vehicle.longitude)}`;

  const copyCoordinates = async () => {
    if (await copyText(coordinates)) toast.success("Koordinat disalin");
    else toast.error("Gagal menyalin koordinat. Salin manual dari teks di sebelah kiri.");
  };

  const loading = isPartial && !error;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 bg-header px-4 py-4 text-header-fg sm:gap-4 sm:px-6 sm:py-5">
        <RouteBadge route={route} fallbackLabel={vehicle.routeId} size="md" />
        <div className="min-w-0 flex-1">
          <DialogTitle className="truncate text-2xl leading-snug font-bold">
            Kendaraan {vehicle.label}
          </DialogTitle>
          <p className="truncate text-[13px] text-header-fg-2 tabular-nums">
            ID {vehicle.id}
            {route ? ` · ${ROUTE_TYPE_LABEL[route.type]}` : ""}
          </p>
        </div>
        <VehicleStatusBadge status={vehicle.status} className="self-center" />
        <CloseButton
          onClose={onClose}
          className="bg-header-fg/14 text-header-fg hover:bg-header-fg/24 focus-visible:ring-header-fg/50"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-control bg-danger-soft px-4 py-3 text-sm text-danger-text sm:mx-6"
        >
          <span>Data rute, trip, dan halte gagal dimuat. {error}</span>
          <Button size="sm" variant="outline" onClick={onRetry}>
            Coba lagi
          </Button>
        </div>
      )}

      <div className="grid gap-5 p-4 sm:p-6 md:grid-cols-2">
        <div className="flex flex-col gap-2.5">
          <div className="relative isolate h-[300px] overflow-hidden rounded-card border border-border bg-surface-2 sm:h-[340px]">
            {hasPosition ? (
              <Suspense
                fallback={
                  <div className="flex size-full items-center justify-center gap-2 text-sm text-text-2">
                    <Spinner />
                    Memuat peta…
                  </div>
                }
              >
                <VehicleMap
                  latitude={vehicle.latitude as number}
                  longitude={vehicle.longitude as number}
                  bearing={vehicle.bearing ?? null}
                  label={vehicle.label}
                />
              </Suspense>
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-2 text-sm text-text-2 [&_svg]:size-6">
                <MapPinOff aria-hidden />
                Posisi kendaraan tidak tersedia.
              </div>
            )}
          </div>
          {hasPosition && (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13px]">
              <span className="font-semibold tabular-nums">{coordinates}</span>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={copyCoordinates}
                  className="inline-flex items-center gap-1 py-1.5 font-bold text-primary-text hover:underline [&_svg]:size-3.5"
                >
                  <Copy aria-hidden />
                  Salin koordinat
                </button>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${vehicle.latitude}&mlon=${vehicle.longitude}#map=17/${vehicle.latitude}/${vehicle.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 py-1.5 font-bold text-primary-text hover:underline [&_svg]:size-3.5"
                >
                  Buka di peta
                  <ExternalLink aria-hidden />
                  <span className="sr-only">(tab baru)</span>
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          <dl className="grid grid-cols-2 gap-2.5">
            <InfoCell label="Label kendaraan" value={vehicle.label} />
            <InfoCell label="Status saat ini" value={vehicle.status} />
            <InfoCell label="Latitude" value={formatCoordinate(vehicle.latitude)} />
            <InfoCell label="Longitude" value={formatCoordinate(vehicle.longitude)} />
            <InfoCell
              label="Halte saat ini"
              loading={loading}
              value={
                stop
                  ? [stop.name, stop.platformName].filter(Boolean).join(" · ")
                  : (vehicle.stopId ?? "-")
              }
              hint={
                typeof vehicle.currentStopSequence === "number"
                  ? `Urutan ke-${vehicle.currentStopSequence}`
                  : undefined
              }
            />
            <InfoCell
              label="Arah hadap"
              loading={loading}
              value={
                typeof vehicle.bearing === "number"
                  ? `${vehicle.bearing}° · ${bearingToCompass(vehicle.bearing)}`
                  : "-"
              }
            />
            <InfoCell
              label="Kecepatan"
              loading={loading}
              value={
                typeof vehicle.speed === "number"
                  ? `${Math.round(vehicle.speed * 3.6)} km/jam`
                  : "Tidak tersedia"
              }
            />
            <InfoCell
              label="Okupansi"
              loading={loading}
              value={vehicle.occupancyStatus ? OCCUPANCY_LABEL[vehicle.occupancyStatus] : "-"}
            />
          </dl>
          <div className="flex items-center justify-between gap-3 rounded-control bg-surface-2 px-3.5 py-3">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-text-2">Update terakhir</span>
              <time dateTime={vehicle.updatedAt} className="text-sm font-semibold">
                {formatDateTime(vehicle.updatedAt)}
              </time>
            </div>
            <span className="text-[13px] font-medium text-text-2">
              {formatRelativeTime(vehicle.updatedAt, now)}
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 px-4 pb-4 sm:px-6 sm:pb-6 md:grid-cols-2">
        <DetailSection title="Data rute" loading={loading}>
          {route ? <RouteInfo route={route} /> : <EmptyInfo text="Data rute tidak tersedia." />}
        </DetailSection>
        <DetailSection title="Data trip" loading={loading}>
          {trip ? (
            <TripInfo trip={trip} route={route} />
          ) : (
            <EmptyInfo text="Kendaraan ini sedang tidak menjalankan trip." />
          )}
        </DetailSection>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-2 bg-bg px-4 py-3.5 text-[13px] text-text-2 sm:px-6">
        <span>Sumber: MBTA v3 API · diperbarui otomatis tiap 15 detik</span>
        <Button variant="dark" size="sm" onClick={onClose}>
          Tutup
        </Button>
      </div>
    </>
  );
}

function InfoCell({
  label,
  value,
  hint,
  loading = false,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  loading?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-control bg-surface-2 px-3.5 py-3">
      <dt className="text-xs font-medium text-text-2">{label}</dt>
      <dd className="text-sm font-semibold break-words tabular-nums">
        {loading ? <Skeleton className="mt-0.5 h-4 w-3/4 bg-border" /> : value}
        {!loading && hint && <span className="block text-xs font-medium text-text-2">{hint}</span>}
      </dd>
    </div>
  );
}

function DetailSection({
  title,
  loading,
  children,
}: {
  title: string;
  loading: boolean;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-card border border-border p-4 sm:p-5">
      <h3 className="text-xs font-bold tracking-wider text-text-2 uppercase">{title}</h3>
      {loading ? (
        <div className="flex flex-col gap-3" aria-busy>
          <Skeleton className="h-5 w-2/3" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
            <Skeleton className="h-8" />
          </div>
        </div>
      ) : (
        children
      )}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-xs font-medium text-text-2">{label}</dt>
      <dd className="text-[13px] font-medium break-words">{children}</dd>
    </div>
  );
}

function EmptyInfo({ text }: { text: string }) {
  return <p className="text-sm text-text-2">{text}</p>;
}

function directionLabel(route: Route, directionId: 0 | 1) {
  const name = route.directionNames[directionId];
  const destination = route.directionDestinations[directionId];
  return [name, destination].filter(Boolean).join(" → ") || "-";
}

function RouteInfo({ route }: { route: Route }) {
  return (
    <>
      <div className="flex min-w-0 items-center gap-2.5">
        <RouteBadge route={{ ...route, shortName: route.shortName || route.id }} />
        <span className="min-w-0 truncate text-base font-bold">
          {route.longName || route.shortName}
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-2.5">
        <Field label="Jenis">{ROUTE_TYPE_LABEL[route.type]}</Field>
        <Field label="ID rute">{route.id}</Field>
        <Field label="Arah 0">{directionLabel(route, 0)}</Field>
        <Field label="Arah 1">{directionLabel(route, 1)}</Field>
        {route.description && <Field label="Keterangan">{route.description}</Field>}
      </dl>
    </>
  );
}

const ACCESSIBILITY_LABEL: Record<AccessibilityFlag, string> = {
  0: "Tidak ada info",
  1: "Tersedia",
  2: "Tidak tersedia",
};

function TripInfo({ trip, route }: { trip: Trip; route: Route | null }) {
  const directionName = route?.directionNames[trip.directionId];
  return (
    <>
      <p className="text-base font-bold">Menuju {trip.headsign || "-"}</p>
      <dl className="grid grid-cols-2 gap-2.5">
        <Field label="ID trip">
          <span className="tabular-nums">{trip.id}</span>
        </Field>
        <Field label="Arah">
          {trip.directionId}
          {directionName ? ` · ${directionName}` : ""}
        </Field>
        <Field label="Akses kursi roda">{ACCESSIBILITY_LABEL[trip.wheelchairAccessible]}</Field>
        <Field label="Layanan">{trip.isRevenue ? "Berpenumpang" : "Tanpa penumpang"}</Field>
        {trip.name && <Field label="Nama trip">{trip.name}</Field>}
      </dl>
    </>
  );
}

function DetailSkeleton({ onClose }: { onClose: () => void }) {
  return (
    <div aria-busy className="flex flex-col">
      <div className="flex items-center gap-4 bg-header px-6 py-5">
        <Skeleton className="h-8 w-14 rounded-full bg-header-fg/20" />
        <div className="flex flex-1 flex-col gap-2">
          <DialogTitle className="sr-only">Memuat detail kendaraan</DialogTitle>
          <Skeleton className="h-6 w-48 bg-header-fg/20" />
          <Skeleton className="h-3 w-24 bg-header-fg/20" />
        </div>
        <CloseButton
          onClose={onClose}
          className="bg-header-fg/14 text-header-fg hover:bg-header-fg/24"
        />
      </div>
      <div className="grid gap-5 p-6 md:grid-cols-2">
        <Skeleton className="h-[340px] rounded-card" />
        <div className="grid grid-cols-2 gap-2.5">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-16 rounded-control" />
          ))}
        </div>
      </div>
      <div
        role="status"
        className="flex items-center justify-center gap-2 pb-6 text-sm text-text-2"
      >
        <Spinner />
        Memuat detail kendaraan…
      </div>
    </div>
  );
}
