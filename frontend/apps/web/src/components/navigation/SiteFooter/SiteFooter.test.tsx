import { act, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteFooter } from "./SiteFooter";

type ObserverCallback = IntersectionObserverCallback;

describe("SiteFooter", () => {
  const originalIntersectionObserver = globalThis.IntersectionObserver;
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    globalThis.IntersectionObserver = originalIntersectionObserver;
    window.matchMedia = originalMatchMedia;
    vi.restoreAllMocks();
  });

  it("renders brand section and 3 navigation columns with 6 links each", () => {
    render(<SiteFooter />);

    expect(screen.getByTestId("footer-brand-col")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("footer-col-0")).getAllByRole("link")
    ).toHaveLength(6);
    expect(
      within(screen.getByTestId("footer-col-1")).getAllByRole("link")
    ).toHaveLength(6);
    expect(
      within(screen.getByTestId("footer-col-2")).getAllByRole("link")
    ).toHaveLength(6);
  });

  it("replays fade-up each time footer leaves and re-enters viewport, and disconnects on unmount", () => {
    let capturedCallback: ObserverCallback | null = null;
    const observeMock = vi.fn();
    const disconnectMock = vi.fn();

    class MockIntersectionObserver implements IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];

      constructor(callback: ObserverCallback) {
        capturedCallback = callback;
      }

      observe = observeMock;
      unobserve = vi.fn();
      disconnect = disconnectMock;
      takeRecords = () => [];
    }

    globalThis.IntersectionObserver = MockIntersectionObserver;

    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { unmount } = render(<SiteFooter />);

    const footer = screen.getByTestId("site-footer");
    expect(footer).toHaveAttribute("data-reveal", "hidden");
    expect(observeMock).toHaveBeenCalledWith(footer);

    act(() => {
      capturedCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver
      );
    });
    expect(footer).toHaveAttribute("data-reveal", "visible");
    expect(disconnectMock).not.toHaveBeenCalled();

    act(() => {
      capturedCallback?.(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        {} as IntersectionObserver
      );
    });
    expect(footer).toHaveAttribute("data-reveal", "hidden");

    act(() => {
      capturedCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver
      );
    });
    expect(footer).toHaveAttribute("data-reveal", "visible");

    unmount();
    expect(disconnectMock).toHaveBeenCalledTimes(1);
  });

  it("immediately sets data-reveal='visible' when prefers-reduced-motion is enabled or IntersectionObserver is missing", () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { unmount } = render(<SiteFooter />);
    expect(screen.getByTestId("site-footer")).toHaveAttribute(
      "data-reveal",
      "visible"
    );
    unmount();

    window.matchMedia = originalMatchMedia;
    // @ts-expect-error simulating environment without IntersectionObserver
    delete globalThis.IntersectionObserver;

    render(<SiteFooter />);
    expect(screen.getByTestId("site-footer")).toHaveAttribute(
      "data-reveal",
      "visible"
    );
  });
});

