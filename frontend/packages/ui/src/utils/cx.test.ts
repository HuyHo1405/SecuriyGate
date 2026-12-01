import { describe, expect, it } from "vitest";
import { cx } from "./cx";

describe("cx", () => {
  it("joins truthy class names with single spaces", () => {
    expect(cx("btn", "btn-primary", "active")).toBe("btn btn-primary active");
  });

  it("ignores falsy values", () => {
    expect(cx("card", false, null, undefined, "", "elevated")).toBe(
      "card elevated"
    );
  });

  it("returns empty string when all inputs are falsy", () => {
    expect(cx(false, null, undefined, "")).toBe("");
  });
});

