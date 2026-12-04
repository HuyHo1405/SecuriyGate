import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text } from "./Text";
import styles from "./Text.module.css";

describe("Text", () => {
  it("maps semantic variants to default elements and tones", () => {
    const { rerender } = render(<Text variant="heading-h1">Tiêu đề chính</Text>);
    const h1 = screen.getByRole("heading", { level: 1, name: "Tiêu đề chính" });
    expect(h1).toHaveClass("type-heading-h1", styles.tonePrimary);

    rerender(<Text variant="heading-h2">Mục 2</Text>);
    expect(screen.getByRole("heading", { level: 2, name: "Mục 2" })).toBeInTheDocument();

    rerender(<Text variant="heading-h3">Mục 3</Text>);
    expect(screen.getByRole("heading", { level: 3, name: "Mục 3" })).toBeInTheDocument();

    rerender(<Text variant="body-base">Đoạn văn</Text>);
    const paragraph = screen.getByText("Đoạn văn");
    expect(paragraph.tagName).toBe("P");
    expect(paragraph).toHaveClass("type-body-base", styles.toneBody);

    rerender(<Text variant="label-base">Nhãn</Text>);
    const span = screen.getByText("Nhãn");
    expect(span.tagName).toBe("SPAN");
    expect(span).toHaveClass("type-label-base", styles.tonePrimary);
  });

  it("supports custom element, tone, truncate, and wrap='anywhere'", () => {
    render(
      <Text
        variant="body-sm"
        as="div"
        tone="danger"
        truncate
        wrap="anywhere"
      >
        Cảnh báo mã rất dài
      </Text>
    );

    const el = screen.getByText("Cảnh báo mã rất dài");
    expect(el.tagName).toBe("DIV");
    expect(el).toHaveClass(
      "type-body-sm",
      styles.toneDanger,
      styles.truncate,
      styles.wrapAnywhere
    );
  });
});

