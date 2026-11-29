const LOCALE = "id-ID";

const relativeFormatter = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto", style: "short" });
const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const RELATIVE_STEPS: [limitSeconds: number, unit: Intl.RelativeTimeFormatUnit, seconds: number][] =
  [
    [60, "second", 1],
    [3600, "minute", 60],
    [86_400, "hour", 3600],
    [Infinity, "day", 86_400],
  ];

/** "12 dtk yang lalu", "2 mnt yang lalu". Kosong kalau tanggal tidak valid. */
export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return "";
  // Waktu sedikit di depan (jam perangkat/server tidak sinkron, atau `now` belum ter-update)
  // dianggap "sekarang", bukan "dalam 1 detik".
  const diffSeconds = Math.min(0, Math.round((time - now) / 1000));
  const abs = Math.abs(diffSeconds);
  for (const [limit, unit, size] of RELATIVE_STEPS) {
    if (abs < limit) return relativeFormatter.format(Math.round(diffSeconds / size), unit);
  }
  return "";
}

/** "27 Nov 2026, 07.01.52" dalam zona waktu browser. */
export function formatDateTime(iso: string): string {
  const time = Date.parse(iso);
  return Number.isNaN(time) ? "-" : dateTimeFormatter.format(time);
}

/** Koordinat 5 desimal (±1 m); "-" kalau tidak ada. */
export function formatCoordinate(value: number | null | undefined, digits = 5): string {
  return typeof value === "number" && Number.isFinite(value) ? value.toFixed(digits) : "-";
}

const COMPASS = [
  "Utara",
  "Timur laut",
  "Timur",
  "Tenggara",
  "Selatan",
  "Barat daya",
  "Barat",
  "Barat laut",
];

/** 45 → "Timur laut". */
export function bearingToCompass(bearing: number | null | undefined): string {
  if (typeof bearing !== "number" || !Number.isFinite(bearing)) return "-";
  const index = Math.round((((bearing % 360) + 360) % 360) / 45) % COMPASS.length;
  return COMPASS[index];
}

/** Tanggal lokal `YYYY-MM-DD` untuk `filter[date]` trip. */
export function toIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
