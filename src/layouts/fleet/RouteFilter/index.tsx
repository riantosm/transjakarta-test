import { useMemo } from "react";
import { MultiSelectInfinite } from "@/components/organisms/MultiSelectInfinite";
import { ROUTE_TYPE_LABEL } from "@/constants/vehicle-status";
import { useInfiniteRoutes } from "@/hooks/use-routes";
import { getQueryErrorMessage, retryWhenOnline } from "@/hooks/use-online-status";
import { useFleetStore } from "@/store/use-fleet-store";
import type { Route } from "@/types/route.types";
import { getRouteBadgeLabel } from "@/utils/mbta-mappers";
import { RouteBadge } from "@/layouts/fleet/RouteBadge";

const getKey = (route: Route) => route.id;
const getSearchText = (route: Route) =>
  `${route.id} ${route.shortName} ${route.longName} ${route.description}`;

function renderOption(route: Route) {
  return (
    <>
      <RouteBadge route={{ ...route, shortName: route.shortName || route.id }} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{route.longName || route.shortName}</span>
        <span className="truncate text-xs text-text-2">
          {[ROUTE_TYPE_LABEL[route.type], route.description].filter(Boolean).join(" · ")}
        </span>
      </span>
    </>
  );
}

export function RouteFilter({ className }: { className?: string }) {
  const routesQuery = useInfiniteRoutes();
  const selected = useFleetStore((state) => state.selectedRouteIds);
  const setRoutes = useFleetStore((state) => state.setRoutes);

  const routes = useMemo(() => routesQuery.data ?? [], [routesQuery.data]);
  const routesById = useMemo(() => new Map(routes.map((route) => [route.id, route])), [routes]);

  const summary =
    selected.length > 0 ? (
      <span className="flex min-w-0 items-center gap-2">
        <span className="flex shrink-0 -space-x-1" aria-hidden>
          {selected.slice(0, 3).map((id) => (
            <span
              key={id}
              className="size-2.5 rounded-[3px] ring-2 ring-surface"
              style={{ backgroundColor: routesById.get(id)?.color ?? "var(--border-strong)" }}
            />
          ))}
        </span>
        <span className="truncate">
          {selected
            .map((id) => {
              const route = routesById.get(id);
              return route ? route.longName || getRouteBadgeLabel(route) : id;
            })
            .join(", ")}
        </span>
      </span>
    ) : undefined;

  return (
    <MultiSelectInfinite
      className={className}
      label="Rute"
      placeholder="Semua rute"
      searchPlaceholder="Cari nama atau nomor rute…"
      value={selected}
      onChange={setRoutes}
      items={routes}
      getKey={getKey}
      getSearchText={getSearchText}
      renderOption={renderOption}
      summary={summary}
      isLoading={routesQuery.isPending && !routesQuery.isPaused}
      error={getQueryErrorMessage(routesQuery)}
      onRetry={() => retryWhenOnline(routesQuery.isPaused, () => void routesQuery.refetch())}
      hasNextPage={routesQuery.hasNextPage}
      isFetchingNextPage={routesQuery.isFetchingNextPage}
      fetchNextPage={() => void routesQuery.fetchNextPage()}
      loadedInfo={`${routes.length} rute dimuat`}
      emptyText="Tidak ada rute."
      loadingMoreText="Memuat rute lainnya…"
    />
  );
}
