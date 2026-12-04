import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./Card";
import styles from "./Card.module.css";

describe("Card", () => {
  it("renders default div container and omits empty header/footer", () => {
    render(<Card data-testid="basic-card">Nội dung chính</Card>);

    const card = screen.getByTestId("basic-card");
    expect(card.tagName).toBe("DIV");
    expect(card).toHaveClass(
      styles.card,
      styles.variantDefault,
      styles.paddingMd
    );
    expect(screen.getByText("Nội dung chính")).toBeInTheDocument();
    expect(card.querySelector(`.${styles.header}`)).not.toBeInTheDocument();
    expect(card.querySelector(`.${styles.footer}`)).not.toBeInTheDocument();
  });

  it("supports polymorphic element, variants, header slots, and footer", () => {
    render(
      <Card
        as="article"
        variant="subtle"
        accent="top-accent"
        padding="sm"
        title="Chốt cổng A"
        subtitle="Cập nhật 2 phút trước"
        headerAction={<button type="button">Chi tiết</button>}
        footer={<span>Ca sáng</span>}
        data-testid="gate-card"
      >
        Trạng thái ổn định
      </Card>
    );

    const card = screen.getByTestId("gate-card");
    expect(card.tagName).toBe("ARTICLE");
    expect(card).toHaveClass(
      styles.variantSubtle,
      styles.accentTopAccent,
      styles.paddingSm
    );
    expect(screen.getByText("Chốt cổng A")).toBeInTheDocument();
    expect(screen.getByText("Cập nhật 2 phút trước")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Chi tiết" })).toBeInTheDocument();
    expect(screen.getByText("Trạng thái ổn định")).toBeInTheDocument();
    expect(screen.getByText("Ca sáng")).toBeInTheDocument();
  });
});

