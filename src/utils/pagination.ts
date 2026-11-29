export type PageItem = number | "ellipsis-start" | "ellipsis-end";

/**
 * Nomor halaman yang ditampilkan: selalu halaman pertama & terakhir, `siblings` halaman di kiri
 * dan kanan halaman aktif, sisanya diringkas jadi elipsis. Contoh (10 halaman, aktif 5):
 * `[1, "ellipsis-start", 4, 5, 6, "ellipsis-end", 10]`.
 */
export function getPageItems(current: number, totalPages: number, siblings = 1): PageItem[] {
  if (totalPages <= 0) return [];
  // Kalau semua muat (first + last + current + siblings + 2 elipsis), tampilkan semua.
  const maxVisible = siblings * 2 + 5;
  if (totalPages <= maxVisible) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const page = Math.min(Math.max(current, 1), totalPages);
  const start = Math.max(2, page - siblings);
  const end = Math.min(totalPages - 1, page + siblings);
  const showStartEllipsis = start > 3;
  const showEndEllipsis = end < totalPages - 2;

  const items: PageItem[] = [1];
  if (showStartEllipsis) items.push("ellipsis-start");
  else for (let i = 2; i < start; i++) items.push(i);

  for (let i = start; i <= end; i++) items.push(i);

  if (showEndEllipsis) items.push("ellipsis-end");
  else for (let i = end + 1; i < totalPages; i++) items.push(i);

  items.push(totalPages);
  return items;
}

/** Rentang data yang tampil, mis. halaman 2 ukuran 12 dari 34 → `{ start: 13, end: 24 }`. */
export function getPageRange(page: number, pageSize: number, total: number) {
  if (total <= 0) return { start: 0, end: 0 };
  const start = Math.min((page - 1) * pageSize + 1, total);
  const end = Math.min(page * pageSize, total);
  return { start, end };
}
