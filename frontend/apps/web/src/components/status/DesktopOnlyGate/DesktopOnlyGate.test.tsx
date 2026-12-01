import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DesktopOnlyGate } from "./DesktopOnlyGate";

describe("DesktopOnlyGate", () => {
  it("renders children inside desktop content and default fallback action", () => {
    const { container } = render(
      <DesktopOnlyGate>
        <div data-testid="desktop-tool">Tokens Explorer</div>
      </DesktopOnlyGate>
    );

    const desktopContent = container.querySelector(".desktop-only-content");
    const fallback = container.querySelector(".desktop-only-fallback");

    expect(desktopContent).toContainElement(screen.getByTestId("desktop-tool"));
    expect(fallback).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Chỉ hỗ trợ màn hình Desktop" })
    ).toBeInTheDocument();

    const backLink = screen.getByRole("link", { name: "Về trang chủ" });
    expect(backLink).toHaveAttribute("href", "/");
  });

  it("supports custom fallback actionHref and actionLabel", () => {
    render(
      <DesktopOnlyGate actionHref="/dev/components" actionLabel="Mở Workbench">
        <span>Content</span>
      </DesktopOnlyGate>
    );

    const link = screen.getByRole("link", { name: "Mở Workbench" });
    expect(link).toHaveAttribute("href", "/dev/components");
  });
});

