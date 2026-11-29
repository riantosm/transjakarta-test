import { useSyncExternalStore } from "react";
import { onlineManager } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getApiErrorMessage,
  NETWORK_ERROR_MESSAGE,
  STILL_OFFLINE_MESSAGE,
} from "@/services/api-client";

function subscribe(listener: () => void) {
  return onlineManager.subscribe(listener);
}

/**
 * Status koneksi menurut TanStack Query. Saat offline, query **dijeda** (bukan gagal),
 * jadi tidak ada error yang muncul; UI perlu membaca status ini sendiri.
 */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => onlineManager.isOnline(),
    () => true,
  );
}

interface QueryErrorState {
  isError: boolean;
  error: unknown;
  /** `fetchStatus === "paused"`: request menunggu koneksi kembali. */
  isPaused: boolean;
}

/** Pesan error untuk UI; query yang dijeda karena offline juga dianggap error jaringan. */
export function getQueryErrorMessage(query: QueryErrorState): string | null {
  if (query.isError) return getApiErrorMessage(query.error);
  if (query.isPaused) return NETWORK_ERROR_MESSAGE;
  return null;
}

/**
 * Untuk tombol "Coba lagi" saat offline. Kalau browser ternyata sudah online (event `online`
 * terlewat), beri tahu TanStack Query supaya query yang dijeda jalan lagi.
 * Return `false` kalau browser memang masih offline.
 */
export function tryReconnect(): boolean {
  if (typeof navigator !== "undefined" && !navigator.onLine) return false;
  onlineManager.setOnline(true);
  return true;
}

/**
 * Handler "Coba lagi": kalau query sedang dijeda karena offline, sambungkan lagi dulu;
 * kalau perangkat masih offline, beri tahu user lewat toast alih-alih diam saja.
 */
export function retryWhenOnline(isPaused: boolean, retry: () => void) {
  if (isPaused && !tryReconnect()) {
    toast.error(STILL_OFFLINE_MESSAGE);
    return;
  }
  retry();
}
