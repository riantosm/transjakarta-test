import { useEffect } from "react";
import { useFleetStore } from "@/store/use-fleet-store";
import { toFleetSearchParams } from "@/utils/fleet-url";

/**
 * Tulis state dashboard (filter, halaman, popup) ke URL setiap kali berubah, lewat
 * `history.replaceState` (tanpa menambah riwayat dan tanpa re-render router).
 * Arah sebaliknya (URL → state) terjadi sekali saat store dibuat.
 */
export function useFleetUrlSync() {
  useEffect(() => {
    const write = (state: Parameters<typeof toFleetSearchParams>[0]) => {
      const { pathname, search, hash } = window.location;
      const query = toFleetSearchParams(state);
      const next = `${pathname}${query ? `?${query}` : ""}${hash}`;
      if (next !== `${pathname}${search}${hash}`) {
        window.history.replaceState(window.history.state, "", next);
      }
    };

    write(useFleetStore.getState());
    return useFleetStore.subscribe(write);
  }, []);
}
