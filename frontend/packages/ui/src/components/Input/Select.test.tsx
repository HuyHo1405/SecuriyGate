import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./Select";
import styles from "./Input.module.css";

describe("Select", () => {
  it("associates label with select and invokes onChange when selecting an option", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <Select label="Ca trực" defaultValue="sang" onChange={handleChange}>
        <option value="sang">Ca sáng</option>
        <option value="chieu">Ca chiều</option>
        <option value="dem">Ca đêm</option>
      </Select>
    );

    const select = screen.getByLabelText("Ca trực");
    await user.selectOptions(select, "dem");

    expect(select).toHaveValue("dem");
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("renders hint when valid and error alert when invalid", () => {
    const { rerender } = render(
      <Select id="shift-select" label="Khu vực" hint="Chọn chốt phụ trách">
        <option value="a">Chốt A</option>
      </Select>
    );

    const select = screen.getByLabelText("Khu vực");
    expect(screen.getByText("Chọn chốt phụ trách")).toBeInTheDocument();
    expect(select).toHaveAttribute("aria-describedby", "shift-select-hint");

    rerender(
      <Select
        id="shift-select"
        label="Khu vực"
        hint="Chọn chốt phụ trách"
        error="Vui lòng chọn khu vực"
      >
        <option value="a">Chốt A</option>
      </Select>
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Vui lòng chọn khu vực");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select.getAttribute("aria-describedby")).toContain(
      "shift-select-error"
    );
    expect(select).toHaveClass(styles.controlError);
    expect(screen.queryByText("Chọn chốt phụ trách")).not.toBeInTheDocument();
  });

  it("supports disabled state and forwards ref", () => {
    const ref = React.createRef<HTMLSelectElement>();
    render(
      <Select ref={ref} label="Trạng thái" disabled>
        <option value="ok">Bình thường</option>
      </Select>
    );

    const select = screen.getByLabelText("Trạng thái");
    expect(ref.current).toBe(select);
    expect(select).toBeDisabled();
  });
});
