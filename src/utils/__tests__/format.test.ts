import { describe, expect, it } from "vitest";
import { bearingToCompass, formatCoordinate, formatRelativeTime, toIsoDate } from "@/utils/format";

describe("formatCoordinate", () => {
  it("5 desimal, '-' kalau kosong", () => {
    expect(formatCoordinate(42.412751234)).toBe("42.41275");
    expect(formatCoordinate(-70.99218)).toBe("-70.99218");
    expect(formatCoordinate(null)).toBe("-");
  });
});

describe("formatRelativeTime", () => {
  const now = Date.parse("2026-11-27T12:00:00Z");

  it("memakai satuan yang sesuai", () => {
    expect(formatRelativeTime("2026-11-27T11:59:48Z", now)).toMatch(/12/);
    expect(formatRelativeTime("2026-11-27T11:58:00Z", now)).toMatch(/2/);
  });

  it("waktu di masa depan dianggap sekarang", () => {
    expect(formatRelativeTime("2026-11-27T12:00:02Z", now)).toBe(
      formatRelativeTime("2026-11-27T12:00:00Z", now),
    );
    expect(formatRelativeTime("2026-11-27T12:00:02Z", now)).not.toMatch(/dlm|dalam/);
  });

  it("kosong kalau tanggal tidak valid", () => {
    expect(formatRelativeTime("bukan tanggal", now)).toBe("");
  });
});

describe("bearingToCompass", () => {
  it("membulatkan ke 8 arah mata angin", () => {
    expect(bearingToCompass(0)).toBe("Utara");
    expect(bearingToCompass(45)).toBe("Timur laut");
    expect(bearingToCompass(350)).toBe("Utara");
    expect(bearingToCompass(-90)).toBe("Barat");
    expect(bearingToCompass(null)).toBe("-");
  });
});

describe("toIsoDate", () => {
  it("format YYYY-MM-DD", () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});
