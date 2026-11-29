import { VEHICLE_STATUS_LABEL } from "@/constants/vehicle-status";
import { STATUS_TONE_CLASS } from "@/constants/vehicle-status-tone";
import type { VehicleStatus } from "@/types/vehicle.types";
import { cn } from "@/utils/cn";

interface VehicleStatusBadgeProps {
  status: VehicleStatus;
  className?: string;
}

export function VehicleStatusBadge({ status, className }: VehicleStatusBadgeProps) {
  const tone = STATUS_TONE_CLASS[status] ?? STATUS_TONE_CLASS.IN_TRANSIT_TO;
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center gap-1.5 self-start rounded-full px-3 text-[13px] font-semibold",
        tone.badge,
        className,
      )}
    >
      <span aria-hidden className={cn("size-[7px] rounded-full", tone.dot)} />
      {VEHICLE_STATUS_LABEL[status] ?? status}
    </span>
  );
}
