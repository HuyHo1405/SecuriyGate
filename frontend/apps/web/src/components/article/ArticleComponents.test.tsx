import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ArticleContent,
  ArticleShareRail,
  ArticleToc,
  PORTAL_ARTICLES,
} from "./index";

describe("Article reading components", () => {
  it("renders ArticleToc items, updates active state on click, and toggles mobile TOC", async () => {
    const user = userEvent.setup();
    const article = PORTAL_ARTICLES[0];
    const tocItems = article.sections.map((section) => ({
      id: section.id,
      label: section.heading,
    }));

    render(<ArticleToc items={tocItems} />);

    const toggleBtn = screen.getByRole("button", {
      name: /Mục lục bài viết/i,
    });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");

    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");

    const secondLink = screen.getByRole("link", {
      name: tocItems[1].label,
    });
    await user.click(secondLink);
    expect(secondLink).toHaveAttribute("aria-current", "location");
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("renders ArticleContent blocks, opens image lightbox, and closes via button or Escape", async () => {
    const user = userEvent.setup();
    const article = PORTAL_ARTICLES[0];

    render(
      <ArticleContent sections={article.sections} faqs={article.faqs} />
    );

    expect(
      screen.getByRole("heading", { level: 2, name: article.sections[0].heading })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Câu hỏi thường gặp" })
    ).toBeInTheDocument();

    const zoomButtons = screen.getAllByRole("button", {
      name: /Phóng to ảnh:/i,
    });
    await user.click(zoomButtons[0]);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Đóng ảnh phóng to" })
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(zoomButtons[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("copies article link in ArticleShareRail and shows confirmation feedback", async () => {
    const user = userEvent.setup();
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextMock },
      configurable: true,
    });

    render(<ArticleShareRail articleTitle={PORTAL_ARTICLES[0].title} />);

    await user.click(
      screen.getByRole("button", { name: "Sao chép liên kết" })
    );

    expect(writeTextMock).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole("button", { name: "Đã sao chép liên kết" })
    ).toBeInTheDocument();
  });
});

