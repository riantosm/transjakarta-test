export const MBTA_API_BASE_URL = (
  import.meta.env.VITE_MBTA_API_BASE_URL || "https://api-v3.mbta.com"
).replace(/\/+$/, "");

/** Dokumentasi API MBTA (Swagger), ditautkan dari footer. */
export const MBTA_DOCS_URL = "https://api-v3.mbta.com/docs/swagger/index.html";

/** Kosong = tanpa key (limit 20 request/menit). Lihat README untuk cara mendapatkan key. */
export const MBTA_API_KEY = import.meta.env.VITE_MBTA_API_KEY ?? "";

export const PAGE_SIZE_OPTIONS = [12, 24, 48, 96] as const;
export const DEFAULT_PAGE_SIZE = PAGE_SIZE_OPTIONS[0];

/** Jumlah item per "halaman" infinite scroll di dropdown rute/trip. */
export const FILTER_PAGE_LIMIT = 30;

export const STALE_TIME = {
  vehicles: 15_000,
  routes: 10 * 60_000,
  trips: 5 * 60_000,
} as const;

/** Interval auto-refresh posisi kendaraan. Berhenti otomatis saat tab tidak aktif. */
export const VEHICLE_REFETCH_INTERVAL = 15_000;
