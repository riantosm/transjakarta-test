import { cn } from "@/utils/cn";

interface SpinnerProps {
  className?: string;
  /** Teks untuk pembaca layar. Kosongkan kalau sudah ada teks di sebelahnya. */
  label?: string;
}

export function Spinner({ className, label }: SpinnerProps) {
  return (
    <span
      className={cn("inline-flex size-4 shrink-0", className)}
      role={label ? "status" : undefined}
    >
      <svg className="size-full animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="var(--primary-soft)" strokeWidth="3" />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="var(--primary)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      {label && <span className="sr-only">{label}</span>}
    </span>
  );
}
