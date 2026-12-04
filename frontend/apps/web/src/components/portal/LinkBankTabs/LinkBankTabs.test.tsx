import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PORTAL_LINK_BANK_TABS } from "../portal-data";
import { LinkBankTabs } from "./LinkBankTabs";

describe("LinkBankTabs", () => {
  it("switches agency link groups via click and ArrowRight keyboard navigation", async () => {
    const user = userEvent.setup();
    render(<LinkBankTabs tabs={PORTAL_LINK_BANK_TABS} />);

    const tab0 = screen.getByRole("tab", { name: PORTAL_LINK_BANK_TABS[0].label });
    const tab1 = screen.getByRole("tab", { name: PORTAL_LINK_BANK_TABS[1].label });
    const tab2 = screen.getByRole("tab", { name: PORTAL_LINK_BANK_TABS[2].label });

    expect(tab0).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(PORTAL_LINK_BANK_TABS[0].agencies[0].name)).toBeInTheDocument();

    await user.click(tab1);
    expect(tab1).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText(PORTAL_LINK_BANK_TABS[1].agencies[0].name)).toBeInTheDocument();

    tab1.focus();
    await user.keyboard("{ArrowRight}");
    expect(tab2).toHaveAttribute("aria-selected", "true");
    expect(tab2).toHaveFocus();
    expect(screen.getByText(PORTAL_LINK_BANK_TABS[2].agencies[0].name)).toBeInTheDocument();
  });
});

