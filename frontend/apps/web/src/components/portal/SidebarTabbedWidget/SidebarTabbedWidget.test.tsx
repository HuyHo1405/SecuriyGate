import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PORTAL_NEW_DOCUMENTS, PORTAL_WORK_SCHEDULE } from "../portal-data";
import { SidebarTabbedWidget } from "./SidebarTabbedWidget";

describe("SidebarTabbedWidget", () => {
  it("paginates schedule items and switches cleanly to Văn bản mới tab", async () => {
    const user = userEvent.setup();
    render(
      <SidebarTabbedWidget
        scheduleItems={PORTAL_WORK_SCHEDULE}
        schedulePageSize={3}
        documentItems={PORTAL_NEW_DOCUMENTS}
      />
    );

    const scheduleTab = screen.getByRole("tab", { name: "Lịch công tác" });
    const docsTab = screen.getByRole("tab", { name: "Văn bản mới" });

    expect(scheduleTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(PORTAL_WORK_SCHEDULE[0].title)).toBeInTheDocument();
    expect(screen.queryByText(PORTAL_WORK_SCHEDULE[3].title)).not.toBeInTheDocument();

    const page2Btn = screen.getByRole("button", { name: "2" });
    await user.click(page2Btn);
    expect(page2Btn).toHaveAttribute("aria-current", "page");
    expect(screen.getByText(PORTAL_WORK_SCHEDULE[3].title)).toBeInTheDocument();

    scheduleTab.focus();
    await user.keyboard("{ArrowRight}");
    expect(docsTab).toHaveAttribute("aria-selected", "true");
    expect(docsTab).toHaveFocus();
    expect(screen.getByText(PORTAL_NEW_DOCUMENTS[0].title)).toBeInTheDocument();
  });
});

