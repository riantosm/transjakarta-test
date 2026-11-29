import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Popover,
  PopoverButton,
  PopoverPanel,
} from "@headlessui/react";
import { Check, ChevronDown, Info, Search } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Skeleton } from "@/components/atoms/Skeleton";
import { Spinner } from "@/components/atoms/Spinner";
import { useInfiniteSentinel } from "@/hooks/use-infinite-sentinel";
import { cn } from "@/utils/cn";

export interface MultiSelectInfiniteProps<T> {
  label: string;
  /** Teks tombol saat belum ada yang dipilih. */
  placeholder: string;
  searchPlaceholder: string;
  /** Kunci yang sedang dipakai filter (sudah diterapkan). */
  value: string[];
  /** Dipanggil saat panel ditutup / "Terapkan", hanya kalau pilihan berubah. */
  onChange: (keys: string[]) => void;

  items: T[];
  getKey: (item: T) => string;
  /** Teks yang dicocokkan dengan kata kunci pencarian. */
  getSearchText: (item: T) => string;
  renderOption: (item: T) => ReactNode;
  /** Ringkasan pilihan di tombol, mis. "Red Line, Orange Line". */
  summary?: ReactNode;

  isLoading: boolean;
  error?: string | null;
  onRetry?: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  /** Info jumlah yang sudah dimuat, mis. "40 dari 179 dimuat". */
  loadedInfo?: string;
  emptyText?: string;
  loadingMoreText?: string;

  disabled?: boolean;
  disabledHint?: string;
  className?: string;
}

/**
 * Dropdown multi-select dengan infinite scroll (generik, tanpa fetch sendiri).
 *
 * - Pilihan dikumpulkan sebagai draft di dalam panel dan baru diterapkan saat panel ditutup
 *   atau tombol "Terapkan", supaya daftar kendaraan tidak di-fetch ulang di setiap centang.
 * - Infinite scroll: sentinel di bawah daftar memanggil `fetchNextPage` saat terlihat.
 *   Saat mencari, pemuatan otomatis dimatikan (pencarian hanya di data yang sudah dimuat)
 *   dan diganti tombol "Muat lebih banyak" supaya tidak menghabiskan rate limit API.
 * - Keyboard & ARIA dari Headless UI (`Popover` + `Combobox multiple`).
 */
export function MultiSelectInfinite<T>(props: MultiSelectInfiniteProps<T>) {
  const { label, placeholder, value, summary, disabled, disabledHint, className } = props;
  const buttonId = useId();
  const count = value.length;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label htmlFor={buttonId} className="text-sm font-semibold">
        {label}
      </label>
      {disabled ? (
        <button
          id={buttonId}
          type="button"
          disabled
          aria-describedby={`${buttonId}-hint`}
          className="flex h-12 w-full items-center gap-2 rounded-control border border-dashed border-border-strong bg-surface-2 px-3.5 text-left text-sm font-medium text-text-2 [&_svg]:size-4 [&_svg]:shrink-0"
        >
          <Info aria-hidden />
          <span id={`${buttonId}-hint`} className="truncate">
            {disabledHint ?? placeholder}
          </span>
        </button>
      ) : (
        <Popover className="relative">
          <PopoverButton
            id={buttonId}
            className={cn(
              "flex h-12 w-full items-center gap-2 rounded-control border border-border bg-surface px-3.5 text-left text-[15px] font-medium transition",
              "focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none",
              "data-open:border-primary data-open:ring-3 data-open:ring-primary-ring",
            )}
          >
            <span className={cn("min-w-0 flex-1 truncate", count === 0 && "text-text-2")}>
              {count === 0 ? placeholder : (summary ?? `${count} dipilih`)}
            </span>
            {count > 0 && (
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-bold text-primary-text">
                {count}
                <span className="sr-only"> dipilih</span>
              </span>
            )}
            <ChevronDown
              aria-hidden
              className="size-[18px] shrink-0 text-text-2 transition in-data-open:rotate-180"
            />
          </PopoverButton>
          <PopoverPanel
            anchor={{ to: "bottom start", gap: 8 }}
            className="z-30 flex w-(--button-width) min-w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-card border border-border bg-surface shadow-pop"
          >
            {({ close }) => <MultiSelectPanel {...props} close={() => close()} />}
          </PopoverPanel>
        </Popover>
      )}
    </div>
  );
}

