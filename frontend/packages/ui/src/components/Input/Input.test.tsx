import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Input } from "./Input";
import styles from "./Input.module.css";

describe("Input", () => {
  it("associates label with input and allows typing", async () => {
    const user = userEvent.setup();
    render(<Input label="Biển số xe" placeholder="29A-12345" />);

    const input = screen.getByLabelText("Biển số xe");
    await user.type(input, "30H-99999");

    expect(input).toHaveValue("30H-99999");
    expect(input).not.toHaveAttribute("aria-invalid");
  });

  it("renders hint and links aria-describedby", () => {
    render(
      <Input
        id="gate-code"
        label="Mã chốt"
        hint="Nhập tối đa 12 ký tự"
      />
    );

    const input = screen.getByLabelText("Mã chốt");
    expect(screen.getByText("Nhập tối đa 12 ký tự")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-describedby", "gate-code-hint");
  });

  it("renders error with role='alert', sets aria-invalid, and hides hint", () => {
    render(
      <Input
        id="plate-input"
        label="Biển số"
        hint="Gợi ý nhập"
        error="Biển số không hợp lệ"
      />
    );

    const input = screen.getByLabelText("Biển số");
    const alert = screen.getByRole("alert");

    expect(alert).toHaveTextContent("Biển số không hợp lệ");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toContain("plate-input-error");
    expect(input).toHaveClass(styles.controlError);
    expect(screen.queryByText("Gợi ý nhập")).not.toBeInTheDocument();
  });

  it("supports disabled state and ref forwarding", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Input ref={ref} label="Ghi chú" disabled />);

    const input = screen.getByLabelText("Ghi chú");
    expect(ref.current).toBe(input);
    expect(input).toBeDisabled();
  });
});
