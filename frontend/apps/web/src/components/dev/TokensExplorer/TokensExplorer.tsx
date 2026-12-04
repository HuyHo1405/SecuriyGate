"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Copy,
  Folder,
  Layers,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  COMPONENT_TOKENS,
  PRIMITIVE_BORDER_RADIUS,
  PRIMITIVE_BORDER_WIDTHS,
  PRIMITIVE_BREAKPOINTS,
  PRIMITIVE_COLORS,
  PRIMITIVE_SPACINGS,
  PRIMITIVE_TYPOGRAPHY,
  SEMANTIC_COLORS,
  SEMANTIC_SPACINGS,
  SEMANTIC_TYPOGRAPHY,
  type ComponentToken,
  type SemanticColorGroup,
  type SemanticColorToken,
  type SemanticSpacingGroup,
  type SemanticSpacingToken,
  type SemanticTypographyGroup,
} from "@/generated/tokens-data";
import {
  Badge,
  type BadgeVariant,
  Button,
  Card,
  getButtonClassName,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
} from "@repo/ui";
import { BrandFooter, BrandLogo, BrandLogoText } from "@/components/brand";
import {
  StatusScreen,
  type StatusIllustrationVariant,
} from "@/components/status";
import {
  ThemeToggle,
  THEME_CHANGE_EVENT,
  type ThemeMode,
} from "@/components/theme";
import { AccordionCard, type AccordionTone } from "../AccordionCard/AccordionCard";
import { OutlineMinimap, type OutlineMinimapItem } from "../OutlineMinimap/OutlineMinimap";

type ActiveTier = "primitives" | "semantic" | "components";

const TIER_TABS: ReadonlyArray<{ id: ActiveTier; label: string }> = [
  { id: "primitives", label: "Primitives" },
  { id: "semantic", label: "Semantic" },
  { id: "components", label: "Components" },
];

const TIER_CARD_IDS: Record<ActiveTier, readonly string[]> = {
  primitives: [
    "prim-colors",
    "prim-typo",
    "prim-space",
    "prim-radius",
    "prim-border",
    "prim-breakpoints",
  ],
  semantic: [
    "sem-brand",
    "sem-surface",
    "sem-text",
    "sem-border",
    "sem-status",
    "sem-spacings",
    "sem-typo",
  ],
  components: [
    "comp-brand",
    "comp-graphics",
    "comp-textures",
    "comp-button",
    "comp-badge",
    "comp-input",
    "comp-card-table",
    "comp-expand-card",
    "comp-outline-minimap",
    "comp-site-header",
    "comp-site-footer",
    "comp-status-visual",
  ],
};

const SEMANTIC_COLOR_CARDS: ReadonlyArray<{
  id: string;
  group: SemanticColorGroup;
  badge: string;
  title: string;
}> = [
  {
    id: "sem-brand",
    group: "brand",
    badge: "BRAND",
    title: "Brand",
  },
  {
    id: "sem-surface",
    group: "surface",
    badge: "SURFACE",
    title: "Surface",
  },
  {
    id: "sem-text",
    group: "text",
    badge: "TEXT",
    title: "Text",
  },
  {
    id: "sem-border",
    group: "border",
    badge: "BORDER",
    title: "Border",
  },
  {
    id: "sem-status",
    group: "status",
    badge: "STATUS",
    title: "Status",
  },
];

const SEMANTIC_TYPO_GROUP_LABELS: Record<SemanticTypographyGroup, string> = {
  display: "Display (Extenda 30 Deca)",
  heading: "Heading (Times New Roman Bold)",
  body: "Body (Arial Regular)",
  label: "Label & Caption (Arial)",
};

const SEMANTIC_SPACING_GROUP_LABELS: Record<SemanticSpacingGroup, string> = {
  proximity: "Proximity (Khoảng cách theo độ gắn kết chữ & nhóm)",
  layout: "Layout (Khoảng đệm trang, section, card & lưới)",
};

const SEMANTIC_TEXT_PREVIEWS: Record<
  string,
  { bgCssVar: string; bgLabel: string }
> = {
  primary: { bgCssVar: "--surface-default", bgLabel: "surface.default" },
  body: { bgCssVar: "--surface-default", bgLabel: "surface.default" },
  muted: { bgCssVar: "--surface-default", bgLabel: "surface.default" },
  inverse: { bgCssVar: "--surface-inverse", bgLabel: "surface.inverse" },
  "on-brand": { bgCssVar: "--brand-primary", bgLabel: "brand.primary" },
  "on-accent": { bgCssVar: "--brand-accent", bgLabel: "brand.accent" },
  brand: {
    bgCssVar: "--brand-primary-subtle",
    bgLabel: "brand.primary-subtle",
  },
};

const SEMANTIC_BORDER_PREVIEWS: Record<
  string,
  { sampleLabel: string; styleTag: string; isFocus?: boolean }
> = {
  subtle: { sampleLabel: "Khung thẻ / Đường phân cách", styleTag: "1px solid" },
  default: { sampleLabel: "Khung ô nhập / Nút viền", styleTag: "1px solid" },
  focus: {
    sampleLabel: "Trạng thái đang chọn / Focus",
    styleTag: "2px focus",
    isFocus: true,
  },
};

const FEATURE_GRAPHICS: ReadonlyArray<{
  id: string;
  title: string;
  description: string;
  src: string;
  keywords: string[];
}> = [
  {
    id: "feature-map-search",
    title: "Tra cứu bản đồ & định vị",
    description: "Bản đồ địa bàn và kính lúp tìm kiếm điểm trực / vị trí sự cố.",
    src: "/illustrations/feature-map-search.svg",
    keywords: ["map", "search", "location", "ban do", "dinh vi", "graphic"],
  },
  {
    id: "feature-emergency-alert",
    title: "Cảnh báo sự cố khẩn cấp",
    description: "Đèn còi báo động và tam giác cảnh báo mức độ khẩn.",
    src: "/illustrations/feature-emergency-alert.svg",
    keywords: ["alert", "emergency", "siren", "khan cap", "bao dong", "graphic"],
  },
  {
    id: "feature-mobile-report",
    title: "Phản ánh qua di động",
    description: "Cán bộ hoặc người dân gửi báo cáo trực tiếp từ ứng dụng di động.",
    src: "/illustrations/feature-mobile-report.svg",
    keywords: ["mobile", "phone", "report", "phan anh", "di dong", "graphic"],
  },
  {
    id: "feature-patrol-schedule",
    title: "Lịch trực & tuần tra",
    description: "Lịch phân công ca trực, đồng hồ nhắc giờ và danh mục nhiệm vụ.",
    src: "/illustrations/feature-patrol-schedule.svg",
    keywords: ["schedule", "calendar", "patrol", "lich truc", "tuan tra", "graphic"],
  },
  {
    id: "feature-attendance-checklist",
    title: "Điểm danh & kiểm duyệt",
    description: "Bảng kiểm duyệt quân số ca trực và trạng thái xác nhận từng thành viên.",
    src: "/illustrations/feature-attendance-checklist.svg",
    keywords: ["checklist", "attendance", "diem danh", "kiem duyet", "graphic"],
  },
  {
    id: "feature-shift-handover",
    title: "Bàn giao ca trực",
    description: "Hai cán bộ trực chốt trao đổi hồ sơ và bàn giao nhiệm vụ cuối ca.",
    src: "/illustrations/feature-shift-handover.svg",
    keywords: ["handover", "shift", "team", "ban giao", "ca truc", "graphic"],
  },
  {
    id: "feature-analytics-chart",
    title: "Thống kê & biểu đồ",
    description: "Màn hình tổng hợp số liệu an ninh trật tự theo tuyến và khung giờ.",
    src: "/illustrations/feature-analytics-chart.svg",
    keywords: ["analytics", "chart", "dashboard", "thong ke", "bieu do", "graphic"],
  },
  {
    id: "feature-workflow-timeline",
    title: "Quy trình xử lý 3 bước",
    description: "Chuỗi tiếp nhận, điều phối và hoàn tất xử lý vụ việc theo mốc thời gian.",
    src: "/illustrations/feature-workflow-timeline.svg",
    keywords: ["workflow", "timeline", "steps", "quy trinh", "graphic"],
  },
  {
    id: "feature-notification-bell",
    title: "Thông báo thời gian thực",
    description: "Chuông cảnh báo sự kiện mới và nhắc việc tức thời cho tổ tuần tra.",
    src: "/illustrations/feature-notification-bell.svg",
    keywords: ["notification", "bell", "thong bao", "chuong", "graphic"],
  },
];

const SURFACE_TEXTURES: ReadonlyArray<{
  id: string;
  title: string;
  description: string;
  src: string;
  stageClass: string;
  pillLabel: string;
  keywords: string[];
}> = [
  {
    id: "halftone-grid-light",
    title: "Halftone Grid (Light)",
    description:
      "Teal đậm #095A4E (teal.700 · opacity 3% · blend multiply) siêu nhẹ để nền không bị phẳng.",
    src: "/textures/halftone-grid-light.svg",
    stageClass: "texture-swatch-stage--light",
    pillLabel: "Light · teal.700 · 3% · multiply",
    keywords: ["texture", "halftone", "light", "pattern", "nen sang", "multiply"],
  },
  {
    id: "halftone-grid-dark",
    title: "Halftone Grid (Dark)",
    description:
      "Teal sáng #4FD1BD (teal.300 · opacity 4% · blend screen) tạo cảm giác chất liệu ngầm trên nền tối.",
    src: "/textures/halftone-grid-dark.svg",
    stageClass: "texture-swatch-stage--dark",
    pillLabel: "Dark · teal.300 · 4% · screen",
    keywords: ["texture", "halftone", "dark", "pattern", "nen toi", "screen"],
  },
  {
    id: "halftone-grid",
    title: "Halftone Grid (Brand Primary)",
    description:
      "Teal nhạt #D9F2ED (teal.100 · opacity 4% · blend soft-light) dịu mắt trên nền brand.",
    src: "/textures/halftone-grid.svg",
    stageClass: "texture-swatch-stage--brand",
    pillLabel: "Brand · teal.100 · 4% · soft-light",
    keywords: ["texture", "halftone", "brand", "base", "pattern", "soft-light"],
  },
];

const DEMO_SAMPLE_LOGS: ReadonlyArray<{
  plate: string;
  lane: string;
  method: string;
  status: string;
  badgeVariant: BadgeVariant;
}> = [
  {
    plate: "51H-829.41",
    lane: "Cổng A - Làn vào",
    method: "RFID + ALPR 99.4%",
    status: "Cho phép",
    badgeVariant: "success",
  },
  {
    plate: "29A-603.77",
    lane: "Cổng A - Làn vào",
    method: "OCR 71.2% • Xác minh",
    status: "Chờ duyệt",
    badgeVariant: "warning",
  },
  {
    plate: "59X3-991.24",
    lane: "Cổng B - Xe máy",
    method: "RFID Hết hạn",
    status: "Từ chối",
    badgeVariant: "danger",
  },
];

