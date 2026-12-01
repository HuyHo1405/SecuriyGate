import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  PORTAL_LATEST_NEWS,
  PORTAL_NOTICES,
  PORTAL_TTHC_LIST,
} from "../portal-data";
import { SidebarListWidget } from "./SidebarListWidget";

describe("SidebarListWidget", () => {
  it("renders simpleList and withThumbnail variants", () => {
    const { rerender } = render(
      <SidebarListWidget
        title="Tin mới cập nhật"
        variant="simpleList"
        items={PORTAL_LATEST_NEWS}
        moreHref="/#giam-sat-cong"
      />
    );

    expect(screen.getByRole("heading", { name: "Tin mới cập nhật" })).toBeInTheDocument();
    expect(screen.getByText(PORTAL_LATEST_NEWS[0].title)).toBeInTheDocument();

    rerender(
      <SidebarListWidget
        title="Danh mục niêm yết TTHC"
        variant="withThumbnail"
        items={PORTAL_TTHC_LIST}
      />
    );

    expect(screen.getByRole("heading", { name: "Danh mục niêm yết TTHC" })).toBeInTheDocument();
    expect(screen.getByText(PORTAL_TTHC_LIST[0].title)).toBeInTheDocument();
  });

  it("paginates textOnly rows when clicking page buttons", async () => {
    const user = userEvent.setup();
    render(
      <SidebarListWidget
        title="Thông báo - Thư mời"
        variant="textOnly"
        items={PORTAL_NOTICES}
        pageSize={3}
      />
    );

    expect(screen.getByText(PORTAL_NOTICES[0].title)).toBeInTheDocument();
    expect(screen.queryByText(PORTAL_NOTICES[3].title)).not.toBeInTheDocument();

    const page2Btn = screen.getByRole("button", { name: "2" });
    await user.click(page2Btn);

    expect(page2Btn).toHaveAttribute("aria-current", "page");
    expect(screen.getByText(PORTAL_NOTICES[3].title)).toBeInTheDocument();
    expect(screen.queryByText(PORTAL_NOTICES[0].title)).not.toBeInTheDocument();
  });
});

