import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MultiSelectInfinite } from "@/components/organisms/MultiSelectInfinite";

interface Item {
  id: string;
  name: string;
}

const items: Item[] = [
  { id: "Red", name: "Red Line" },
  { id: "Orange", name: "Orange Line" },
  { id: "Blue", name: "Blue Line" },
];

function setup(props: Partial<Parameters<typeof MultiSelectInfinite<Item>>[0]> = {}) {
  const onChange = vi.fn();
  render(
    <MultiSelectInfinite<Item>
      label="Rute"
      placeholder="Semua rute"
      searchPlaceholder="Cari rute…"
      value={[]}
      onChange={onChange}
      items={items}
      getKey={(item) => item.id}
      getSearchText={(item) => item.name}
      renderOption={(item) => <span>{item.name}</span>}
      isLoading={false}
      hasNextPage={false}
      isFetchingNextPage={false}
      fetchNextPage={vi.fn()}
      {...props}
    />,
  );
  return { onChange, user: userEvent.setup() };
}

describe("MultiSelectInfinite", () => {
  it("memilih beberapa item lalu Terapkan → onChange sekali dengan semua pilihan", async () => {
    const { onChange, user } = setup();

    await user.click(screen.getByRole("button", { name: /Rute/ }));
    await user.click(screen.getByRole("option", { name: "Red Line" }));
    await user.click(screen.getByRole("option", { name: "Blue Line" }));
    expect(onChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(["Blue", "Red"]);
  });

  it("pencarian hanya menyaring item yang sudah dimuat", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: /Rute/ }));
    await user.type(screen.getByRole("combobox"), "oran");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Orange Line",
    ]);
  });

  it("tidak memanggil onChange kalau pilihan tidak berubah", async () => {
    const { onChange, user } = setup({ value: ["Red"] });
    await user.click(screen.getByRole("button", { name: /Rute/ }));
    await user.click(screen.getByRole("button", { name: "Terapkan" }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("menampilkan error dengan tombol coba lagi", async () => {
    const onRetry = vi.fn();
    const { user } = setup({ items: [], error: "Server sedang bermasalah.", onRetry });
    await user.click(screen.getByRole("button", { name: /Rute/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("Server sedang bermasalah.");
    await user.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("nonaktif dengan petunjuk saat belum bisa dipakai", () => {
    setup({ disabled: true, disabledHint: "Pilih rute terlebih dahulu" });
    const button = screen.getByRole("button", { name: "Rute" });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription("Pilih rute terlebih dahulu");
  });
});
