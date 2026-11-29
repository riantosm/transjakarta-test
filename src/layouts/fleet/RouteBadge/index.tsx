import type { Route } from "@/types/route.types";
import { cn } from "@/utils/cn";
import { getRouteBadgeLabel } from "@/utils/mbta-mappers";

interface RouteBadgeProps {
  /** Rute lengkap (warna dari API). Kalau belum ada, tampil netral dengan `fallbackLabel`. */
  route?: Pick<Route, "id" | "shortName" | "longName" | "color" | "textColor"> | null;
  fallbackLabel?: string | null;
  size?: "sm" | "md";
  className?: string;
}

const SIZE_CLASS: Record<NonNullable<RouteBadgeProps["size"]>, string> = {
  sm: "h-6 px-2.5 text-xs",
  md: "h-8 px-3 text-sm",
};

/**
 * Pill rute. Warna latar & teks berasal dari data MBTA, jadi memakai `style` (bukan token).
 * Nama panjang (mis. "Harbor Loop Ferry") dipotong dengan elipsis, tidak melebarkan induknya.
 */
export function RouteBadge({ route, fallbackLabel, size = "sm", className }: RouteBadgeProps) {
  const label = route ? getRouteBadgeLabel(route) : fallbackLabel;
  if (!label) return null;

  return (
    <span
      className={cn(
        "inline-flex max-w-full min-w-0 items-center rounded-full font-bold",
        !route && "bg-surface-2 text-text-2",
        SIZE_CLASS[size],
        className,
      )}
      style={route ? { backgroundColor: route.color, color: route.textColor } : undefined}
      title={route?.longName || label}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}
