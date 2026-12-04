import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteHeader } from "./SiteHeader";

describe("SiteHeader", () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    window.localStorage.clear();
    vi.mocked(usePathname).mockReturnValue("/");
  });

  it("opens, switches, navigates with ArrowRight, and closes desktop mega-menu on Escape", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const firstTrigger = screen.getByTestId("header-nav-trigger-giam-sat-cong");
    const secondTrigger = screen.getByTestId(
      "header-nav-trigger-tuan-tra-ca-truc"
    );
    const incidentTrigger = screen.getByTestId(
      "header-nav-trigger-phan-anh-su-co"
    );
    const megaPanel = screen.getByTestId("mega-menu-panel");

    expect(firstTrigger).toHaveAttribute("aria-expanded", "false");
    expect(megaPanel).toHaveAttribute("aria-hidden", "true");

    await user.click(firstTrigger);

    expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
    expect(megaPanel).toHaveAttribute("aria-hidden", "false");
    expect(
      within(megaPanel).getByText("Tra cứu chốt trực thời gian thực")
    ).toBeInTheDocument();

    firstTrigger.focus();
    await user.keyboard("{ArrowRight}");

    expect(secondTrigger).toHaveFocus();
    expect(secondTrigger).toHaveAttribute("aria-expanded", "true");
    expect(
      within(megaPanel).getByText("Điều phối lịch trực & bàn giao số")
    ).toBeInTheDocument();

    await user.click(incidentTrigger);
    expect(incidentTrigger).toHaveAttribute("aria-expanded", "true");
    expect(
      within(megaPanel).getByText("Tiếp nhận tin báo & cảnh báo khẩn")
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(incidentTrigger).toHaveAttribute("aria-expanded", "false");
    expect(megaPanel).toHaveAttribute("aria-hidden", "true");
    expect(incidentTrigger).toHaveFocus();
  });

  it("toggles notification popover, closes open mega-menu, and dismisses on Escape", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const firstTrigger = screen.getByTestId("header-nav-trigger-giam-sat-cong");
    const megaPanel = screen.getByTestId("mega-menu-panel");
    const notifTrigger = screen.getByTestId("header-notif-trigger");

    await user.click(firstTrigger);
    expect(megaPanel).toHaveAttribute("aria-hidden", "false");

    await user.click(notifTrigger);

    expect(megaPanel).toHaveAttribute("aria-hidden", "true");
    expect(notifTrigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("header-notif-popover")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(notifTrigger).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByTestId("header-notif-popover")
    ).not.toBeInTheDocument();
    expect(notifTrigger).toHaveFocus();
  });

  it("toggles mobile drawer, starts collapsed, filters by search, and expands category links", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const mobileToggle = screen.getByTestId("mobile-menu-toggle");
    const mobileDrawer = screen.getByTestId("mobile-nav-drawer");

    expect(mobileToggle).toHaveAttribute("aria-expanded", "false");
    expect(mobileDrawer).toHaveAttribute("aria-hidden", "true");

    await user.click(mobileToggle);

    expect(mobileToggle).toHaveAttribute("aria-expanded", "true");
    expect(mobileDrawer).toHaveAttribute("aria-hidden", "false");
    expect(
      within(mobileDrawer).getByRole("link", { name: "Đăng nhập" })
    ).toBeInTheDocument();

    const firstCategoryBtn = within(mobileDrawer).getByRole("button", {
      name: "Giám sát cổng",
    });
    const patrolBtn = within(mobileDrawer).getByRole("button", {
      name: "Tuần tra & Ca trực",
    });
    expect(firstCategoryBtn).toHaveAttribute("aria-expanded", "false");
    expect(patrolBtn).toHaveAttribute("aria-expanded", "false");

    await user.click(patrolBtn);

    expect(patrolBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      within(mobileDrawer).getByRole("link", { name: /Lịch trực tuần/i })
    ).toBeInTheDocument();
    expect(
      within(mobileDrawer).getByRole("link", { name: "Biên bản bàn giao" })
    ).toBeInTheDocument();

    const searchInput = within(mobileDrawer).getByPlaceholderText(
      "Nhập tìm kiếm..."
    );
    await user.type(searchInput, "QR");
    expect(
      within(mobileDrawer).getByRole("link", { name: /Quét QR cư dân/i })
    ).toBeInTheDocument();

    await user.click(screen.getByTestId("mobile-drawer-close"));

    expect(mobileToggle).toHaveAttribute("aria-expanded", "false");
    expect(mobileDrawer).toHaveAttribute("aria-hidden", "true");
  });

  it("renders general info and scrolling ticker on home route", () => {
    vi.mocked(usePathname).mockReturnValue("/");
    render(<SiteHeader />);

    const infoBar = screen.getByTestId("header-info-bar");
    expect(infoBar).toBeInTheDocument();
    expect(
      screen.queryByTestId("header-breadcrumb-bar")
    ).not.toBeInTheDocument();

    const generalInfo = screen.getByTestId("header-general-info");
    expect(generalInfo).toHaveTextContent("Hà Nội");
    expect(generalInfo).toHaveTextContent("24°C");
    expect(generalInfo).toHaveTextContent(/GMT\+7/);

    const ticker = screen.getByTestId("header-ticker");
    const tickerLinks = within(ticker).getAllByRole("link");
    expect(tickerLinks.length).toBeGreaterThan(0);
  });

  it("renders automatic breadcrumb trail on sub-routes", () => {
    vi.mocked(usePathname).mockReturnValue("/dev/components");
    render(<SiteHeader />);

    expect(screen.queryByTestId("header-info-bar")).not.toBeInTheDocument();

    const breadcrumbBar = screen.getByTestId("header-breadcrumb-bar");
    expect(breadcrumbBar).toHaveAttribute("aria-label", "Đường dẫn trang");

    const homeLink = within(breadcrumbBar).getByRole("link", {
      name: "Trang chủ",
    });
    expect(homeLink).toHaveAttribute("href", "/");

    const devLink = within(breadcrumbBar).getByRole("link", {
      name: "Công cụ Dev",
    });
    expect(devLink).toHaveAttribute("href", "/dev");

    const current = within(breadcrumbBar).getByText("Thành phần UI");
    expect(current).toHaveAttribute("aria-current", "page");
  });

  it("supports explicit custom breadcrumbs prop", () => {
    render(
      <SiteHeader
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: "Lãnh đạo bộ đương nhiệm" },
        ]}
      />
    );

    expect(screen.queryByTestId("header-info-bar")).not.toBeInTheDocument();

    const breadcrumbBar = screen.getByTestId("header-breadcrumb-bar");
    expect(
      within(breadcrumbBar).getByRole("link", { name: "Trang chủ" })
    ).toHaveAttribute("href", "/");
    expect(
      within(breadcrumbBar).getByText("Lãnh đạo bộ đương nhiệm")
    ).toHaveAttribute("aria-current", "page");
  });
});

