import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PORTAL_BANNER_SLIDES } from "../portal-data";
import { PortalBannerSlider } from "./PortalBannerSlider";

describe("PortalBannerSlider", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders full-bleed images without text copy and switches slides via next/prev and dot controls", async () => {
    const user = userEvent.setup();
    render(
      <PortalBannerSlider
        slides={PORTAL_BANNER_SLIDES}
        autoPlayIntervalMs={0}
      />
    );

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();

    const slide0 = screen.getByTestId("portal-banner-slide-0");
    const slide1 = screen.getByTestId("portal-banner-slide-1");
    const slide2 = screen.getByTestId("portal-banner-slide-2");

    expect(slide0).toHaveAttribute("data-active", "true");
    expect(slide1).toHaveAttribute("data-active", "false");
    expect(slide2).toHaveAttribute("data-active", "false");

    await user.click(screen.getByRole("button", { name: "Slide tiếp theo" }));
    expect(slide1).toHaveAttribute("data-active", "true");
    expect(slide0).toHaveAttribute("data-active", "false");

    const thirdDot = screen.getByRole("button", { name: "Chuyển tới banner 3" });
    await user.click(thirdDot);
    expect(slide2).toHaveAttribute("data-active", "true");
    expect(thirdDot).toHaveAttribute("aria-current", "true");

    await user.click(screen.getByRole("button", { name: "Slide trước" }));
    expect(slide1).toHaveAttribute("data-active", "true");
  });

  it("auto-advances slides on interval, pauses on hover, and resumes on mouse leave", () => {
    vi.useFakeTimers();

    render(
      <PortalBannerSlider
        slides={PORTAL_BANNER_SLIDES}
        autoPlayIntervalMs={5000}
      />
    );

    const slider = screen.getByTestId("portal-banner-slider");
    const slide0 = screen.getByTestId("portal-banner-slide-0");
    const slide1 = screen.getByTestId("portal-banner-slide-1");
    const slide2 = screen.getByTestId("portal-banner-slide-2");

    expect(slide0).toHaveAttribute("data-active", "true");

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(slide1).toHaveAttribute("data-active", "true");

    fireEvent.mouseEnter(slider);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(slide1).toHaveAttribute("data-active", "true");

    fireEvent.mouseLeave(slider);
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(slide2).toHaveAttribute("data-active", "true");
  });
});
