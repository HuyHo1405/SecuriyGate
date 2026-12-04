import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import React from "react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
});

interface MockImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  src: string | { src: string };
  priority?: boolean;
  unoptimized?: boolean;
  fill?: boolean;
  placeholder?: string;
  blurDataURL?: string;
  quality?: number | string;
  loader?: unknown;
}

vi.mock("next/image", () => ({
  default: function MockNextImage({
    src,
    alt = "",
    priority: _priority,
    unoptimized: _unoptimized,
    fill: _fill,
    placeholder: _placeholder,
    blurDataURL: _blurDataURL,
    quality: _quality,
    loader: _loader,
    ...rest
  }: MockImageProps) {
    const resolvedSrc = typeof src === "string" ? src : src.src;
    return React.createElement("img", { src: resolvedSrc, alt, ...rest });
  },
}));

interface MockLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string | URL;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  children?: React.ReactNode;
}

vi.mock("next/link", () => ({
  default: function MockNextLink({
    href,
    prefetch: _prefetch,
    replace: _replace,
    scroll: _scroll,
    shallow: _shallow,
    children,
    ...rest
  }: MockLinkProps) {
    const resolvedHref = typeof href === "string" ? href : String(href);
    return React.createElement("a", { href: resolvedHref, ...rest }, children);
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
}));
