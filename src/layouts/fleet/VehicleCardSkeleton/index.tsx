import { Skeleton } from "@/components/atoms/Skeleton";

/** Ukurannya sama dengan `VehicleCard`, supaya tidak ada layout shift saat data datang. */
export function VehicleCardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
      <div className="flex flex-col gap-1.5">
        <div className="flex min-h-6 items-center justify-between">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-7 w-20" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-7 w-36 rounded-full" />
        <Skeleton className="h-3 w-20" />
      </div>
      <Skeleton className="h-[58px] rounded-control" />
      <div className="flex justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}
