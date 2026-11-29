import { useId } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@/utils/cn";
import { getPageItems, getPageRange } from "@/utils/pagination";

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Total data; `undefined` saat masih dihitung. */
  totalItems: number | undefined;
  pageSize: number;
  pageSizeOptions: readonly number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  /** Satuan data untuk teks ringkasan, mis. "kendaraan". */
  itemLabel?: string;
  disabled?: boolean;
  className?: string;
}

const PAGE_BUTTON =
  "inline-flex h-10 min-w-10 items-center justify-center rounded-control border border-border bg-surface px-2 text-sm font-semibold text-text transition [&_svg]:size-4 " +
  "hover:bg-surface-2 focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none " +
  "disabled:cursor-not-allowed disabled:text-border-strong disabled:hover:bg-surface";

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
  itemLabel = "data",
  disabled = false,
  className,
}: PaginationProps) {
  const selectId = useId();
  const isFirst = page <= 1;
  const isLast = page >= totalPages;
  const { start, end } = getPageRange(page, pageSize, totalItems ?? 0);
  const goTo = (target: number) => {
    if (target !== page && target >= 1 && target <= totalPages) onPageChange(target);
  };

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-card sm:px-5",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 text-sm font-medium">
        <label htmlFor={selectId}>Per halaman</label>
        <select
          id={selectId}
          value={pageSize}
          disabled={disabled}
          onChange={(event) => onPageSizeChange(Number(event.target.value))}
          className="h-10 rounded-control border border-border bg-surface px-2.5 text-sm font-semibold text-text focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none"
        >
          {pageSizeOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <span className="text-text-2">
          · Halaman {totalPages === 0 ? 0 : page} dari {totalPages}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={PAGE_BUTTON}
          onClick={() => goTo(1)}
          disabled={disabled || isFirst}
          aria-label="Halaman pertama"
        >
          <ChevronsLeft aria-hidden />
        </button>
        <button
          type="button"
          className={PAGE_BUTTON}
          onClick={() => goTo(page - 1)}
          disabled={disabled || isFirst}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft aria-hidden />
        </button>

        {/* Nomor halaman disembunyikan di layar kecil; cukup "Halaman x dari y" + panah. */}
        <ul className="hidden items-center gap-1.5 sm:flex">
          {getPageItems(page, totalPages).map((item) =>
            typeof item === "number" ? (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => goTo(item)}
                  disabled={disabled}
                  aria-current={item === page ? "page" : undefined}
                  aria-label={`Halaman ${item}`}
                  className={cn(
                    PAGE_BUTTON,
                    item === page &&
                      "border-primary bg-primary text-primary-fg hover:bg-primary-hover",
                  )}
                >
                  {item}
                </button>
              </li>
            ) : (
              <li key={item} aria-hidden className="px-1 text-sm text-text-3">
                …
              </li>
            ),
          )}
        </ul>

        <button
          type="button"
          className={PAGE_BUTTON}
          onClick={() => goTo(page + 1)}
          disabled={disabled || isLast}
          aria-label="Halaman berikutnya"
        >
          <ChevronRight aria-hidden />
        </button>
        <button
          type="button"
          className={PAGE_BUTTON}
          onClick={() => goTo(totalPages)}
          disabled={disabled || isLast}
          aria-label="Halaman terakhir"
        >
          <ChevronsRight aria-hidden />
        </button>
      </div>

      <p className="text-sm text-text-2" aria-live="polite">
        Menampilkan{" "}
        <strong className="text-text">
          {start}–{end}
        </strong>{" "}
        dari <strong className="text-text">{totalItems ?? "…"}</strong> {itemLabel}
      </p>
    </nav>
  );
}
