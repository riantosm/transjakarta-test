import { describe, expect, it } from "vitest";
import { cn } from "@/utils/cn";

describe("cn", () => {
  it("menggabungkan class dan mengabaikan nilai falsy", () => {
    expect(cn("a", { b: false, d: true }, undefined, null, "c")).toBe("a d c");
  });

  it("class belakangan menang atas yang bentrok, termasuk token custom", () => {
    expect(cn("px-2 rounded-control", "px-4 rounded-card")).toBe("px-4 rounded-card");
  });
});
