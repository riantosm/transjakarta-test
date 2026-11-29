import type { JsonApiLinks, JsonApiResource } from "@/types/jsonapi.types";

/** Ambil nilai `page[offset]` dari sebuah link pagination MBTA. `null` kalau link tidak ada. */
export function getOffsetFromLink(link: string | undefined | null): number | null {
  if (!link) return null;
  try {
    const value = new URL(link, "https://placeholder.invalid").searchParams.get("page[offset]");
    if (value === null) return null;
    const offset = Number(value);
    return Number.isFinite(offset) ? offset : null;
  } catch {
    return null;
  }
}

/** Offset halaman berikutnya untuk infinite scroll; `null` = sudah halaman terakhir. */
export function getNextOffset(links: JsonApiLinks | undefined): number | null {
  return getOffsetFromLink(links?.next);
}

/**
 * Jumlah halaman dari `links.last`: `offset terakhir / limit + 1`.
 * MBTA tidak mengirim `links` sama sekali kalau hasilnya kosong.
 */
export function getTotalPages(
  links: JsonApiLinks | undefined,
  limit: number,
  itemsOnPage: number,
): number {
  const lastOffset = getOffsetFromLink(links?.last);
  if (lastOffset === null) return itemsOnPage > 0 ? 1 : 0;
  return Math.floor(lastOffset / limit) + 1;
}

/**
 * Total data dari request ringan `page[limit]=1`: di sana offset halaman terakhir
 * sama dengan indeks item terakhir, jadi total = offset + 1.
 */
export function getTotalFromSingleItemPage(
  links: JsonApiLinks | undefined,
  itemsOnPage: number,
): number {
  if (itemsOnPage === 0) return 0;
  const lastOffset = getOffsetFromLink(links?.last);
  return lastOffset === null ? itemsOnPage : lastOffset + 1;
}

/** Index `included` per `type:id` supaya relasi bisa dicari O(1). */
export function indexIncluded<T extends JsonApiResource<string, unknown>>(
  included: T[] | undefined,
): Map<string, T> {
  const map = new Map<string, T>();
  for (const resource of included ?? []) map.set(`${resource.type}:${resource.id}`, resource);
  return map;
}

/** Ambil resource ter-include berdasarkan tipe + id, dengan narrowing tipe. */
export function findIncluded<TType extends string, T extends JsonApiResource<string, unknown>>(
  index: Map<string, T>,
  type: TType,
  id: string | null | undefined,
): Extract<T, { type: TType }> | undefined {
  if (!id) return undefined;
  return index.get(`${type}:${id}`) as Extract<T, { type: TType }> | undefined;
}