function MultiSelectPanel<T>({
  label,
  searchPlaceholder,
  value,
  onChange,
  items,
  getKey,
  getSearchText,
  renderOption,
  isLoading,
  error,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  loadedInfo,
  emptyText = "Tidak ada data.",
  loadingMoreText = "Memuat data lainnya…",
  close,
}: MultiSelectInfiniteProps<T> & { close: () => void }) {
  const [draft, setDraft] = useState<string[]>(value);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  // Terapkan draft saat panel ditutup dengan cara apa pun (Terapkan, klik di luar, Escape).
  const draftRef = useRef(draft);
  const initialRef = useRef(value);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  useEffect(
    () => () => {
      const next = [...draftRef.current].sort();
      const prev = [...initialRef.current].sort();
      if (next.join("\u0000") !== prev.join("\u0000")) onChangeRef.current(next);
    },
    [],
  );
  const updateDraft = (keys: string[]) => {
    draftRef.current = keys;
    setDraft(keys);
  };

  const filtered = useMemo(
    () =>
      deferredQuery
        ? items.filter((item) => getSearchText(item).toLowerCase().includes(deferredQuery))
        : items,
    [items, deferredQuery, getSearchText],
  );

  const isSearching = deferredQuery.length > 0;
  const autoLoad = hasNextPage && !isFetchingNextPage && !isSearching && !error;
  const sentinelRef = useInfiniteSentinel(fetchNextPage, autoLoad);

  return (
    <Combobox multiple value={draft} onChange={updateDraft}>
      <div className="border-b border-surface-2 p-2.5">
        <div className="flex h-10 items-center gap-2 rounded-control bg-surface-2 px-3 focus-within:ring-2 focus-within:ring-primary-ring">
          <Search aria-hidden className="size-4 shrink-0 text-text-2" />
          <ComboboxInput
            autoFocus
            aria-label={`Cari ${label.toLowerCase()}`}
            placeholder={searchPlaceholder}
            // Headless UI mengosongkan input setiap pilihan berubah; tampilkan lagi kata kuncinya
            // supaya teks pencarian tetap sesuai dengan daftar yang sedang tersaring.
            displayValue={() => query}
            onChange={(event) => setQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-3"
          />
        </div>
      </div>

      <ComboboxOptions
        static
        aria-label={`Pilihan ${label.toLowerCase()}`}
        className="max-h-[min(330px,50vh)] overflow-y-auto overscroll-contain p-1.5 focus:outline-none"
      >
        {isLoading ? (
          <div role="status" aria-label="Memuat" className="flex flex-col gap-1">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex items-center gap-3 px-3 py-3">
                <Skeleton className="size-[18px]" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </div>
        ) : (
          filtered.map((item) => {
            const key = getKey(item);
            return (
              <ComboboxOption
                key={key}
                value={key}
                className="group flex min-h-12 cursor-pointer items-center gap-2.5 rounded-control px-3 py-1.5 text-sm select-none data-focus:bg-surface-2 data-selected:bg-primary-soft/60"
              >
                <span
                  aria-hidden
                  className="flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-border-strong bg-surface text-primary-fg group-data-selected:border-primary group-data-selected:bg-primary [&_svg]:size-3 [&_svg]:opacity-0 group-data-selected:[&_svg]:opacity-100"
                >
                  <Check strokeWidth={3.2} />
                </span>
                {renderOption(item)}
              </ComboboxOption>
            );
          })
        )}

        {!isLoading && !error && filtered.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-text-2">
            {isSearching
              ? `Tidak ditemukan "${query.trim()}" di data yang sudah dimuat.`
              : emptyText}
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="m-1.5 flex flex-col items-center gap-2 rounded-control bg-danger-soft px-3 py-4 text-center text-sm text-danger-text"
          >
            <span>{error}</span>
            {onRetry && (
              <Button size="sm" variant="outline" onClick={onRetry}>
                Coba lagi
              </Button>
            )}
          </div>
        )}

        {isFetchingNextPage && (
          <div className="flex min-h-11 items-center justify-center gap-2 text-[13px] font-medium text-text-2">
            <Spinner />
            {loadingMoreText}
          </div>
        )}

        {isSearching && hasNextPage && !isFetchingNextPage && !error && (
          <div className="flex justify-center py-2">
            <Button size="sm" variant="ghost" onClick={fetchNextPage}>
              Muat lebih banyak
            </Button>
          </div>
        )}

        {/* Sentinel infinite scroll */}
        {autoLoad && !isLoading && <div ref={sentinelRef} aria-hidden className="h-px" />}
      </ComboboxOptions>

      <div className="flex items-center justify-between gap-3 border-t border-surface-2 px-3 py-2.5 text-[13px]">
        <span className="min-w-0 truncate text-text-2">
          {draft.length} dipilih{loadedInfo ? ` · ${loadedInfo}` : ""}
        </span>
        <div className="flex shrink-0 gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => updateDraft([])}
            disabled={draft.length === 0}
          >
            Hapus
          </Button>
          <Button size="sm" onClick={close}>
            Terapkan
          </Button>
        </div>
      </div>
    </Combobox>
  );
}
