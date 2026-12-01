import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";
import styles from "./Badge.module.css";

describe("Badge", () => {
  it("renders text with default neutral variant and md size", () => {
    render(<Badge>Đang trực</Badge>);
    const label = screen.getByText("Đang trực");
    const badge = label.closest("span." + styles.badge);

    expect(badge).toHaveClass(styles.badge, styles.variantNeutral, styles.sizeMd);
    expect(badge?.querySelector(`.${styles.dot}`)).not.toBeInTheDocument();
  });

  it("applies custom variant, size, dot, and icon", () => {
    render(
      <Badge
        variant="success"
        size="sm"
        dot
        icon={<span data-testid="badge-icon">*</span>}
        data-testid="status-badge"
      >
        Hoạt động
      </Badge>
    );

    const badge = screen.getByTestId("status-badge");
    expect(badge).toHaveClass(styles.variantSuccess, styles.sizeSm);

    const dot = badge.querySelector(`.${styles.dot}`);
    expect(dot).toBeInTheDocument();
    expect(dot).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByTestId("badge-icon")).toBeInTheDocument();
  });
});

