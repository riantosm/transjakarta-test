import { RefreshCw } from "lucide-react";
import { ThemeToggle } from "@/components/atoms/ThemeToggle";
import { APP_LOGO_SRC, APP_NAME, APP_TAGLINE } from "@/constants/app";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/utils/cn";
import { formatRelativeTime } from "@/utils/format";

interface FleetHeaderProps {
  /** Epoch ms data kendaraan terakhir berhasil dimuat; 0 = belum pernah. */
  lastUpdatedAt: number;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function FleetHeader({ lastUpdatedAt, isRefreshing, onRefresh }: FleetHeaderProps) {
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
          <p
            className="hidden items-center gap-2 rounded-full bg-header-fg/12 px-3.5 py-2 text-[13px] font-medium sm:flex"
            aria-live="off"
          >
            <span className="size-2 rounded-full bg-success" aria-hidden />
            Live · {updatedText}
          </p>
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
