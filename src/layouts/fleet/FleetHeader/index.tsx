import { RefreshCw } from "lucide-react";
import { ThemeToggle } from "@/components/atoms/ThemeToggle";
import { VEHICLE_REFETCH_INTERVAL } from "@/constants/api";
import { APP_LOGO_SRC, APP_NAME, APP_TAGLINE } from "@/constants/app";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/utils/cn";
import { formatRelativeTime } from "@/utils/format";

interface FleetHeaderProps {
  /** Epoch ms data kendaraan terakhir berhasil dimuat; 0 = belum pernah. */
  lastUpdatedAt: number;
  isRefreshing: boolean;
  onRefresh: () => void;
  autoRefresh: boolean;
  onAutoRefreshChange: (enabled: boolean) => void;
  /** Perangkat offline: pembaruan dijeda sampai koneksi kembali. */
  isOffline?: boolean;
}

const REFRESH_SECONDS = VEHICLE_REFETCH_INTERVAL / 1000;

export function FleetHeader({
  lastUpdatedAt,
  isRefreshing,
  onRefresh,
  autoRefresh,
  onAutoRefreshChange,
  isOffline = false,
}: FleetHeaderProps) {
  const now = useNow(5_000);
  const updatedText = lastUpdatedAt
    ? `diperbarui ${formatRelativeTime(new Date(lastUpdatedAt).toISOString(), now)}`
    : "memuat…";

  return (
    <header className="bg-header text-header-fg">
      <div className="mx-auto flex min-h-16 max-w-[1200px] flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:px-10">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <img
            src={APP_LOGO_SRC}
            alt="Logo Transjakarta"
            className="h-10 w-auto shrink-0"
            width={49}
            height={40}
          />
          <span className="hidden h-8 w-px bg-header-fg/30 sm:block" aria-hidden />
          <div className="min-w-0">
            <p className="truncate text-lg leading-tight font-extrabold">{APP_NAME}</p>
            <p className="truncate text-[13px] text-header-fg-2">{APP_TAGLINE}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={autoRefresh}
            aria-label={`Live: perbarui otomatis tiap ${REFRESH_SECONDS} detik`}
            title={
              autoRefresh
                ? `Diperbarui otomatis tiap ${REFRESH_SECONDS} detik. Klik untuk menjeda.`
                : "Pembaruan otomatis dijeda. Klik untuk mengaktifkan."
            }
            onClick={() => onAutoRefreshChange(!autoRefresh)}
            className="inline-flex h-10 items-center gap-2.5 rounded-full bg-header-fg/12 pr-3.5 pl-2.5 text-[13px] font-medium transition hover:bg-header-fg/20 focus-visible:ring-3 focus-visible:ring-header-fg/50 focus-visible:outline-none"
          >
            <span
              aria-hidden
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                autoRefresh ? "bg-success" : "bg-header-fg/30",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 left-0.5 size-4 rounded-full bg-header-fg shadow-sm transition-transform",
                  autoRefresh && "translate-x-4",
                )}
              />
            </span>
            <span className={cn((!autoRefresh || isOffline) && "text-header-fg-2")}>
              {isOffline ? "Offline" : "Live"}
              <span className="hidden sm:inline"> · {updatedText}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex h-10 items-center gap-2 rounded-control bg-surface px-4 text-sm font-semibold text-primary-text transition hover:bg-primary-soft focus-visible:ring-3 focus-visible:ring-header-fg/50 focus-visible:outline-none disabled:cursor-progress [&_svg]:size-4"
          >
            <RefreshCw aria-hidden className={cn(isRefreshing && "animate-spin")} />
            <span className="hidden sm:inline">{isRefreshing ? "Memuat…" : "Refresh"}</span>
            <span className="sr-only sm:hidden">Muat ulang data</span>
          </button>
          <ThemeToggle className="text-header-fg hover:bg-header-fg/15" />
        </div>
      </div>
    </header>
  );
}
