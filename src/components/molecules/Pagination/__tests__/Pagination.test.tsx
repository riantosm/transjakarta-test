import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination } from "@/components/molecules/Pagination";

function setup(props: Partial<Parameters<typeof Pagination>[0]> = {}) {
  const onPageChange = vi.fn();
  const onPageSizeChange = vi.fn();
  render(
    <Pagination
      page={1}
      totalPages={3}
      totalItems={34}
      pageSize={12}
      pageSizeOptions={[12, 24, 48]}
      onPageChange={onPageChange}
      onPageSizeChange={onPageSizeChange}
      {...props}
    />,
  );
  return { onPageChange, onPageSizeChange, user: userEvent.setup() };
}

describe("Pagination", () => {
  it("menampilkan rentang data, jumlah halaman, dan halaman aktif", () => {
    setup({ page: 3 });
    expect(screen.getByText(/Menampilkan/)).toHaveTextContent("Menampilkan 25–34 dari 34 data");
    expect(screen.getByText(/Halaman 3 dari 3/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Halaman 3" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("tombol sebelumnya nonaktif di halaman pertama, berikutnya memanggil onPageChange", async () => {
    const { onPageChange, user } = setup();
    expect(screen.getByRole("button", { name: "Halaman sebelumnya" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    await user.click(screen.getByRole("button", { name: "Halaman terakhir" }));
    expect(onPageChange.mock.calls).toEqual([[2], [3]]);
  });

  it("mengubah jumlah data per halaman", async () => {
    const { onPageSizeChange, user } = setup();
    await user.selectOptions(screen.getByLabelText("Per halaman"), "24");
    expect(onPageSizeChange).toHaveBeenCalledWith(24);
  });

  it("total yang belum diketahui ditampilkan sebagai elipsis", () => {
    setup({ totalItems: undefined });
    expect(screen.getByText(/Menampilkan/)).toHaveTextContent("dari … data");
  });
});