const DEMO_MINIMAP_SECTIONS: ReadonlyArray<{
  id: string;
  label: string;
  level: 1 | 2 | 3;
  badge?: string;
  description: string;
}> = [
  {
    id: "demo-mm-overview",
    label: "1. Tổng quan cổng A",
    level: 1,
    badge: "CARD",
    description: "Vạch dài cấp 1 (--comp-outline-minimap-bar-width-l1 = 24px)",
  },
  {
    id: "demo-mm-alpr",
    label: "1.1 Camera ALPR",
    level: 2,
    description: "Vạch trung bình cấp 2 (--comp-outline-minimap-bar-width-l2 = 16px)",
  },
  {
    id: "demo-mm-alpr-rtsp",
    label: "1.1.1 Luồng RTSP",
    level: 3,
    description: "Vạch ngắn cấp 3 (--comp-outline-minimap-bar-width-l3 = 12px)",
  },
  {
    id: "demo-mm-rfid",
    label: "1.2 Đầu đọc thẻ RFID",
    level: 2,
    description: "Mục con cấp 2 cùng cấp với Camera ALPR",
  },
  {
    id: "demo-mm-logs",
    label: "2. Nhật ký ra vào",
    level: 1,
    badge: "CARD",
    description: "Khi active, vạch chuyển màu --brand-primary và giãn dài nổi bật",
  },
  {
    id: "demo-mm-alerts",
    label: "2.1 Cảnh báo chờ duyệt",
    level: 2,
    description: "Rê chuột vào thanh gạch để mở 1 khung tooltip gộp toàn bộ mục lục và bấm nhảy nhanh",
  },
];

function matchesSearch(
  normalizedQuery: string,
  ...fields: Array<string | undefined>
): boolean {
  if (!normalizedQuery) return true;
  return fields.some(
    (field) =>
      typeof field === "string" &&
      field.toLowerCase().includes(normalizedQuery)
  );
}

