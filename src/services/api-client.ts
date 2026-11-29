import { MBTA_API_BASE_URL, MBTA_API_KEY } from "@/constants/api";
import type { JsonApiErrorResponse } from "@/types/jsonapi.types";

export type QueryParams = Record<string, string | number | null | undefined>;

/** Error HTTP dengan pesan yang sudah ramah pengguna. `status` 0 = gagal jaringan. */
export class ApiError extends Error {
  readonly status: number;
  /** Detik sampai rate limit reset (hanya untuk 429). */
  readonly retryAfterSeconds?: number;

  constructor(
    message: string,
    status: number,
    options: { retryAfterSeconds?: number; cause?: unknown } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "ApiError";
    this.status = status;
    this.retryAfterSeconds = options.retryAfterSeconds;
  }
}

export const NETWORK_ERROR_MESSAGE =
  "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";

/** Ditampilkan saat tombol "Coba lagi" ditekan tapi perangkat masih offline. */
export const STILL_OFFLINE_MESSAGE =
  "Masih belum ada koneksi internet. Periksa jaringan Anda, lalu coba lagi.";

function messageForStatus(status: number, retryAfterSeconds?: number): string {
  if (status === 429) {
    return retryAfterSeconds
      ? `Terlalu banyak permintaan. Mencoba lagi dalam ${retryAfterSeconds} detik…`
      : "Terlalu banyak permintaan. Silakan tunggu sebentar.";
  }
  if (status === 404) return "Data tidak ditemukan.";
  if (status >= 400 && status < 500) return "Permintaan tidak valid. Coba ubah atau reset filter.";
  return "Server sedang bermasalah. Silakan coba beberapa saat lagi.";
}

/** `x-ratelimit-reset` berisi epoch detik; ubah jadi sisa detik. */
function readRetryAfter(headers: Headers): number | undefined {
  const reset = Number(headers.get("x-ratelimit-reset"));
  if (!Number.isFinite(reset) || reset <= 0) return undefined;
  return Math.max(1, Math.ceil(reset - Date.now() / 1000));
}

export function buildUrl(path: string, params: QueryParams = {}): string {
  const url = new URL(`${MBTA_API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(params)) {
    // String kosong tetap dikirim: `fields[vehicle]=` berarti "tanpa atribut" (payload minimal).
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/**
 * GET ke MBTA v3. Mengirim `x-api-key` kalau tersedia, meneruskan `AbortSignal`
 * dari TanStack Query (request lama dibatalkan saat filter berganti), dan melempar `ApiError`.
 */
export async function apiGet<T>(
  path: string,
  options: { params?: QueryParams; signal?: AbortSignal } = {},
): Promise<T> {
  const headers = new Headers();
  if (MBTA_API_KEY) headers.set("x-api-key", MBTA_API_KEY);

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.params), { headers, signal: options.signal });
  } catch (error) {
    // Pembatalan bukan error untuk user; biarkan TanStack Query yang menanganinya.
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError(NETWORK_ERROR_MESSAGE, 0, { cause: error });
  }

  if (!response.ok) {
    const retryAfterSeconds =
      response.status === 429 ? readRetryAfter(response.headers) : undefined;
    const body = (await response.json().catch(() => null)) as JsonApiErrorResponse | null;
    throw new ApiError(messageForStatus(response.status, retryAfterSeconds), response.status, {
      retryAfterSeconds,
      cause: body?.errors,
    });
  }

  return (await response.json()) as T;
}

/** Pesan untuk ditampilkan ke user dari error apa pun. */
export function getApiErrorMessage(error: unknown, fallback = "Terjadi kesalahan."): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
