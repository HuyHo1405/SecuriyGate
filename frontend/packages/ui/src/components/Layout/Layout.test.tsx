import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container, Stack } from "./Layout";
import styles from "./Layout.module.css";

describe("Layout primitives", () => {
  it("renders Stack with default and custom props", () => {
    render(
      <Stack
        as="section"
        direction="row"
        gap="inline"
        align="center"
        justify="between"
        wrap
        data-testid="stack"
      >
        <span>A</span>
        <span>B</span>
      </Stack>
    );

    const stack = screen.getByTestId("stack");
    expect(stack.tagName).toBe("SECTION");
    expect(stack).toHaveClass(
      styles.stack,
      styles.dirRow,
      styles.gapInline,
      styles.alignCenter,
      styles.justifyBetween,
      styles.wrap
    );
  });

  it("renders Container with default and custom size/element", () => {
    const { rerender } = render(
      <Container data-testid="container">Content</Container>
    );

    let container = screen.getByTestId("container");
    expect(container.tagName).toBe("DIV");
    expect(container).toHaveClass(styles.container, styles.sizeDefault);

    rerender(
      <Container as="main" size="wide" data-testid="container">
        Content
      </Container>
    );
    container = screen.getByTestId("container");
    expect(container.tagName).toBe("MAIN");
    expect(container).toHaveClass(styles.sizeWide);
  });
});

