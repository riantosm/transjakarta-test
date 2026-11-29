import { memo } from "react";
import { ChevronRight, Clock } from "lucide-react";
import type { Route } from "@/types/route.types";
import type { Vehicle } from "@/types/vehicle.types";
import { formatCoordinate, formatDateTime, formatRelativeTime } from "@/utils/format";
import { RouteBadge } from "@/layouts/fleet/RouteBadge";
import { VehicleStatusBadge } from "@/layouts/fleet/VehicleStatusBadge";

interface VehicleCardProps {
  vehicle: Vehicle;
  route: Route | undefined;
  /** Waktu sekarang dari grid (satu timer untuk semua kartu). */
  now: number;
  onSelect: (vehicleId: string) => void;
}

/** Kartu kendaraan. Di-memo supaya hanya kartu yang datanya berubah yang render ulang. */
export const VehicleCard = memo(function VehicleCard({
  vehicle,
  route,
  now,
  onSelect,
}: VehicleCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(vehicle.id)}
      aria-label={`Lihat detail kendaraan ${vehicle.label}`}
      className="group flex w-full min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-5 text-left shadow-card transition hover:border-primary hover:shadow-pop focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none"
    >
      <div className="flex w-full min-w-0 flex-col gap-1.5">
        {/* Badge rute di baris keterangan, supaya nama kendaraan dapat lebar kartu penuh. */}
        <div className="flex min-h-6 items-center justify-between gap-2">
          <span className="shrink-0 text-xs font-medium text-text-2">Label kendaraan</span>
          <RouteBadge route={route} fallbackLabel={vehicle.routeId} className="max-w-[62%]" />
        </div>
        {/* Label kapal bisa berupa nama panjang ("Edward Rowe Snow"): turun baris per kata, maks. 2. */}
        <span
          className="line-clamp-2 text-2xl leading-tight font-bold break-words tabular-nums"
          title={vehicle.label}
        >
          {vehicle.label}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <VehicleStatusBadge status={vehicle.status} />
        <span className="text-[11px] font-semibold tracking-wide text-text-2">
          {vehicle.status}
        </span>
      </div>

      <dl className="grid w-full grid-cols-2 gap-2 rounded-control bg-surface-2 px-3 py-2.5">
        <div className="flex flex-col gap-0.5">
          <dt className="text-[11px] font-medium text-text-2">Latitude</dt>
          <dd className="text-sm font-semibold tabular-nums">
            {formatCoordinate(vehicle.latitude)}
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-[11px] font-medium text-text-2">Longitude</dt>
          <dd className="text-sm font-semibold tabular-nums">
            {formatCoordinate(vehicle.longitude)}
          </dd>
        </div>
      </dl>

      <div className="flex w-full items-center justify-between gap-2 text-[13px] text-text-2">
        <time
          dateTime={vehicle.updatedAt}
          title={`Update terakhir: ${formatDateTime(vehicle.updatedAt)}`}
          className="inline-flex items-center gap-1.5 [&_svg]:size-3.5"
        >
          <Clock aria-hidden />
          {formatRelativeTime(vehicle.updatedAt, now)}
        </time>
        <span className="inline-flex items-center gap-0.5 font-bold text-primary-text [&_svg]:size-3.5 [&_svg]:transition group-hover:[&_svg]:translate-x-0.5">
          Detail
          <ChevronRight aria-hidden />
        </span>
      </div>
    </button>
  );
});
