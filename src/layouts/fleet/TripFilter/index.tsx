import { useCallback, useMemo } from "react";
import { MultiSelectInfinite } from "@/components/organisms/MultiSelectInfinite";
import { useInfiniteRoutes } from "@/hooks/use-routes";
import { useInfiniteTrips } from "@/hooks/use-trips";
import { getQueryErrorMessage, retryWhenOnline } from "@/hooks/use-online-status";
import { useFleetStore, type SelectedTrip } from "@/store/use-fleet-store";
import type { Route } from "@/types/route.types";
import type { Trip } from "@/types/trip.types";
import { RouteBadge } from "@/layouts/fleet/RouteBadge";

const getKey = (trip: Trip) => trip.id;
const getSearchText = (trip: Trip) => `${trip.id} ${trip.headsign} ${trip.name}`;

/** "Arah 1 · Inbound" kalau nama arah rute diketahui. */
function directionText(trip: Trip, route: Route | undefined) {
  const name = route?.directionNames[trip.directionId];
  return name ? `Arah ${trip.directionId} · ${name}` : `Arah ${trip.directionId}`;
}

export function TripFilter({ className }: { className?: string }) {
  const routeIds = useFleetStore((state) => state.selectedRouteIds);
  const selectedTrips = useFleetStore((state) => state.selectedTrips);
  const setTrips = useFleetStore((state) => state.setTrips);
  const tripsQuery = useInfiniteTrips(routeIds);
  const routesQuery = useInfiniteRoutes();

  const trips = useMemo(() => tripsQuery.data ?? [], [tripsQuery.data]);
  const tripsById = useMemo(() => new Map(trips.map((trip) => [trip.id, trip])), [trips]);
  const routesById = useMemo(
    () => new Map((routesQuery.data ?? []).map((route) => [route.id, route])),
    [routesQuery.data],
  );
  const value = useMemo(() => selectedTrips.map((trip) => trip.id), [selectedTrips]);

  const renderOption = useCallback(
    (trip: Trip) => {
      const route = trip.routeId ? routesById.get(trip.routeId) : undefined;
      return (
        <>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-semibold">Menuju {trip.headsign || "-"}</span>
            <span className="truncate text-xs text-text-2 tabular-nums">
              {trip.id} · {directionText(trip, route)}
            </span>
          </span>
          {routeIds.length > 1 && <RouteBadge route={route} fallbackLabel={trip.routeId} />}
        </>
      );
    },
    [routesById, routeIds.length],
  );

  const handleChange = (keys: string[]) => {
    const previous = new Map(selectedTrips.map((trip) => [trip.id, trip]));
    const next: SelectedTrip[] = keys.map((id) => ({
      id,
      routeId: tripsById.get(id)?.routeId ?? previous.get(id)?.routeId ?? null,
    }));
    setTrips(next);
  };

  const summary =
    selectedTrips.length > 0
      ? selectedTrips
          .map((trip) => {
            const loaded = tripsById.get(trip.id);
            return loaded?.headsign ? `${loaded.headsign} · ${trip.id}` : trip.id;
          })
          .join(", ")
      : undefined;

  return (
    <MultiSelectInfinite
      className={className}
      label="Trip"
      placeholder="Semua trip di rute terpilih"
      searchPlaceholder="Cari tujuan atau ID trip…"
      value={value}
      onChange={handleChange}
      items={trips}
      getKey={getKey}
      getSearchText={getSearchText}
      renderOption={renderOption}
      summary={summary}
      isLoading={tripsQuery.isPending && !tripsQuery.isPaused}
      error={getQueryErrorMessage(tripsQuery)}
      onRetry={() => retryWhenOnline(tripsQuery.isPaused, () => void tripsQuery.refetch())}
      hasNextPage={tripsQuery.hasNextPage}
      isFetchingNextPage={tripsQuery.isFetchingNextPage}
      fetchNextPage={() => void tripsQuery.fetchNextPage()}
      loadedInfo={`${trips.length} trip hari ini dimuat`}
      emptyText="Tidak ada trip hari ini untuk rute terpilih."
      loadingMoreText="Memuat trip lainnya…"
      disabled={routeIds.length === 0}
      disabledHint="Pilih rute terlebih dahulu untuk memuat trip"
    />
  );
}
