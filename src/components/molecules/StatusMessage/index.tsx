import type { ReactNode } from "react";
import { m } from "motion/react";
import { SearchX, WifiOff } from "lucide-react";
import { fadeIn } from "@/utils/motion";
import { cn } from "@/utils/cn";

export type StatusMessageTone = "empty" | "error";

interface StatusMessageProps {
  tone: StatusMessageTone;
  title: string;
  description?: string;
  icon?: ReactNode;
  /** Tombol aksi (Coba lagi, Reset filter, …). */
  action?: ReactNode;
  className?: string;
}

const TONE_CLASS: Record<StatusMessageTone, string> = {
  empty: "bg-primary-soft text-primary-text",
  error: "bg-danger-soft text-danger-text",
};

const DEFAULT_ICON: Record<StatusMessageTone, ReactNode> = {
  empty: <SearchX aria-hidden />,
  error: <WifiOff aria-hidden />,
};

/** Empty state & error state: ikon, judul, penjelasan, dan satu aksi. */
export function StatusMessage({
  tone,
  title,
  description,
  icon,
  action,
  className,
}: StatusMessageProps) {
  return (
    <m.div
      variants={fadeIn}
      initial="hidden"
      animate="visible"
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-card border border-border bg-surface px-6 py-12 text-center shadow-card",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-[72px] items-center justify-center rounded-full [&_svg]:size-8",
          TONE_CLASS[tone],
        )}
      >
        {icon ?? DEFAULT_ICON[tone]}
      </span>
      <div className="flex max-w-sm flex-col gap-2">
        <h2 className="text-2xl font-bold">{title}</h2>
        {description && <p className="text-[15px] leading-relaxed text-text-2">{description}</p>}
      </div>
      {action}
    </m.div>
  );
}
