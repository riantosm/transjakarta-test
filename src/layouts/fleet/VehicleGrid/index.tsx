import type { Route } from "@/types/route.types";
import type { Vehicle } from "@/types/vehicle.types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/utils/cn";
import { VehicleCard } from "@/layouts/fleet/VehicleCard";
import { VehicleCardSkeleton } from "@/layouts/fleet/VehicleCardSkeleton";

const GRID_CLASS = "grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4";
const MAX_SKELETONS = 12;

interface VehicleGridProps {
  vehicles: Vehicle[];
  routesById: Record<string, Route>;
  onSelect: (vehicleId: string) => void;
  /** Data halaman sebelumnya masih tampil sambil menunggu halaman baru. */
  isStale?: boolean;
}

export function VehicleGrid({ vehicles, routesById, onSelect, isStale = false }: VehicleGridProps) {
  const now = useNow(10_000);

  return (
    <ul
      aria-label="Daftar kendaraan"
      aria-busy={isStale}
      className={cn(GRID_CLASS, "transition-opacity", isStale && "opacity-60")}
    >
      {vehicles.map((vehicle) => (
        // min-w-0: item grid tidak boleh melebar mengikuti isi (teks panjang) melewati kolomnya.
        <li key={vehicle.id} className="grid min-w-0">
          <VehicleCard
            vehicle={vehicle}
            route={vehicle.routeId ? routesById[vehicle.routeId] : undefined}
            now={now}
            onSelect={onSelect}
          />
        </li>
      ))}
    </ul>
  );
}

export function VehicleGridSkeleton({ count }: { count: number }) {
  return (
    <div role="status" aria-label="Memuat data kendaraan" className={GRID_CLASS}>
      {Array.from({ length: Math.min(count, MAX_SKELETONS) }, (_, index) => (
        <VehicleCardSkeleton key={index} />
      ))}
    </div>
  );
}
