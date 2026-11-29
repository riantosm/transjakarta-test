import { useCallback, useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/constants/storage-keys";
import type { Theme, ThemePreference } from "@/types/theme.types";

const DARK_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

function isSystemDark(): boolean {
  return window.matchMedia(DARK_QUERY).matches;
}

function resolveTheme(preference: ThemePreference): Theme {
  if (preference === "system") return isSystemDark() ? "dark" : "light";
  return preference;
}

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const query = window.matchMedia(DARK_QUERY);
  const onSystemChange = () => {
    if (readPreference() === "system") applyTheme(resolveTheme("system"));
    listener();
  };
  query.addEventListener("change", onSystemChange);
  return () => {
    listeners.delete(listener);
    query.removeEventListener("change", onSystemChange);
  };
}

export function useTheme() {
  const preference = useSyncExternalStore(subscribe, readPreference, () => "system" as const);
  const systemDark = useSyncExternalStore(subscribe, isSystemDark, () => false);
  /** Tema yang sedang tampil (skema OS kalau preferensinya "system"). */
  const theme: Theme = preference === "system" ? (systemDark ? "dark" : "light") : preference;

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage diblokir (private mode): tema tetap berubah untuk sesi ini.
    }
    applyTheme(resolveTheme(next));
    listeners.forEach((listener) => listener());
  }, []);

  /** Tombol matahari/bulan: pindah ke kebalikan dari yang tampil, sebagai pilihan eksplisit. */
  const toggleTheme = useCallback(
    () => setPreference(theme === "dark" ? "light" : "dark"),
    [setPreference, theme],
  );

  return { theme, preference, setPreference, toggleTheme };
}
