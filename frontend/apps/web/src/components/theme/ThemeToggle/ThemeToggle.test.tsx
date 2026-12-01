import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import {
  THEME_STORAGE_KEY,
  ThemeToggle,
} from "./ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    window.localStorage.clear();
  });

  it("toggles document theme, aria-pressed, label, and localStorage in default mode", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const button = screen.getByRole("button", {
      name: /^Sáng — bấm để chuyển sang chế độ tối$/i,
    });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveTextContent("Sáng");

    await user.click(button);

    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveTextContent("Tối");

    await user.click(button);

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveTextContent("Sáng");
  });

  it("reads initial dark theme and supports iconOnly mode", async () => {
    const user = userEvent.setup();
    document.documentElement.dataset.theme = "dark";

    render(<ThemeToggle iconOnly />);

    const button = screen.getByRole("button", {
      name: /Đang bật chế độ tối/i,
    });
    expect(button).toHaveAttribute("aria-pressed", "true");

    await user.click(button);

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(button).toHaveAttribute("aria-pressed", "false");
  });

  it("synchronizes theme state across multiple ThemeToggle instances", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <ThemeToggle iconOnly />
        <ThemeToggle />
      </div>
    );

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "false");

    await user.click(buttons[0]);

    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
    expect(buttons[1]).toHaveTextContent("Tối");
  });
});

