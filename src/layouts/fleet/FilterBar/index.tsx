import { useMemo } from "react";
import { X } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/atoms/Button";
import { useInfiniteRoutes } from "@/hooks/use-routes";
import { useFleetStore } from "@/store/use-fleet-store";
import { RouteFilter } from "@/layouts/fleet/RouteFilter";
import { TripFilter } from "@/layouts/fleet/TripFilter";

interface FilterChipProps {
  label: string;
  color?: string;
  onRemove: () => void;
}

function FilterChip({ label, color, onRemove }: FilterChipProps) {
  return (
    <li className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface-2 pr-1 pl-3 text-[13px] font-semibold">
      {color && (
        <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: color }} />
      )}
      <span className="max-w-48 truncate">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus filter ${label}`}
        className="inline-flex size-6 items-center justify-center rounded-full text-text-2 transition hover:bg-border hover:text-text focus-visible:ring-2 focus-visible:ring-primary-ring focus-visible:outline-none [&_svg]:size-3"
      >
        <X strokeWidth={2.6} aria-hidden />
      </button>
    </li>
  );
}

/** Kartu filter: dropdown Rute & Trip, tombol reset, dan chip filter aktif. */
export function FilterBar() {
  const { routeIds, trips, removeRoute, removeTrip, resetFilters } = useFleetStore(
    useShallow((state) => ({
      routeIds: state.selectedRouteIds,
      trips: state.selectedTrips,
      removeRoute: state.removeRoute,
      removeTrip: state.removeTrip,
      resetFilters: state.resetFilters,
    })),
  );
  const routesQuery = useInfiniteRoutes();
  const routesById = useMemo(
    () => new Map((routesQuery.data ?? []).map((route) => [route.id, route])),
    [routesQuery.data],
  );
  const hasFilters = routeIds.length > 0 || trips.length > 0;

  return (
    <section
      aria-label="Filter kendaraan"
      className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-end gap-4">
        <RouteFilter className="flex-[1_1_280px]" />
        <TripFilter className="flex-[1_1_280px]" />
        <Button
          variant="ghost"
          size="lg"
          onClick={resetFilters}
          disabled={!hasFilters}
          className="px-4"
        >
          Reset filter
        </Button>
      </div>

      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2 border-t border-surface-2 pt-4">
          <span className="text-[13px] font-medium text-text-2">Filter aktif:</span>
          <ul className="flex flex-wrap gap-2">
            {routeIds.map((id) => {
              const route = routesById.get(id);
              return (
                <FilterChip
                  key={`route-${id}`}
                  label={route?.longName || route?.shortName || id}
                  color={route?.color}
                  onRemove={() => removeRoute(id)}
                />
              );
            })}
            {trips.map((trip) => (
              <FilterChip
                key={`trip-${trip.id}`}
                label={`Trip ${trip.id}`}
                onRemove={() => removeTrip(trip.id)}
              />
            ))}
          </ul>
          {trips.length > 0 && (
            <span className="text-xs text-text-3">
              Saat trip dipilih, kendaraan difilter berdasarkan trip.
            </span>
          )}
        </div>
      )}
    </section>
  );
}
