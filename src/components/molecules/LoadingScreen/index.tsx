import { APP_NAME } from "@/constants/app";
import { cn } from "@/utils/cn";

interface LoadingScreenProps {
  variant?: "full" | "inline";
  label?: string;
}

const VARIANT_CLASS: Record<NonNullable<LoadingScreenProps["variant"]>, string> = {
  full: "min-h-dvh",
  inline: "py-16",
};

export function LoadingScreen({ variant = "full", label = APP_NAME }: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-4", VARIANT_CLASS[variant])}
    >
      <svg className="size-10 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="10" stroke="var(--primary-soft)" strokeWidth="3" />
        <path
          d="M22 12a10 10 0 0 0-10-10"
          stroke="var(--primary)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <span className="text-sm font-semibold text-text-2">{label}</span>
    </div>
  );
}
