import { describe, expect, it } from "vitest";
import { getPageItems, getPageRange } from "@/utils/pagination";

describe("getPageItems", () => {
  it("tampilkan semua nomor kalau halamannya sedikit", () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(1, 0)).toEqual([]);
  });

  it("elipsis di kedua sisi saat di tengah", () => {
    expect(getPageItems(5, 10)).toEqual([1, "ellipsis-start", 4, 5, 6, "ellipsis-end", 10]);
  });

  it("tanpa elipsis kiri saat dekat awal, tanpa elipsis kanan saat dekat akhir", () => {
    expect(getPageItems(2, 10)).toEqual([1, 2, 3, "ellipsis-end", 10]);
    expect(getPageItems(9, 10)).toEqual([1, "ellipsis-start", 8, 9, 10]);
  });

  it("tidak membuat elipsis untuk celah satu halaman", () => {
    expect(getPageItems(4, 10)).toEqual([1, 2, 3, 4, 5, "ellipsis-end", 10]);
  });
});

describe("getPageRange", () => {
  it("menghitung rentang data yang tampil", () => {
    expect(getPageRange(1, 5, 10)).toEqual({ start: 1, end: 5 });
    expect(getPageRange(3, 12, 34)).toEqual({ start: 25, end: 34 });
  });

  it("0–0 kalau tidak ada data", () => {
    expect(getPageRange(1, 12, 0)).toEqual({ start: 0, end: 0 });
  });
});
