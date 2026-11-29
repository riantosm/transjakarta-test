import { cn } from "@/utils/cn";

interface SkeletonProps {
  className?: string;
}

/** Blok placeholder abu-abu berdenyut. Atur ukuran lewat `className`. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <span aria-hidden className={cn("block animate-pulse rounded-[4px] bg-surface-2", className)} />
  );
}
