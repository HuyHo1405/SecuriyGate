import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button, getButtonClassName } from "./Button";
import styles from "./Button.module.css";

describe("Button", () => {
  it("renders children with default type='button'", () => {
    render(<Button>Lưu thay đổi</Button>);
    const button = screen.getByRole("button", { name: "Lưu thay đổi" });

    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass(styles.btn, styles.sizeMd, styles.variantPrimary);
    expect(button).not.toBeDisabled();
  });

  it("fires onClick when clicked and enabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Xác nhận</Button>);
    await user.click(screen.getByRole("button", { name: "Xác nhận" }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("blocks onClick when disabled", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button disabled onClick={handleClick}>
        Khóa
      </Button>
    );
    const button = screen.getByRole("button", { name: "Khóa" });

    expect(button).toBeDisabled();
    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("disables interaction, sets aria-busy, shows spinner, and hides icons when loading", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Button
        loading
        onClick={handleClick}
        leftIcon={<span data-testid="left-icon">L</span>}
        rightIcon={<span data-testid="right-icon">R</span>}
      >
        Đang xử lý
      </Button>
    );

    const button = screen.getByRole("button", { name: "Đang xử lý" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector(`.${styles.spinner}`)).toBeInTheDocument();
    expect(screen.queryByTestId("left-icon")).not.toBeInTheDocument();
    expect(screen.queryByTestId("right-icon")).not.toBeInTheDocument();

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders leftIcon and rightIcon when not loading and forwards ref", () => {
    const ref = React.createRef<HTMLButtonElement>();

    render(
      <Button
        ref={ref}
        variant="danger"
        size="sm"
        fullWidth
        leftIcon={<span data-testid="left-icon">L</span>}
        rightIcon={<span data-testid="right-icon">R</span>}
      >
        Xóa
      </Button>
    );

    const button = screen.getByRole("button", { name: "Xóa" });
    expect(ref.current).toBe(button);
    expect(button).toHaveClass(
      styles.variantDanger,
      styles.sizeSm,
      styles.fullWidth
    );
    expect(screen.getByTestId("left-icon")).toBeInTheDocument();
    expect(screen.getByTestId("right-icon")).toBeInTheDocument();
  });
});

describe("getButtonClassName", () => {
  it("builds class names for defaults and custom options", () => {
    expect(getButtonClassName()).toContain(styles.variantPrimary);
    expect(getButtonClassName()).toContain(styles.sizeMd);

    const custom = getButtonClassName({
      variant: "outline",
      size: "sm",
      fullWidth: true,
      className: "custom-cta",
    });
    expect(custom).toContain(styles.btn);
    expect(custom).toContain(styles.variantOutline);
    expect(custom).toContain(styles.sizeSm);
    expect(custom).toContain(styles.fullWidth);
    expect(custom).toContain("custom-cta");
  });
});