export function TokensExplorer() {
  const [activeTier, setActiveTier] = useState<ActiveTier>("primitives");
  const [openTiers, setOpenTiers] = useState<Record<ActiveTier, boolean>>({
    primitives: true,
    semantic: true,
    components: true,
  });
  const [openCards, setOpenCards] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [copiedVar, setCopiedVar] = useState<string>("");
  const [demoPlateInput, setDemoPlateInput] = useState<string>("51H-829.41");
  const [demoGateSelect, setDemoGateSelect] = useState<string>(
    "Cổng A - Làn xe vào"
  );
  const [demoFilterState, setDemoFilterState] = useState<string>("Tất cả");
  const [demoActionMessage, setDemoActionMessage] = useState<string>(
    "Chưa có thao tác — thử bấm một nút bên trên"
  );
  const [demoExpandCards, setDemoExpandCards] = useState<
    Record<string, boolean>
  >({
    "demo-exp-100": false,
    "demo-exp-500": true,
    "demo-exp-700": false,
  });

  const toggleDemoExpandCard = (id: string) => {
    setDemoExpandCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  const [demoStatusVariant, setDemoStatusVariant] =
    useState<StatusIllustrationVariant>("status-code");
  const [demoStatusCode, setDemoStatusCode] = useState<string>("404");
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [activeOutlineId, setActiveOutlineId] = useState<string>("");
  const scrollLockUntilRef = useRef<number>(0);
  const demoMinimapViewportRef = useRef<HTMLDivElement | null>(null);
  const [demoMinimapActiveId, setDemoMinimapActiveId] =
    useState<string>("demo-mm-overview");
  const demoMinimapLockRef = useRef<number>(0);

  useEffect(() => {
    const syncTheme = (event?: Event) => {
      const detail = (event as CustomEvent<ThemeMode> | undefined)?.detail;
      if (detail === "light" || detail === "dark") {
        setThemeMode(detail);
      } else {
        setThemeMode(
          document.documentElement.dataset.theme === "dark" ? "dark" : "light"
        );
      }
    };
    syncTheme();
    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
  }, []);

  const toggleTier = (tier: ActiveTier) => {
    setOpenTiers((prev) => ({ ...prev, [tier]: !prev[tier] }));
  };

  const toggleCard = (id: string) => {
    setOpenCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExpandAll = () => {
    setOpenTiers((prev) => ({ ...prev, [activeTier]: true }));
    setOpenCards((prev) => {
      const next = { ...prev };
      for (const id of TIER_CARD_IDS[activeTier]) {
        next[id] = true;
      }
      return next;
    });
  };

  const handleCollapseAll = () => {
    setOpenCards((prev) => {
      const next = { ...prev };
      for (const id of TIER_CARD_IDS[activeTier]) {
        delete next[id];
      }
      return next;
    });
  };

  const handleCopyToken = async (cssVarOrClass: string) => {
    setCopiedVar(cssVarOrClass);
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cssVarOrClass);
      }
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins or restricted contexts
    }
  };

  const primitiveColorCount = PRIMITIVE_COLORS.reduce(
    (sum, g) => sum + g.shades.length,
    0
  );
  const primitiveTypoCount =
    PRIMITIVE_TYPOGRAPHY.fontFamilies.length +
    PRIMITIVE_TYPOGRAPHY.fontSizes.length +
    PRIMITIVE_TYPOGRAPHY.fontWeights.length +
    PRIMITIVE_TYPOGRAPHY.lineHeights.length +
    PRIMITIVE_TYPOGRAPHY.letterSpacings.length;
  const totalPrimitivesCount =
    primitiveColorCount +
    primitiveTypoCount +
    PRIMITIVE_SPACINGS.length +
    PRIMITIVE_BORDER_RADIUS.length +
    PRIMITIVE_BORDER_WIDTHS.length +
    PRIMITIVE_BREAKPOINTS.length;

  const semanticColorCount = (
    Object.values(SEMANTIC_COLORS) as SemanticColorToken[][]
  ).reduce((sum, list) => sum + list.length, 0);
  const semanticSpacingCount = (
    Object.values(SEMANTIC_SPACINGS) as SemanticSpacingToken[][]
  ).reduce((sum, list) => sum + list.length, 0);
  const semanticTypoCount = Object.values(SEMANTIC_TYPOGRAPHY).reduce(
    (sum, list) => sum + list.length,
    0
  );
  const totalSemanticCount =
    semanticColorCount + semanticSpacingCount + semanticTypoCount;

  const totalComponentCount = Object.values(COMPONENT_TOKENS).reduce(
    (sum, list) => sum + list.length,
    0
  );

  const tierConfig: Record<
    ActiveTier,
    { label: string; folderPath: string; countLabel: string; tone: AccordionTone }
  > = {
    primitives: {
      label: "Primitives",
      folderPath: "frontend/tokens/primitives/*.json",
      countLabel: `${totalPrimitivesCount} tokens`,
      tone: "teal-100",
    },
    semantic: {
      label: "Semantic",
      folderPath: "frontend/tokens/semantic/*.json",
      countLabel: `${totalSemanticCount} tokens`,
      tone: "teal-500",
    },
    components: {
      label: "Components",
      folderPath: "frontend/tokens/components/*.json",
      countLabel: `${totalComponentCount} tokens + 4 assets`,
      tone: "teal-700",
    },
  };

  const currentTierMeta = tierConfig[activeTier];

  const renderSemanticColorGrid = (items: SemanticColorToken[]) => (
    <div className="semantic-group-grid">
      {items.map((item) => {
        const isTextGroup = item.group === "text";
        const isBorderGroup = item.group === "border";
        const textPreview = SEMANTIC_TEXT_PREVIEWS[item.name] ?? {
          bgCssVar: "--surface-default",
          bgLabel: "surface.default",
        };
        const borderPreview = SEMANTIC_BORDER_PREVIEWS[item.name] ?? {
          sampleLabel: "Khung viền mẫu",
          styleTag: "1px solid",
        };

        const activeRef =
          themeMode === "dark" ? item.darkReference : item.reference;
        const activeVal =
          themeMode === "dark" ? item.darkResolvedValue : item.resolvedValue;
        const altLabel = themeMode === "dark" ? "Light" : "Dark";
        const altRef =
          themeMode === "dark" ? item.reference : item.darkReference;
        const altVal =
          themeMode === "dark" ? item.resolvedValue : item.darkResolvedValue;

        return (
          <div key={item.token} className="semantic-color-card">
            <div className="semantic-card-head">
              {isTextGroup ? (
                <div
                  className="semantic-chip semantic-chip--text"
                  style={{
                    backgroundColor: `var(${textPreview.bgCssVar})`,
                    color: `var(${item.cssVar})`,
                  }}
                  aria-hidden="true"
                >
                  Aa
                </div>
              ) : isBorderGroup ? (
                <div
                  className={`semantic-chip semantic-chip--border ${
                    borderPreview.isFocus ? "semantic-chip--border-focus" : ""
                  }`}
                  style={{ borderColor: `var(${item.cssVar})` }}
                  aria-hidden="true"
                />
              ) : (
                <div
                  className="semantic-chip"
                  style={{ backgroundColor: `var(${item.cssVar})` }}
                />
              )}

              <div className="semantic-card-title-group">
                <div className="semantic-card-title-row">
                  <span className="type-label-base">{item.token}</span>
                  {isTextGroup && (
                    <span className="semantic-title-context">
                      • {textPreview.bgLabel}
                    </span>
                  )}
                </div>
                <div className="chain-row">
                  <span className="chain-pill">{activeRef}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                  <span className="chain-pill">{activeVal}</span>
                </div>
                <div className="theme-mode-hint type-label-caption">
                  {altLabel}: {altRef} • {altVal}
                </div>
              </div>
            </div>

            {isBorderGroup && (
              <div
                className={`semantic-border-stage ${
                  borderPreview.isFocus ? "semantic-border-stage--focus" : ""
                }`}
                style={{
                  borderColor: `var(${item.cssVar})`,
                  borderWidth: borderPreview.isFocus
                    ? "var(--border-width-2)"
                    : "var(--border-width-1)",
                }}
              >
                <span className="type-body-sm semantic-border-sample-label">
                  {borderPreview.sampleLabel}
                </span>
                <span className="semantic-surface-tag">
                  {borderPreview.styleTag}
                </span>
              </div>
            )}

            <p className="semantic-card-desc type-label-caption">
              {item.description}
            </p>

            <div className="semantic-card-footer">
              <button
                type="button"
                className="token-copy-btn"
                onClick={() => handleCopyToken(`var(${item.cssVar})`)}
              >
                <Copy size={11} aria-hidden="true" />
                {item.cssVar}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderMappingTable = (tokens: ComponentToken[]) => (
    <div className="comp-table-scroll">
      <table className="comp-mapping-table">
        <thead>
          <tr className="type-label-base">
            <th>Component CSS Var</th>
            <th>Semantic Ref</th>
            <th>Primitive Ref</th>
            <th>Resolved</th>
            <th>Mô tả</th>
          </tr>
        </thead>
        <tbody className="type-body-sm">
          {tokens.map((item) => (
            <tr key={item.token}>
              <td>
                <button
                  type="button"
                  className="token-copy-btn"
                  onClick={() => handleCopyToken(`var(${item.cssVar})`)}
                  title="Sao chép CSS var"
                >
                  <Copy size={12} aria-hidden="true" />
                  {item.cssVar}
                </button>
              </td>
              <td>
                <span className="chain-pill">{item.reference}</span>
              </td>
              <td>
                <span className="chain-pill">{item.primitiveRef}</span>
              </td>
              <td>
                <span className="mono-code">{item.resolvedValue}</span>
              </td>
              <td>{item.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasQuery = normalizedQuery.length > 0;
  const isCardOpen = (id: string) => hasQuery || Boolean(openCards[id]);

  // Tier 1 filtered datasets
  const filteredPrimitiveColors = PRIMITIVE_COLORS.map((group) => ({
    ...group,
    shades: group.shades.filter((item) =>
      matchesSearch(
        normalizedQuery,
        group.palette,
        item.shade,
        item.token,
        item.cssVar,
        item.value
      )
    ),
  })).filter((group) => group.shades.length > 0);
  const matchedPrimColorCount = filteredPrimitiveColors.reduce(
    (sum, g) => sum + g.shades.length,
    0
  );

  const filteredPrimTypoGroups = (
    [
      ["font-families", "Font Families", PRIMITIVE_TYPOGRAPHY.fontFamilies],
      ["font-sizes", "Font Sizes", PRIMITIVE_TYPOGRAPHY.fontSizes],
      ["font-weights", "Font Weights", PRIMITIVE_TYPOGRAPHY.fontWeights],
      ["line-heights", "Line Heights", PRIMITIVE_TYPOGRAPHY.lineHeights],
      ["letter-spacings", "Letter Spacings", PRIMITIVE_TYPOGRAPHY.letterSpacings],
    ] as const
  )
    .map(([slug, title, items]) => ({
      slug,
      title,
      items: items.filter((item) =>
        matchesSearch(
          normalizedQuery,
          title,
          item.key,
          item.token,
          item.cssVar,
          item.value
        )
      ),
    }))
    .filter((group) => group.items.length > 0);
  const matchedPrimTypoCount = filteredPrimTypoGroups.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  const filteredPrimSpacings = PRIMITIVE_SPACINGS.filter((sp) =>
    matchesSearch(
      normalizedQuery,
      "spacings",
      sp.key,
      sp.token,
      sp.cssVar,
      sp.value
    )
  );

  const filteredPrimRadius = PRIMITIVE_BORDER_RADIUS.filter((rad) =>
    matchesSearch(
      normalizedQuery,
      "border radius",
      rad.key,
      rad.token,
      rad.cssVar,
      rad.value
    )
  );

  const filteredPrimBorders = PRIMITIVE_BORDER_WIDTHS.filter((bw) =>
    matchesSearch(
      normalizedQuery,
      "border widths",
      bw.key,
      bw.token,
      bw.cssVar,
      bw.value
    )
  );

  const filteredPrimBreakpoints = PRIMITIVE_BREAKPOINTS.filter((bp) =>
    matchesSearch(
      normalizedQuery,
      "breakpoint",
      "breakpoints",
      "responsive",
      bp.key,
      bp.token,
      bp.cssVar,
      bp.value,
      bp.description
    )
  );

  const primitivesHasMatches =
    filteredPrimitiveColors.length > 0 ||
    filteredPrimTypoGroups.length > 0 ||
    filteredPrimSpacings.length > 0 ||
    filteredPrimRadius.length > 0 ||
    filteredPrimBorders.length > 0 ||
    filteredPrimBreakpoints.length > 0;

  // Tier 2 filtered datasets
  const filteredSemanticCards = SEMANTIC_COLOR_CARDS.map((card) => {
    const allItems = SEMANTIC_COLORS[card.group];
    const items = allItems.filter((item) =>
      matchesSearch(
        normalizedQuery,
        card.title,
        card.group,
        item.name,
        item.token,
        item.cssVar,
        item.reference,
        item.resolvedValue,
        item.darkReference,
        item.darkResolvedValue,
        item.description
      )
    );
    return {
      card,
      totalCount: allItems.length,
      items,
    };
  }).filter((entry) => entry.items.length > 0);

  const filteredSemSpacingsGroups = (
    Object.keys(SEMANTIC_SPACING_GROUP_LABELS) as SemanticSpacingGroup[]
  )
    .map((groupKey) => {
      const groupLabel = SEMANTIC_SPACING_GROUP_LABELS[groupKey];
      const items = SEMANTIC_SPACINGS[groupKey].filter((item) =>
        matchesSearch(
          normalizedQuery,
          "spacing",
          "spacings",
          groupKey,
          groupLabel,
          item.name,
          item.token,
          item.cssVar,
          item.reference,
          item.resolvedValue,
          item.mobileReference,
          item.mobileResolvedValue,
          item.description
        )
      );
      return { groupKey, groupLabel, items };
    })
    .filter((entry) => entry.items.length > 0);
  const matchedSemSpacingCount = filteredSemSpacingsGroups.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  const filteredSemTypoGroups = (
    Object.keys(SEMANTIC_TYPO_GROUP_LABELS) as SemanticTypographyGroup[]
  )
    .map((groupKey) => {
      const groupLabel = SEMANTIC_TYPO_GROUP_LABELS[groupKey];
      const items = SEMANTIC_TYPOGRAPHY[groupKey].filter((item) =>
        matchesSearch(
          normalizedQuery,
          groupLabel,
          item.name,
          item.token,
          `.${item.className}`,
          item.resolved.fontFamily,
          item.resolved.fontSize,
          item.resolved.fontWeight,
          item.mobileResolved?.fontSize,
          item.description
        )
      );
      return { groupKey, groupLabel, items };
    })
    .filter((entry) => entry.items.length > 0);
  const matchedSemTypoCount = filteredSemTypoGroups.reduce(
    (sum, g) => sum + g.items.length,
    0
  );

  const semanticHasMatches =
    filteredSemanticCards.length > 0 ||
    filteredSemSpacingsGroups.length > 0 ||
    filteredSemTypoGroups.length > 0;

  // Tier 3 filtered datasets
  const showBrandCard = matchesSearch(
    normalizedQuery,
    "brand",
    "svg",
    "BrandLogo",
    "BrandLogoText",
    "BrandFooter",
    "rural-safe-mark.svg",
    "rural-safe-wordmark.svg",
    "rural-safe-favicon.svg",
    "favicon",
    "metadata",
    "--brand-primary",
    "--brand-accent"
  );

  const filteredFeatureGraphics = FEATURE_GRAPHICS.filter((item) =>
    matchesSearch(
      normalizedQuery,
      "illustration",
      "illustrations",
      "graphic",
      "graphics",
      "svg",
      item.id,
      item.title,
      item.description,
      item.src,
      ...item.keywords
    )
  );

  const filteredSurfaceTextures = SURFACE_TEXTURES.filter((item) =>
    matchesSearch(
      normalizedQuery,
      "texture",
      "textures",
      "halftone",
      "pattern",
      "background",
      "surface-texture-halftone",
      item.id,
      item.title,
      item.description,
      item.src,
      ...item.keywords
    )
  );

  const filterComponentTokens = (
    tokens: ComponentToken[],
    ...categoryKeywords: string[]
  ) =>
    tokens.filter((item) =>
      matchesSearch(
        normalizedQuery,
        ...categoryKeywords,
        item.name,
        item.token,
        item.cssVar,
        item.reference,
        item.primitiveRef,
        item.resolvedValue,
        item.description
      )
    );

  const filteredButtonTokens = filterComponentTokens(
    COMPONENT_TOKENS.button,
    "button",
    "buttons"
  );
  const filteredBadgeTokens = filterComponentTokens(
    COMPONENT_TOKENS.badge,
    "badge",
    "badges"
  );
  const filteredInputTokens = filterComponentTokens(
    COMPONENT_TOKENS.input,
    "input",
    "inputs"
  );
  const allCardTableTokens = [
    ...COMPONENT_TOKENS.card,
    ...COMPONENT_TOKENS.table,
  ];
  const filteredCardTableTokens = filterComponentTokens(
    allCardTableTokens,
    "card",
    "cards",
    "table"
  );
  const filteredExpandCardTokens = filterComponentTokens(
    COMPONENT_TOKENS["expand-card"],
    "expand",
    "expand-card",
    "expand card",
    "accordion",
    "collapsible",
    "swagger"
  );
  const filteredOutlineMinimapTokens = filterComponentTokens(
    COMPONENT_TOKENS["outline-minimap"],
    "outline",
    "minimap",
    "outline-minimap",
    "outline minimap",
    "toc",
    "scroll",
    "tooltip",
    "navigation"
  );
  const filteredSiteHeaderTokens = filterComponentTokens(
    COMPONENT_TOKENS["site-header"],
    "site-header",
    "header",
    "mega-menu",
    "navigation",
    "navbar",
    "popover"
  );
  const filteredSiteFooterTokens = filterComponentTokens(
    COMPONENT_TOKENS["site-footer"],
    "site-footer",
    "footer",
    "navigation",
    "links"
  );
  const showStatusVisualCard = matchesSearch(
    normalizedQuery,
    "status",
    "error",
    "404",
    "403",
    "500",
    "503",
    "desktop",
    "desktop-only",
    "exception",
    "phone",
    "status-phone.webp",
    "StatusIllustration",
    "StatusScreen"
  );

  const componentsHasMatches =
    showBrandCard ||
    filteredFeatureGraphics.length > 0 ||
    filteredSurfaceTextures.length > 0 ||
    filteredButtonTokens.length > 0 ||
    filteredBadgeTokens.length > 0 ||
    filteredInputTokens.length > 0 ||
    filteredCardTableTokens.length > 0 ||
    filteredExpandCardTokens.length > 0 ||
    filteredOutlineMinimapTokens.length > 0 ||
    filteredSiteHeaderTokens.length > 0 ||
    filteredSiteFooterTokens.length > 0 ||
    showStatusVisualCard;

  const activeHasMatches =
    activeTier === "primitives"
      ? primitivesHasMatches
      : activeTier === "semantic"
      ? semanticHasMatches
      : componentsHasMatches;

  const outlineItems: OutlineMinimapItem[] = [];
  if (activeTier === "primitives") {
    if (filteredPrimitiveColors.length > 0) {
      outlineItems.push({
        id: "prim-colors",
        label: "Colors",
        level: 1,
        badge: "COLORS",
        meta: `${matchedPrimColorCount}`,
      });
      if (isCardOpen("prim-colors")) {
        for (const group of filteredPrimitiveColors) {
          outlineItems.push({
            id: `prim-colors-${group.palette}`,
            label: group.palette.toUpperCase(),
            level: 2,
            meta: `${group.shades.length}`,
          });
        }
      }
    }
    if (filteredPrimTypoGroups.length > 0) {
      outlineItems.push({
        id: "prim-typo",
        label: "Typography",
        level: 1,
        badge: "TYPO",
        meta: `${matchedPrimTypoCount}`,
      });
      if (isCardOpen("prim-typo")) {
        for (const group of filteredPrimTypoGroups) {
          outlineItems.push({
            id: `prim-typo-${group.slug}`,
            label: group.title,
            level: 2,
            meta: `${group.items.length}`,
          });
        }
      }
    }
    if (filteredPrimSpacings.length > 0) {
      outlineItems.push({
        id: "prim-space",
        label: "Spacings",
        level: 1,
        badge: "SPACE",
        meta: `${filteredPrimSpacings.length}`,
      });
    }
    if (filteredPrimRadius.length > 0) {
      outlineItems.push({
        id: "prim-radius",
        label: "Border Radius",
        level: 1,
        badge: "RADIUS",
        meta: `${filteredPrimRadius.length}`,
      });
    }
    if (filteredPrimBorders.length > 0) {
      outlineItems.push({
        id: "prim-border",
        label: "Border Widths",
        level: 1,
        badge: "BORDER",
        meta: `${filteredPrimBorders.length}`,
      });
    }
    if (filteredPrimBreakpoints.length > 0) {
      outlineItems.push({
        id: "prim-breakpoints",
        label: "Breakpoints",
        level: 1,
        badge: "BREAKPT",
        meta: `${filteredPrimBreakpoints.length}`,
      });
    }
  } else if (activeTier === "semantic") {
    for (const { card, items } of filteredSemanticCards) {
      outlineItems.push({
        id: card.id,
        label: card.title,
        level: 1,
        badge: card.badge,
        meta: `${items.length}`,
      });
    }
    if (filteredSemSpacingsGroups.length > 0) {
      outlineItems.push({
        id: "sem-spacings",
        label: "Spacings",
        level: 1,
        badge: "SPACE",
        meta: `${matchedSemSpacingCount}`,
      });
      if (isCardOpen("sem-spacings")) {
        for (const { groupKey, groupLabel, items } of filteredSemSpacingsGroups) {
          outlineItems.push({
            id: `sem-spacings-${groupKey}`,
            label: groupLabel,
            level: 2,
            meta: `${items.length}`,
          });
        }
      }
    }
    if (filteredSemTypoGroups.length > 0) {
      outlineItems.push({
        id: "sem-typo",
        label: "Typography",
        level: 1,
        badge: "TYPO",
        meta: `${matchedSemTypoCount}`,
      });
      if (isCardOpen("sem-typo")) {
        for (const { groupKey, groupLabel, items } of filteredSemTypoGroups) {
          outlineItems.push({
            id: `sem-typo-${groupKey}`,
            label: groupLabel,
            level: 2,
            meta: `${items.length}`,
          });
        }
      }
    }
  } else {
    if (showBrandCard) {
      outlineItems.push({
        id: "comp-brand",
        label: "Brand SVG & Favicon",
        level: 1,
        badge: "BRAND",
        meta: "4 SVG",
      });
    }
    if (filteredFeatureGraphics.length > 0) {
      outlineItems.push({
        id: "comp-graphics",
        label: "Feature Graphics",
        level: 1,
        badge: "GRAPHIC",
        meta: `${filteredFeatureGraphics.length} SVG`,
      });
    }
    if (filteredSurfaceTextures.length > 0) {
      outlineItems.push({
        id: "comp-textures",
        label: "Surface Textures",
        level: 1,
        badge: "TEXTURE",
        meta: `${filteredSurfaceTextures.length} SVG`,
      });
    }
    if (filteredButtonTokens.length > 0) {
      outlineItems.push({
        id: "comp-button",
        label: "Buttons",
        level: 1,
        badge: "BUTTON",
        meta: `${filteredButtonTokens.length}`,
      });
    }
    if (filteredBadgeTokens.length > 0) {
      outlineItems.push({
        id: "comp-badge",
        label: "Badges",
        level: 1,
        badge: "BADGE",
        meta: `${filteredBadgeTokens.length}`,
      });
    }
    if (filteredInputTokens.length > 0) {
      outlineItems.push({
        id: "comp-input",
        label: "Inputs",
        level: 1,
        badge: "INPUT",
        meta: `${filteredInputTokens.length}`,
      });
    }
    if (filteredCardTableTokens.length > 0) {
      outlineItems.push({
        id: "comp-card-table",
        label: "Cards & Table",
        level: 1,
        badge: "CARD+TBL",
        meta: `${filteredCardTableTokens.length}`,
      });
    }
    if (filteredExpandCardTokens.length > 0) {
      outlineItems.push({
        id: "comp-expand-card",
        label: "Expand Card",
        level: 1,
        badge: "EXPAND",
        meta: `${filteredExpandCardTokens.length}`,
      });
    }
    if (filteredOutlineMinimapTokens.length > 0) {
      outlineItems.push({
        id: "comp-outline-minimap",
        label: "Outline Minimap",
        level: 1,
        badge: "OUTLINE",
        meta: `${filteredOutlineMinimapTokens.length}`,
      });
    }
    if (filteredSiteHeaderTokens.length > 0) {
      outlineItems.push({
        id: "comp-site-header",
        label: "Site Header",
        level: 1,
        badge: "HEADER",
        meta: `${filteredSiteHeaderTokens.length}`,
      });
    }
    if (filteredSiteFooterTokens.length > 0) {
      outlineItems.push({
        id: "comp-site-footer",
        label: "Site Footer",
        level: 1,
        badge: "FOOTER",
        meta: `${filteredSiteFooterTokens.length}`,
      });
    }
    if (showStatusVisualCard) {
      outlineItems.push({
        id: "comp-status-visual",
        label: "Status & Error Visual",
        level: 1,
        badge: "STATUS",
      });
    }
  }

  const outlineItemsRef = useRef<readonly OutlineMinimapItem[]>(outlineItems);
  outlineItemsRef.current = outlineItems;
  const outlineIdsKey = outlineItems.map((item) => item.id).join("|");
  const effectiveActiveOutlineId = outlineItems.some(
    (item) => item.id === activeOutlineId
  )
    ? activeOutlineId
    : outlineItems[0]?.id ?? "";

  useEffect(() => {
    if (outlineItemsRef.current.length === 0) return;

    let rafId = 0;
    const updateActiveFromScroll = () => {
      if (Date.now() < scrollLockUntilRef.current) return;
      const currentItems = outlineItemsRef.current;
      if (currentItems.length === 0) return;

      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        const last = currentItems[currentItems.length - 1];
        if (last) setActiveOutlineId(last.id);
        return;
      }

      let nextActive = currentItems[0]?.id ?? "";
      for (const item of currentItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 130) {
          nextActive = item.id;
        }
      }
      setActiveOutlineId(nextActive);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveFromScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [activeTier, outlineIdsKey]);

  const handleSelectOutlineItem = (item: OutlineMinimapItem) => {
    setActiveOutlineId(item.id);
    scrollLockUntilRef.current = Date.now() + 650;
    setOpenTiers((prev) => ({ ...prev, [activeTier]: true }));
    if (item.level === 1) {
      setOpenCards((prev) => ({ ...prev, [item.id]: true }));
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = document.getElementById(item.id);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  };

  const handleDemoMinimapSelect = (item: OutlineMinimapItem) => {
    setDemoMinimapActiveId(item.id);
    demoMinimapLockRef.current = Date.now() + 500;
    const viewport = demoMinimapViewportRef.current;
    const target = document.getElementById(item.id);
    if (!viewport || !target) return;
    const vpRect = viewport.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    viewport.scrollTo({
      top: targetRect.top - vpRect.top + viewport.scrollTop - 12,
      behavior: "smooth",
    });
  };

  const handleDemoMinimapScroll = () => {
    if (Date.now() < demoMinimapLockRef.current) return;
    const viewport = demoMinimapViewportRef.current;
    if (!viewport) return;
    const vpTop = viewport.getBoundingClientRect().top;
    let nextId = DEMO_MINIMAP_SECTIONS[0]?.id ?? "";
    for (const sec of DEMO_MINIMAP_SECTIONS) {
      const el = document.getElementById(sec.id);
      if (!el) continue;
      if (el.getBoundingClientRect().top - vpTop <= 48) {
        nextId = sec.id;
      }
    }
    setDemoMinimapActiveId(nextId);
  };

  return (
    <div className="portal-shell">
      <header className="tokens-topbar">
        <div className="tokens-topbar-inner">
          <BrandLogoText priority />
          <div className="tokens-topbar-right">
            <ThemeToggle />
            <Link
              href="/dev/components"
              className={getButtonClassName({ variant: "outline", size: "sm" })}
            >
              <Layers size={15} aria-hidden="true" />
              UI Components
            </Link>
            <Link
              href="/"
              className={getButtonClassName({ variant: "outline", size: "sm" })}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Về trang chủ
            </Link>
          </div>
        </div>
      </header>

      <nav className="tokens-sticky-bar" aria-label="Chọn tầng Design Tokens">
        <div className="tokens-sticky-inner">
          <div
            className="tier-grid-nav"
            role="tablist"
            aria-label="3 tầng Design Tokens"
          >
            {TIER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTier === tab.id}
                className={`tier-tab-btn tier-tab-btn--${tierConfig[tab.id].tone} type-label-base ${
                  activeTier === tab.id ? "tier-tab-btn--active" : ""
                }`}
                onClick={() => setActiveTier(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="tokens-main">
        <section
          className={`swagger-tag-card swagger-tag-card--${currentTierMeta.tone}`}
          aria-label={currentTierMeta.label}
        >
          <button
            type="button"
            className="swagger-tag-header"
            aria-expanded={openTiers[activeTier]}
            onClick={() => toggleTier(activeTier)}
          >
            <span className="swagger-tag-header-left">
              <h1 className="swagger-tag-title type-heading-h2">
                {currentTierMeta.label}
              </h1>
              <span className="folder-source">
                <Folder size={14} aria-hidden="true" />
                {currentTierMeta.folderPath}
              </span>
            </span>

            <span className="swagger-tag-right">
              <span
                className={`tier-count-badge tier-count-badge--${currentTierMeta.tone} type-label-base`}
              >
                {currentTierMeta.countLabel}
              </span>
              <ChevronDown
                size={20}
                aria-hidden="true"
                className={`swagger-chevron ${
                  openTiers[activeTier] ? "swagger-chevron--open" : ""
                }`}
              />
            </span>
          </button>

          {openTiers[activeTier] && (
            <div className="swagger-tag-body">
              <div className="swagger-tag-toolbar">
                <div className="swagger-toolbar-left">
                  {copiedVar ? (
                    <span className="copy-toast type-label-caption" role="status">
                      <Check size={14} aria-hidden="true" />
                      Đã sao chép: <code>{copiedVar}</code>
                    </span>
                  ) : (
                    <span className="copy-hint type-label-caption">
                      Bấm vào tên biến để sao chép
                    </span>
                  )}
                </div>

                <div className="toolbar-actions-group">
                  <div className="token-search-wrap">
                    <Search
                      size={14}
                      aria-hidden="true"
                      className="token-search-icon"
                    />
                    <input
                      id="token-search-input"
                      type="text"
                      className="token-search-input"
                      placeholder={`Tìm token ${currentTierMeta.label.toLowerCase()}...`}
                      aria-label={`Tìm token trong ${currentTierMeta.label}`}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        className="token-search-clear"
                        onClick={() => setSearchQuery("")}
                        aria-label="Xóa từ khóa tìm kiếm"
                        title="Xóa tìm kiếm"
                      >
                        <X size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleExpandAll}
                    leftIcon={<ChevronsUpDown size={15} aria-hidden="true" />}
                  >
                    Mở tất cả
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCollapseAll}
                    leftIcon={<ChevronsDownUp size={15} aria-hidden="true" />}
                  >
                    Thu gọn tất cả
                  </Button>
                </div>
              </div>

              <div className="swagger-cards-stack">
                {hasQuery && !activeHasMatches && (
                  <div className="tokens-empty-state" role="status">
                    <p className="type-body-sm">
                      Không tìm thấy token khớp với{" "}
                      <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> trong{" "}
                      {currentTierMeta.label}.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSearchQuery("")}
                      leftIcon={<X size={14} aria-hidden="true" />}
                    >
                      Xóa tìm kiếm
                    </Button>
                  </div>
                )}
                {activeTier === "primitives" && (
                  <>
                    {filteredPrimitiveColors.length > 0 && (
                      <AccordionCard
                        id="prim-colors"
                        badge="COLORS"
                        tone="teal-100"
                        title="Colors"
                        pathHint="primitives/colors.json"
                        countLabel={
                          hasQuery
                            ? `${filteredPrimitiveColors.length} palettes • ${matchedPrimColorCount}/${primitiveColorCount} tokens`
                            : `${PRIMITIVE_COLORS.length} palettes • ${primitiveColorCount} tokens`
                        }
                        previewColors={[
                          "--color-teal-500",
                          "--color-amber-500",
                          "--color-green-500",
                          "--color-red-500",
                          "--color-blue-500",
                          "--color-neutral-900",
                        ]}
                        isOpen={isCardOpen("prim-colors")}
                        onToggle={() => toggleCard("prim-colors")}
                      >
                        <div className="palette-groups">
                          {filteredPrimitiveColors.map((group) => (
                            <div
                              key={group.palette}
                              id={`prim-colors-${group.palette}`}
                              data-toc-target
                              className="palette-row"
                            >
                              <div className="palette-label type-label-base">
                                {group.palette}
                              </div>
                              <div className="palette-swatches-grid">
                                {group.shades.map((item) => {
                                  const cssVarCall = `var(${item.cssVar})`;
                                  const isCopied = copiedVar === cssVarCall;
                                  return (
                                    <div
                                      key={item.token}
                                      className="prim-swatch-card"
                                    >
                                      <div
                                        className="prim-swatch-color"
                                        style={{
                                          backgroundColor: `var(${item.cssVar})`,
                                        }}
                                      >
                                        <button
                                          type="button"
                                          className={`prim-swatch-copy-btn ${
                                            isCopied ? "is-copied" : ""
                                          }`}
                                          onClick={() =>
                                            handleCopyToken(cssVarCall)
                                          }
                                          aria-label={`Sao chép ${item.cssVar}`}
                                          title={`Sao chép ${cssVarCall}`}
                                        >
                                          {isCopied ? (
                                            <Check
                                              size={12}
                                              aria-hidden="true"
                                            />
                                          ) : (
                                            <Copy
                                              size={12}
                                              aria-hidden="true"
                                            />
                                          )}
                                        </button>
                                      </div>
                                      <div className="prim-swatch-info">
                                        <span className="type-label-base">
                                          {item.token}
                                        </span>
                                        <span className="mono-code">
                                          {item.value}
                                        </span>
                                        <span className="prim-var-name">
                                          {item.cssVar}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}

                    {filteredPrimTypoGroups.length > 0 && (
                      <AccordionCard
                        id="prim-typo"
                        badge="TYPO"
                        tone="teal-100"
                        title="Typography"
                        pathHint="primitives/typography.json"
                        countLabel={
                          hasQuery
                            ? `${matchedPrimTypoCount}/${primitiveTypoCount} tokens`
                            : `${primitiveTypoCount} tokens`
                        }
                        isOpen={isCardOpen("prim-typo")}
                        onToggle={() => toggleCard("prim-typo")}
                      >
                        <div className="prim-typo-grid">
                          {filteredPrimTypoGroups.map(({ slug, title, items }) => (
                            <div
                              key={slug}
                              id={`prim-typo-${slug}`}
                              data-toc-target
                              className="prim-typo-card"
                            >
                              <h2 className="type-label-base">{title}</h2>
                              <div>
                                {items.map((item) => (
                                  <div
                                    key={item.token}
                                    className="prim-token-row"
                                  >
                                    <button
                                      type="button"
                                      className="token-copy-btn"
                                      onClick={() =>
                                        handleCopyToken(`var(${item.cssVar})`)
                                      }
                                    >
                                      {item.key}
                                    </button>
                                    <span className="mono-code">
                                      {item.value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}

                    {filteredPrimSpacings.length > 0 && (
                      <AccordionCard
                        id="prim-space"
                        badge="SPACE"
                        tone="teal-100"
                        title="Spacings"
                        pathHint="primitives/spacings.json"
                        countLabel={
                          hasQuery
                            ? `${filteredPrimSpacings.length}/${PRIMITIVE_SPACINGS.length} tokens`
                            : `${PRIMITIVE_SPACINGS.length} tokens`
                        }
                        isOpen={isCardOpen("prim-space")}
                        onToggle={() => toggleCard("prim-space")}
                      >
                        <div className="spacing-list">
                          {filteredPrimSpacings.map((sp) => (
                            <div key={sp.token} className="spacing-row">
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() =>
                                  handleCopyToken(`var(${sp.cssVar})`)
                                }
                              >
                                <Copy size={11} aria-hidden="true" />
                                {sp.cssVar}
                              </button>
                              <span className="mono-code">{sp.value}</span>
                              <div className="spacing-bar-track">
                                <div
                                  className="spacing-bar-fill"
                                  style={{ width: `var(${sp.cssVar})` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}

                    {filteredPrimRadius.length > 0 && (
                      <AccordionCard
                        id="prim-radius"
                        badge="RADIUS"
                        tone="teal-100"
                        title="Border Radius"
                        pathHint="primitives/border-radius.json"
                        countLabel={
                          hasQuery
                            ? `${filteredPrimRadius.length}/${PRIMITIVE_BORDER_RADIUS.length} tokens`
                            : `${PRIMITIVE_BORDER_RADIUS.length} tokens`
                        }
                        isOpen={isCardOpen("prim-radius")}
                        onToggle={() => toggleCard("prim-radius")}
                      >
                        <div className="radius-grid">
                          {filteredPrimRadius.map((rad) => (
                            <div key={rad.token} className="radius-card">
                              <div
                                className="radius-box"
                                style={{ borderRadius: `var(${rad.cssVar})` }}
                              />
                              <div>
                                <div className="type-label-base">
                                  {rad.token}
                                </div>
                                <div className="mono-code">{rad.value}</div>
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() =>
                                  handleCopyToken(`var(${rad.cssVar})`)
                                }
                              >
                                {rad.cssVar}
                              </button>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}

                    {filteredPrimBorders.length > 0 && (
                      <AccordionCard
                        id="prim-border"
                        badge="BORDER"
                        tone="teal-100"
                        title="Border Widths"
                        pathHint="primitives/border-widths.json"
                        countLabel={
                          hasQuery
                            ? `${filteredPrimBorders.length}/${PRIMITIVE_BORDER_WIDTHS.length} tokens`
                            : `${PRIMITIVE_BORDER_WIDTHS.length} tokens`
                        }
                        isOpen={isCardOpen("prim-border")}
                        onToggle={() => toggleCard("prim-border")}
                      >
                        <div className="border-width-grid">
                          {filteredPrimBorders.map((bw) => (
                            <div key={bw.token} className="border-width-card">
                              <div
                                className="border-width-sample"
                                style={{ borderWidth: `var(${bw.cssVar})` }}
                              />
                              <div className="type-label-base">
                                {bw.token} ({bw.value})
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() =>
                                  handleCopyToken(`var(${bw.cssVar})`)
                                }
                              >
                                {bw.cssVar}
                              </button>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}

                    {filteredPrimBreakpoints.length > 0 && (
                      <AccordionCard
                        id="prim-breakpoints"
                        badge="BREAKPT"
                        tone="teal-100"
                        title="Breakpoints"
                        pathHint="primitives/breakpoints.json"
                        countLabel={
                          hasQuery
                            ? `${filteredPrimBreakpoints.length}/${PRIMITIVE_BREAKPOINTS.length} tokens`
                            : `${PRIMITIVE_BREAKPOINTS.length} tokens`
                        }
                        isOpen={isCardOpen("prim-breakpoints")}
                        onToggle={() => toggleCard("prim-breakpoints")}
                      >
                        <div className="breakpoint-grid">
                          {filteredPrimBreakpoints.map((bp) => (
                            <div key={bp.token} className="breakpoint-card">
                              <div className="breakpoint-head">
                                <span className="type-label-base">
                                  {bp.token}
                                </span>
                                <span className="chain-pill">{bp.value}</span>
                              </div>
                              <p className="semantic-card-desc type-label-caption">
                                {bp.description}
                              </p>
                              <div className="semantic-card-footer">
                                <button
                                  type="button"
                                  className="token-copy-btn"
                                  onClick={() =>
                                    handleCopyToken(`var(${bp.cssVar})`)
                                  }
                                >
                                  <Copy size={11} aria-hidden="true" />
                                  {bp.cssVar}
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}
                  </>
                )}

                {activeTier === "semantic" && (
                  <>
                    {filteredSemanticCards.map(({ card, totalCount, items }) => (
                      <AccordionCard
                        key={card.id}
                        id={card.id}
                        badge={card.badge}
                        tone="teal-500"
                        title={card.title}
                        pathHint={`semantic/colors.json • ${card.group}.*`}
                        countLabel={
                          hasQuery
                            ? `${items.length}/${totalCount} tokens`
                            : `${items.length} tokens`
                        }
                        previewColors={items.map((c) => c.cssVar)}
                        isOpen={isCardOpen(card.id)}
                        onToggle={() => toggleCard(card.id)}
                      >
                        {renderSemanticColorGrid(items)}
                      </AccordionCard>
                    ))}

                    {filteredSemSpacingsGroups.length > 0 && (
                      <AccordionCard
                        id="sem-spacings"
                        badge="SPACE"
                        tone="teal-500"
                        title="Spacings (Proximity & Layout)"
                        pathHint="semantic/spacings.json"
                        countLabel={
                          hasQuery
                            ? `${matchedSemSpacingCount}/${semanticSpacingCount} tokens`
                            : `${semanticSpacingCount} tokens`
                        }
                        isOpen={isCardOpen("sem-spacings")}
                        onToggle={() => toggleCard("sem-spacings")}
                      >
                        {filteredSemSpacingsGroups.map(
                          ({ groupKey, groupLabel, items }) => (
                            <div
                              key={groupKey}
                              id={`sem-spacings-${groupKey}`}
                              data-toc-target
                              className="palette-row"
                            >
                              <h2 className="palette-label type-label-base">
                                {groupLabel}
                              </h2>
                              <div className="sem-spacing-grid">
                                {items.map((sp) => (
                                  <div
                                    key={sp.token}
                                    className="semantic-color-card"
                                  >
                                    <div className="semantic-card-title-group">
                                      <div className="semantic-card-title-row">
                                        <span className="type-label-base">
                                          {sp.token}
                                        </span>
                                        <span className="semantic-title-context">
                                          • {sp.resolvedValue}
                                          {sp.mobileResolvedValue
                                            ? ` → ${sp.mobileResolvedValue} mobile`
                                            : ""}
                                        </span>
                                      </div>
                                      <div className="chain-row">
                                        <span className="chain-pill">
                                          {sp.reference}
                                        </span>
                                        {sp.mobileReference && (
                                          <span className="chain-pill">
                                            mobile: {sp.mobileReference}
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="sem-spacing-bar-wrap">
                                      <div
                                        className="spacing-bar-fill"
                                        style={{ width: `var(${sp.cssVar})` }}
                                      />
                                      <span className="mono-code">
                                        {sp.resolvedValue}
                                      </span>
                                    </div>

                                    <p className="semantic-card-desc type-label-caption">
                                      {sp.description}
                                    </p>

                                    <div className="semantic-card-footer">
                                      <button
                                        type="button"
                                        className="token-copy-btn"
                                        onClick={() =>
                                          handleCopyToken(`var(${sp.cssVar})`)
                                        }
                                      >
                                        <Copy size={11} aria-hidden="true" />
                                        {sp.cssVar}
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </AccordionCard>
                    )}

                    {filteredSemTypoGroups.length > 0 && (
                      <AccordionCard
                        id="sem-typo"
                        badge="TYPO"
                        tone="teal-500"
                        title="Typography"
                        pathHint="semantic/typography.json"
                        countLabel={
                          hasQuery
                            ? `${matchedSemTypoCount}/${semanticTypoCount} styles`
                            : `${semanticTypoCount} styles`
                        }
                        isOpen={isCardOpen("sem-typo")}
                        onToggle={() => toggleCard("sem-typo")}
                      >
                        {filteredSemTypoGroups.map(
                          ({ groupKey, groupLabel, items }) => (
                            <div
                              key={groupKey}
                              id={`sem-typo-${groupKey}`}
                              data-toc-target
                              className="palette-row"
                            >
                              <h2 className="palette-label type-label-base">
                                {groupLabel}
                              </h2>
                              <div className="type-specimen-list">
                                {items.map((item) => (
                                  <div
                                    key={item.token}
                                    className="type-specimen-row"
                                  >
                                    <div className="type-specimen-meta">
                                      <span className="type-label-base">
                                        {item.token}
                                      </span>
                                      <span className="mono-code">
                                        {item.resolved.fontFamily} /{" "}
                                        {item.resolved.fontSize} /{" "}
                                        {item.resolved.fontWeight}
                                        {item.mobileResolved?.fontSize
                                          ? ` • mobile: ${item.mobileResolved.fontSize}`
                                          : ""}
                                      </span>
                                      <span className="type-label-caption">
                                        {item.description}
                                      </span>
                                      <div className="type-specimen-footer">
                                        <button
                                          type="button"
                                          className="token-copy-btn"
                                          onClick={() =>
                                            handleCopyToken(
                                              `.${item.className}`
                                            )
                                          }
                                        >
                                          <Copy size={11} aria-hidden="true" />.
                                          {item.className}
                                        </button>
                                      </div>
                                    </div>
                                    <div className={item.className}>
                                      {item.token === "display.brand"
                                        ? "RURAL-SAFE"
                                        : item.token === "display.tagline"
                                        ? "RURAL PUBLIC ORDER PORTAL"
                                        : "Cổng An Ninh Thông Minh — 51H-829.41"}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </AccordionCard>
                    )}
                  </>
                )}

                {activeTier === "components" && (
                  <>
                    {showBrandCard && (
                      <AccordionCard
                        id="comp-brand"
                        badge="BRAND"
                        tone="teal-700"
                        title="Brand SVG & Metadata Favicon"
                        pathHint="components/brand/* • /brand/*.svg"
                        countLabel="4 SVG"
                        previewColors={["--brand-primary", "--brand-accent"]}
                        isOpen={isCardOpen("comp-brand")}
                        onToggle={() => toggleCard("comp-brand")}
                      >
                        <div className="brand-assets-grid">
                          <div className="brand-asset-card">
                            <div className="brand-asset-stage">
                              <BrandLogo size="sm" />
                              <BrandLogo size="md" />
                              <BrandLogo size="lg" />
                            </div>
                            <div>
                              <div className="type-label-base">
                                &lt;BrandLogo size=&quot;sm | md | lg&quot; /&gt;
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() =>
                                  handleCopyToken("/brand/rural-safe-mark.svg")
                                }
                              >
                                <Copy size={11} aria-hidden="true" />
                                /brand/rural-safe-mark.svg
                              </button>
                            </div>
                          </div>

                          <div className="brand-asset-card">
                            <div className="brand-asset-stage">
                              <BrandLogoText />
                            </div>
                            <div>
                              <div className="type-label-base">
                                &lt;BrandLogoText /&gt;
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() =>
                                  handleCopyToken("/brand/rural-safe-wordmark.svg")
                                }
                              >
                                <Copy size={11} aria-hidden="true" />
                                /brand/rural-safe-wordmark.svg
                              </button>
                            </div>
                          </div>

                          <div className="brand-asset-card">
                            <div className="brand-asset-stage">
                              <div className="brand-favicon-preview">
                                <div className="brand-favicon-pill brand-favicon-pill--inverse">
                                  <Image
                                    src="/brand/rural-safe-favicon.svg"
                                    width={32}
                                    height={32}
                                    alt="Favicon tab tối"
                                    unoptimized
                                  />
                                  <span className="type-label-caption">Tab tối</span>
                                </div>
                                <div className="brand-favicon-pill brand-favicon-pill--surface">
                                  <Image
                                    src="/brand/rural-safe-favicon.svg"
                                    width={32}
                                    height={32}
                                    alt="Favicon tab sáng"
                                    unoptimized
                                  />
                                  <span className="type-label-caption">Tab sáng</span>
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className="type-label-base">
                                Metadata Favicon (Đơn sắc trắng-xám)
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() =>
                                  handleCopyToken("/brand/rural-safe-favicon.svg")
                                }
                              >
                                <Copy size={11} aria-hidden="true" />
                                /brand/rural-safe-favicon.svg
                              </button>
                            </div>
                          </div>

                          <div className="brand-asset-card brand-asset-card--wide">
                            <div className="brand-asset-stage">
                              <Image
                                src="/brand/rural-safe-wordmark.svg"
                                width={416}
                                height={96}
                                alt="Xem trước rural-safe-wordmark.svg (Footer)"
                                unoptimized
                                className="brand-footer-artwork"
                              />
                            </div>
                            <div>
                              <div className="type-label-base">
                                &lt;BrandFooter /&gt;
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() =>
                                  handleCopyToken("/brand/rural-safe-wordmark.svg")
                                }
                              >
                                <Copy size={11} aria-hidden="true" />
                                /brand/rural-safe-wordmark.svg
                              </button>
                            </div>
                          </div>
                        </div>
                      </AccordionCard>
                    )}

                    {filteredFeatureGraphics.length > 0 && (
                      <AccordionCard
                        id="comp-graphics"
                        badge="GRAPHIC"
                        tone="teal-700"
                        title="Feature Illustrations (Graphic Design)"
                        pathHint="/illustrations/feature-*.svg"
                        countLabel={
                          hasQuery
                            ? `${filteredFeatureGraphics.length}/${FEATURE_GRAPHICS.length} SVG`
                            : `${FEATURE_GRAPHICS.length} SVG`
                        }
                        previewColors={[
                          "--brand-primary",
                          "--brand-accent",
                          "--surface-default",
                        ]}
                        isOpen={isCardOpen("comp-graphics")}
                        onToggle={() => toggleCard("comp-graphics")}
                      >
                        <div className="graphic-assets-grid">
                          {filteredFeatureGraphics.map((item) => (
                            <div key={item.id} className="graphic-asset-card">
                              <div className="graphic-asset-stage">
                                <Image
                                  src={item.src}
                                  width={512}
                                  height={512}
                                  alt={item.title}
                                  unoptimized
                                  className="graphic-asset-img"
                                />
                              </div>
                              <div className="graphic-asset-meta">
                                <div className="type-label-base">{item.title}</div>
                                <p className="type-label-caption graphic-asset-desc">
                                  {item.description}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() => handleCopyToken(item.src)}
                                title="Sao chép đường dẫn SVG"
                              >
                                <Copy size={11} aria-hidden="true" />
                                {item.src}
                              </button>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}

                    {filteredSurfaceTextures.length > 0 && (
                      <AccordionCard
                        id="comp-textures"
                        badge="TEXTURE"
                        tone="teal-700"
                        title="Surface Textures (Halftone Grid)"
                        pathHint="/textures/halftone-grid*.svg • .surface-texture-halftone"
                        countLabel={
                          hasQuery
                            ? `${filteredSurfaceTextures.length}/${SURFACE_TEXTURES.length} SVG`
                            : `${SURFACE_TEXTURES.length} SVG`
                        }
                        previewColors={[
                          "--surface-canvas",
                          "--surface-inverse",
                          "--brand-primary",
                        ]}
                        isOpen={isCardOpen("comp-textures")}
                        onToggle={() => toggleCard("comp-textures")}
                      >
                        <div className="texture-live-banner surface-texture-halftone">
                          <div className="texture-live-copy">
                            <div className="type-label-base">
                              Adaptive Class Preview (Tự đổi Light / Dark theo Theme)
                            </div>
                            <div className="type-label-caption graphic-asset-desc">
                              Dùng class tiện ích{" "}
                              <code className="mono-code">.surface-texture-halftone</code>{" "}
                              trên section hoặc hero container.
                            </div>
                          </div>
                          <button
                            type="button"
                            className="token-copy-btn"
                            onClick={() =>
                              handleCopyToken("surface-texture-halftone")
                            }
                          >
                            <Copy size={11} aria-hidden="true" />
                            .surface-texture-halftone
                          </button>
                        </div>

                        <div className="texture-assets-grid">
                          {filteredSurfaceTextures.map((item) => (
                            <div key={item.id} className="texture-asset-card">
                              <div
                                className={`texture-swatch-stage ${item.stageClass}`}
                              >
                                <span className="texture-swatch-pill type-label-caption">
                                  {item.pillLabel}
                                </span>
                              </div>
                              <div className="graphic-asset-meta">
                                <div className="type-label-base">{item.title}</div>
                                <p className="type-label-caption graphic-asset-desc">
                                  {item.description}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="token-copy-btn"
                                onClick={() => handleCopyToken(item.src)}
                                title="Sao chép đường dẫn texture"
                              >
                                <Copy size={11} aria-hidden="true" />
                                {item.src}
                              </button>
                            </div>
                          ))}
                        </div>
                      </AccordionCard>
                    )}

                    {filteredButtonTokens.length > 0 && (
                      <AccordionCard
                        id="comp-button"
                        badge="BUTTON"
                        tone="teal-700"
                        title="Buttons"
                        pathHint="--comp-button-*"
                        countLabel={
                          hasQuery
                            ? `${filteredButtonTokens.length}/${COMPONENT_TOKENS.button.length} tokens`
                            : `${COMPONENT_TOKENS.button.length} tokens`
                        }
                        previewColors={[
                          "--comp-button-primary-bg",
                          "--comp-button-accent-bg",
                          "--comp-button-danger-bg",
                        ]}
                        isOpen={isCardOpen("comp-button")}
                        onToggle={() => toggleCard("comp-button")}
                      >
                        <div className="component-stage">
                          <Button
                            variant="primary"
                            onClick={() =>
                              setDemoActionMessage(
                                "Đã bấm Primary Button (Mở barie)"
                              )
                            }
                          >
                            Primary Button
                          </Button>
                          <Button
                            variant="accent"
                            onClick={() =>
                              setDemoActionMessage(
                                "Đã bấm Accent Button (Chế độ kiểm tra)"
                              )
                            }
                          >
                            Accent Button
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() =>
                              setDemoActionMessage(
                                "Đã bấm Outline Button (Tác vụ phụ)"
                              )
                            }
                          >
                            Outline Button
                          </Button>
                          <Button
                            variant="danger"
                            onClick={() =>
                              setDemoActionMessage(
                                "Đã bấm Danger Button (Khóa cổng)"
                              )
                            }
                          >
                            Danger Button
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() =>
                              setDemoActionMessage("Đã bấm Small Primary")
                            }
                          >
                            Small Button
                          </Button>
                          <Button variant="outline" disabled>
                            Disabled
                          </Button>
                          <Badge variant="brand" size="sm">
                            {demoActionMessage}
                          </Badge>
                        </div>
                        {renderMappingTable(filteredButtonTokens)}
                      </AccordionCard>
                    )}

                    {filteredBadgeTokens.length > 0 && (
                      <AccordionCard
                        id="comp-badge"
                        badge="BADGE"
                        tone="teal-700"
                        title="Badges"
                        pathHint="--comp-badge-*"
                        countLabel={
                          hasQuery
                            ? `${filteredBadgeTokens.length}/${COMPONENT_TOKENS.badge.length} tokens`
                            : `${COMPONENT_TOKENS.badge.length} tokens`
                        }
                        previewColors={[
                          "--comp-badge-success-bg",
                          "--comp-badge-warning-bg",
                          "--comp-badge-danger-bg",
                          "--comp-badge-info-bg",
                        ]}
                        isOpen={isCardOpen("comp-badge")}
                        onToggle={() => toggleCard("comp-badge")}
                      >
                        <div className="component-stage">
                          <Badge variant="success">Cho phép</Badge>
                          <Badge variant="warning">Chờ duyệt</Badge>
                          <Badge variant="danger">Từ chối</Badge>
                          <Badge variant="info">Khách</Badge>
                          <Badge variant="brand">Thương hiệu Rural-Safe</Badge>
                          <Badge variant="neutral">Trung tính</Badge>
                        </div>

                        <div className="component-stage component-stage--col">
                          <div className="demo-callout demo-callout--success type-body-sm">
                            <span>
                              <strong>Success:</strong> Barie đã mở hợp lệ qua thẻ
                              RFID + biển số 51H-829.41.
                            </span>
                            <span className="mono-code">status.success-*</span>
                          </div>
                          <div className="demo-callout demo-callout--warning type-body-sm">
                            <span>
                              <strong>Warning:</strong> Độ tin cậy OCR 71.2% — chờ
                              bảo vệ trực chốt xác nhận.
                            </span>
                            <span className="mono-code">status.warning-*</span>
                          </div>
                          <div className="demo-callout demo-callout--danger type-body-sm">
                            <span>
                              <strong>Danger:</strong> Thẻ RFID không hợp lệ hoặc
                              bị khóa quyền truy cập.
                            </span>
                            <span className="mono-code">status.danger-*</span>
                          </div>
                          <div className="demo-callout demo-callout--info type-body-sm">
                            <span>
                              <strong>Info:</strong> Lượt xe khách đăng ký trước
                              qua mã QR tạm thời.
                            </span>
                            <span className="mono-code">status.info-*</span>
                          </div>
                        </div>
                        {renderMappingTable(filteredBadgeTokens)}
                      </AccordionCard>
                    )}

                    {filteredInputTokens.length > 0 && (
                      <AccordionCard
                        id="comp-input"
                        badge="INPUT"
                        tone="teal-700"
                        title="Inputs"
                        pathHint="--comp-input-*"
                        countLabel={
                          hasQuery
                            ? `${filteredInputTokens.length}/${COMPONENT_TOKENS.input.length} tokens`
                            : `${COMPONENT_TOKENS.input.length} tokens`
                        }
                        isOpen={isCardOpen("comp-input")}
                        onToggle={() => toggleCard("comp-input")}
                      >
                        <div className="component-stage component-stage--col">
                          <div className="demo-form-grid">
                            <Input
                              id="demo-plate-input"
                              label="Biển số xe kiểm tra"
                              placeholder="Nhập biển số (VD: 51H-829.41)"
                              value={demoPlateInput}
                              onChange={(e) =>
                                setDemoPlateInput(e.target.value)
                              }
                            />

                            <Select
                              id="demo-gate-select"
                              label="Cổng áp dụng"
                              value={demoGateSelect}
                              onChange={(e) =>
                                setDemoGateSelect(e.target.value)
                              }
                            >
                              <option value="Cổng A - Làn xe vào">
                                Cổng A - Làn xe vào
                              </option>
                              <option value="Cổng A - Làn khách">
                                Cổng A - Làn khách
                              </option>
                              <option value="Cổng B - Làn xe máy">
                                Cổng B - Làn xe máy
                              </option>
                            </Select>

                            <div className="demo-field">
                              <span className="type-label-base">Bộ lọc nhanh</span>
                              <div className="filter-group">
                                {["Tất cả", "Cho phép", "Chờ duyệt"].map(
                                  (opt) => (
                                    <button
                                      key={opt}
                                      type="button"
                                      className={`filter-pill type-label-base ${
                                        demoFilterState === opt
                                          ? "filter-pill--active"
                                          : ""
                                      }`}
                                      onClick={() => setDemoFilterState(opt)}
                                    >
                                      {opt}
                                    </button>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                          <p className="type-label-caption">
                            Giá trị đang thử:{" "}
                            <strong>{demoPlateInput || "(trống)"}</strong> •{" "}
                            <strong>{demoGateSelect}</strong> • Bộ lọc:{" "}
                            <strong>{demoFilterState}</strong>
                          </p>
                        </div>
                        {renderMappingTable(filteredInputTokens)}
                      </AccordionCard>
                    )}

                    {filteredCardTableTokens.length > 0 && (
                      <AccordionCard
                        id="comp-card-table"
                        badge="CARD+TBL"
                        tone="teal-700"
                        title="Cards & Table"
                        pathHint="--comp-card-* • --comp-table-*"
                        countLabel={
                          hasQuery
                            ? `${filteredCardTableTokens.length}/${allCardTableTokens.length} tokens`
                            : `${allCardTableTokens.length} tokens`
                        }
                        isOpen={isCardOpen("comp-card-table")}
                        onToggle={() => toggleCard("comp-card-table")}
                      >
                        <div className="component-stage component-stage--col">
                          <div className="demo-cards-pair">
                            <Card
                              as="article"
                              title="CARD MẶC ĐỊNH"
                              subtitle="surface.default + border.subtle"
                              headerAction={
                                <ShieldCheck size={16} aria-hidden="true" />
                              }
                            >
                              <Text variant="body-sm">
                                Dùng cho thẻ KPI, bảng nhật ký và khối nội dung
                                chính.
                              </Text>
                            </Card>

                            <Card
                              as="article"
                              accent="top-accent"
                              title="CARD NHẤN ACCENT"
                              subtitle="card.accent-top (#E8A33D)"
                              headerAction={
                                <Layers size={16} aria-hidden="true" />
                              }
                            >
                              <Text variant="body-sm">
                                Thanh viền trên 4px bằng brand.accent để làm nổi
                                bật thẻ trạng thái cổng.
                              </Text>
                            </Card>
                          </div>

                          <Table ariaLabel="Bảng mẫu nhật ký ra vào">
                            <TableHead>
                              <TableRow>
                                <TableHeaderCell>Biển số</TableHeaderCell>
                                <TableHeaderCell>Vị trí</TableHeaderCell>
                                <TableHeaderCell>Xác thực</TableHeaderCell>
                                <TableHeaderCell>Trạng thái</TableHeaderCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {DEMO_SAMPLE_LOGS.map((row) => (
                                <TableRow key={row.plate}>
                                  <TableCell>
                                    <span className="plate-chip">
                                      {row.plate}
                                    </span>
                                  </TableCell>
                                  <TableCell>{row.lane}</TableCell>
                                  <TableCell>{row.method}</TableCell>
                                  <TableCell>
                                    <Badge variant={row.badgeVariant}>
                                      {row.status}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        {renderMappingTable(filteredCardTableTokens)}
                      </AccordionCard>
                    )}

                    {filteredExpandCardTokens.length > 0 && (
                      <AccordionCard
                        id="comp-expand-card"
                        badge="EXPAND"
                        tone="teal-700"
                        title="Expand Card"
                        pathHint="--comp-expand-card-*"
                        countLabel={
                          hasQuery
                            ? `${filteredExpandCardTokens.length}/${COMPONENT_TOKENS["expand-card"].length} tokens`
                            : `${COMPONENT_TOKENS["expand-card"].length} tokens`
                        }
                        previewColors={[
                          "--comp-expand-card-accent-subtle",
                          "--comp-expand-card-accent-primary",
                          "--comp-expand-card-accent-strong",
                        ]}
                        isOpen={isCardOpen("comp-expand-card")}
                        onToggle={() => toggleCard("comp-expand-card")}
                      >
                        <div className="component-stage component-stage--col">
                          <div className="demo-expand-stack">
                            <AccordionCard
                              tone="teal-100"
                              badge="TEAL-100"
                              title="Cấp độ nhẹ (Primitives)"
                              pathHint="tone='teal-100' • --comp-expand-card-accent-subtle"
                              countLabel="3 mục"
                              previewColors={[
                                "--color-teal-100",
                                "--color-teal-500",
                              ]}
                              isOpen={Boolean(demoExpandCards["demo-exp-100"])}
                              onToggle={() =>
                                toggleDemoExpandCard("demo-exp-100")
                              }
                            >
                              <p className="type-body-sm">
                                Dùng cho nhóm dữ liệu nền tảng (Primitives): nền
                                header sáng <code>--comp-expand-card-bg</code>,
                                hover chuyển sang{" "}
                                <code>--comp-expand-card-header-bg</code>.
                              </p>
                            </AccordionCard>

                            <AccordionCard
                              tone="teal-500"
                              badge="TEAL-500"
                              title="Cấp độ chuẩn (Semantic)"
                              pathHint="tone='teal-500' • --comp-expand-card-accent-primary"
                              countLabel="5 mục"
                              previewColors={[
                                "--brand-primary",
                                "--brand-accent",
                              ]}
                              isOpen={Boolean(demoExpandCards["demo-exp-500"])}
                              onToggle={() =>
                                toggleDemoExpandCard("demo-exp-500")
                              }
                            >
                              <div className="demo-expand-row">
                                <div className="demo-expand-row">
                                  <span className="plate-chip">51H-829.41</span>
                                  <span className="type-body-sm">
                                    Cổng A - Làn vào • RFID + ALPR 99.4%
                                  </span>
                                </div>
                                <Badge variant="success">Cho phép</Badge>
                              </div>
                            </AccordionCard>

                            <AccordionCard
                              tone="teal-700"
                              badge="TEAL-700"
                              title="Cấp độ nhấn mạnh (Components)"
                              pathHint="tone='teal-700' • --comp-expand-card-accent-strong"
                              countLabel="2 mục"
                              previewColors={["--brand-primary-hover"]}
                              isOpen={Boolean(demoExpandCards["demo-exp-700"])}
                              onToggle={() =>
                                toggleDemoExpandCard("demo-exp-700")
                              }
                            >
                              <p className="type-body-sm">
                                Dùng cho thẻ cấp độ Components: thanh viền trái
                                đậm <code>--comp-expand-card-accent-strong</code>{" "}
                                và badge tương phản cao.
                              </p>
                            </AccordionCard>
                          </div>
                        </div>
                        {renderMappingTable(filteredExpandCardTokens)}
                      </AccordionCard>
                    )}

                    {filteredOutlineMinimapTokens.length > 0 && (
                      <AccordionCard
                        id="comp-outline-minimap"
                        badge="OUTLINE"
                        tone="teal-700"
                        title="Outline Minimap"
                        pathHint="--comp-outline-minimap-*"
                        countLabel={
                          hasQuery
                            ? `${filteredOutlineMinimapTokens.length}/${COMPONENT_TOKENS["outline-minimap"].length} tokens`
                            : `${COMPONENT_TOKENS["outline-minimap"].length} tokens`
                        }
                        previewColors={[
                          "--comp-outline-minimap-bar-bg",
                          "--comp-outline-minimap-bar-bg-active",
                          "--comp-outline-minimap-tooltip-item-active-bg",
                        ]}
                        isOpen={isCardOpen("comp-outline-minimap")}
                        onToggle={() => toggleCard("comp-outline-minimap")}
                      >
                        <div className="component-stage component-stage--col">
                          <div className="demo-minimap-stage">
                            <div
                              ref={demoMinimapViewportRef}
                              className="demo-minimap-viewport"
                              onScroll={handleDemoMinimapScroll}
                              aria-label="Khung nội dung minh họa Outline Minimap"
                            >
                              {DEMO_MINIMAP_SECTIONS.map((sec) => (
                                <section
                                  key={sec.id}
                                  id={sec.id}
                                  className={`demo-minimap-section ${
                                    sec.level === 2
                                      ? "demo-minimap-section--l2"
                                      : sec.level === 3
                                      ? "demo-minimap-section--l3"
                                      : ""
                                  }`.trim()}
                                >
                                  <div className="demo-minimap-section-head">
                                    <span className="type-label-base">
                                      {sec.label}
                                    </span>
                                    <span className="mono-code">
                                      level={sec.level}
                                    </span>
                                  </div>
                                  <p className="type-label-caption">
                                    {sec.description}
                                  </p>
                                </section>
                              ))}
                            </div>

                            <OutlineMinimap
                              items={DEMO_MINIMAP_SECTIONS.map((sec) => ({
                                id: sec.id,
                                label: sec.label,
                                level: sec.level,
                                badge: sec.badge,
                              }))}
                              activeId={demoMinimapActiveId}
                              onSelect={handleDemoMinimapSelect}
                              placement="inline"
                              ariaLabel="Demo Outline Minimap"
                            />
                          </div>
                        </div>
                        {renderMappingTable(filteredOutlineMinimapTokens)}
                      </AccordionCard>
                    )}

                    {filteredSiteHeaderTokens.length > 0 && (
                      <AccordionCard
                        id="comp-site-header"
                        badge="HEADER"
                        tone="teal-700"
                        title="Site Header"
                        pathHint="--comp-site-header-*"
                        countLabel={
                          hasQuery
                            ? `${filteredSiteHeaderTokens.length}/${COMPONENT_TOKENS["site-header"].length} tokens`
                            : `${COMPONENT_TOKENS["site-header"].length} tokens`
                        }
                        previewColors={[
                          "--comp-site-header-bg",
                          "--comp-site-header-nav-bg",
                          "--comp-site-header-nav-accent",
                        ]}
                        isOpen={isCardOpen("comp-site-header")}
                        onToggle={() => toggleCard("comp-site-header")}
                      >
                        <div className="component-stage component-stage--col">
                          <div className="demo-expand-row">
                            <span className="type-body-sm">
                              Thanh điều hướng 2 tầng lưới 12 cột (Row 1
                              utilities + Row 2 nav bar + Row 3 mega-menu &amp;
                              mobile drawer) gắn hợp đồng{" "}
                              <code>--comp-site-header-*</code>.
                            </span>
                            <Link
                              href="/"
                              className={getButtonClassName({
                                variant: "outline",
                                size: "sm",
                              })}
                            >
                              Xem live trên Trang chủ
                            </Link>
                          </div>
                        </div>
                        {renderMappingTable(filteredSiteHeaderTokens)}
                      </AccordionCard>
                    )}

                    {filteredSiteFooterTokens.length > 0 && (
                      <AccordionCard
                        id="comp-site-footer"
                        badge="FOOTER"
                        tone="teal-700"
                        title="Site Footer"
                        pathHint="--comp-site-footer-*"
                        countLabel={
                          hasQuery
                            ? `${filteredSiteFooterTokens.length}/${COMPONENT_TOKENS["site-footer"].length} tokens`
                            : `${COMPONENT_TOKENS["site-footer"].length} tokens`
                        }
                        previewColors={[
                          "--comp-site-footer-bg",
                          "--comp-site-footer-border-top",
                          "--comp-site-footer-link-hover-bg",
                        ]}
                        isOpen={isCardOpen("comp-site-footer")}
                        onToggle={() => toggleCard("comp-site-footer")}
                      >
                        <div className="component-stage component-stage--col">
                          <div className="demo-expand-row">
                            <span className="type-body-sm">
                              Chân trang lưới 12 cột đồng bộ căn lề với{" "}
                              <code>SiteHeader</code> (Cols 1–4 brand + 3 cột
                              liên kết Cols 7–12) gắn hợp đồng{" "}
                              <code>--comp-site-footer-*</code>.
                            </span>
                            <Link
                              href="/"
                              className={getButtonClassName({
                                variant: "outline",
                                size: "sm",
                              })}
                            >
                              Xem live trên Trang chủ
                            </Link>
                          </div>
                        </div>
                        {renderMappingTable(filteredSiteFooterTokens)}
                      </AccordionCard>
                    )}

                    {showStatusVisualCard && (
                      <AccordionCard
                        id="comp-status-visual"
                        badge="STATUS"
                        tone="teal-700"
                        title="Status & Error Visual"
                        pathHint="components/status/* • /illustrations/status-phone.webp"
                        countLabel="status-code + desktop-only"
                        previewColors={[
                          "--brand-primary",
                          "--brand-accent",
                          "--surface-default",
                        ]}
                        isOpen={isCardOpen("comp-status-visual")}
                        onToggle={() => toggleCard("comp-status-visual")}
                      >
                        <div className="status-demo-controls">
                          <div className="filter-group">
                            {["404", "403", "500", "503"].map((codePreset) => (
                              <button
                                key={codePreset}
                                type="button"
                                className={`filter-pill type-label-base ${
                                  demoStatusVariant === "status-code" &&
                                  demoStatusCode === codePreset
                                    ? "filter-pill--active"
                                    : ""
                                }`}
                                onClick={() => {
                                  setDemoStatusVariant("status-code");
                                  setDemoStatusCode(codePreset);
                                }}
                              >
                                {codePreset}
                              </button>
                            ))}
                            <button
                              type="button"
                              className={`filter-pill type-label-base ${
                                demoStatusVariant === "desktop-only"
                                  ? "filter-pill--active"
                                  : ""
                              }`}
                              onClick={() =>
                                setDemoStatusVariant("desktop-only")
                              }
                            >
                              Desktop Only (Dev Exception)
                            </button>
                          </div>

                          <div className="toolbar-actions-group">
                            {demoStatusVariant === "status-code" && (
                              <input
                                id="demo-status-code-input"
                                type="text"
                                maxLength={6}
                                className="demo-input status-demo-code-input"
                                aria-label="Nhập mã trạng thái tùy chỉnh"
                                placeholder="VD: 401"
                                value={demoStatusCode}
                                onChange={(e) =>
                                  setDemoStatusCode(e.target.value)
                                }
                              />
                            )}
                            <Link
                              href="/khong-ton-tai"
                              className={getButtonClassName({
                                variant: "outline",
                                size: "sm",
                              })}
                            >
                              Xem trang 404 thật
                            </Link>
                          </div>
                        </div>

                        <div className="component-stage component-stage--col status-demo-stage">
                          <StatusScreen
                            variant={demoStatusVariant}
                            code={demoStatusCode}
                            size="md"
                            compact
                          />
                        </div>

                        <div className="status-demo-meta">
                          <div className="status-demo-asset-preview">
                            <Image
                              src="/illustrations/status-phone.webp"
                              width={386}
                              height={600}
                              alt="Asset điện thoại tách rời có nền trắng lót dưới dấu chấm than vàng"
                              unoptimized
                              className="status-demo-asset-thumb"
                            />
                            <div>
                              <div className="type-label-base">
                                /illustrations/status-phone.webp
                              </div>
                              <div className="mono-code">
                                386×600 WebP • nền trắng lót dưới dấu ! vàng
                              </div>
                            </div>
                          </div>

                          <code className="mono-code">
                            {demoStatusVariant === "desktop-only"
                              ? '<StatusIllustration variant="desktop-only" />'
                              : `<StatusIllustration code="${
                                  demoStatusCode.trim() || "404"
                                }" />`}
                          </code>
                        </div>
                      </AccordionCard>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      <OutlineMinimap
        items={outlineItems}
        activeId={effectiveActiveOutlineId}
        onSelect={handleSelectOutlineItem}
        placement="fixed"
        ariaLabel={`Mục lục nhanh ${currentTierMeta.label}`}
      />

      <BrandFooter />
    </div>
  );
}
