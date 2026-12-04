"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  DoorOpen,
  Flame,
  Layers,
  Lock,
  Monitor,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  Badge,
  type BadgeVariant,
  Button,
  Card,
  Container,
  getButtonClassName,
  Input,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableEmptyState,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  type TextVariant,
} from "@repo/ui";
import { BrandFooter, BrandLogoText } from "@/components/brand";
import { ThemeToggle } from "@/components/theme";
import type {
  ComponentAuditFileReport,
  TokenPurposeAuditReport,
} from "@/lib/token-purpose-audit-types";
import { TokenAuditPanel } from "../TokenAuditPanel/TokenAuditPanel";
import { TokenFindingsSummary } from "../TokenAuditPanel/TokenFindingsSummary";
import styles from "./ComponentWorkbench.module.css";

type FrameWidthPreset = "full" | "360" | "768" | "1024";

const FRAME_WIDTH_OPTIONS: ReadonlyArray<{
  id: FrameWidthPreset;
  label: string;
  className: string;
}> = [
  { id: "full", label: "Full", className: styles.frameFull },
  { id: "360", label: "360px (Mobile)", className: styles.frameMobile },
  { id: "768", label: "768px (Tablet)", className: styles.frameTablet },
  { id: "1024", label: "1024px (Desktop)", className: styles.frameDesktop },
];

const FEATURE_MODULE_CARDS: ReadonlyArray<{
  id: string;
  title: string;
  stressTitle: string;
  description: string;
  stressDescription: string;
  badge: string;
  badgeVariant: BadgeVariant;
  src: string;
  actionLabel: string;
}> = [
  {
    id: "patrol-schedule",
    title: "Lịch trực & tuần tra",
    stressTitle: "Điều phối lịch trực tuần tra đa chốt toàn xã 24/7",
    description: "Phân ca theo chốt trực và nhắc giờ bàn giao tự động.",
    stressDescription:
      "Quản lý lịch trực luân phiên 3 ca liên tục cho lực lượng dân quân tự vệ và bảo vệ cộng đồng tại các tuyến đường trọng điểm.",
    badge: "Lịch trực",
    badgeVariant: "brand",
    src: "/illustrations/feature-patrol-schedule.svg",
    actionLabel: "Mở lịch trực",
  },
  {
    id: "attendance-checklist",
    title: "Điểm danh & kiểm duyệt",
    stressTitle: "Xác nhận quân số ca trực & hồ sơ nhân sự trực chốt",
    description: "Đối chiếu trạng thái có mặt, vắng phép theo từng tổ đội.",
    stressDescription:
      "Tự động đối chiếu dữ liệu điểm danh tại điểm quét QR với danh sách phân công từ công an xã trước giờ giao ban.",
    badge: "Nhân sự",
    badgeVariant: "info",
    src: "/illustrations/feature-attendance-checklist.svg",
    actionLabel: "Kiểm tra ca",
  },
  {
    id: "shift-handover",
    title: "Bàn giao ca trực",
    stressTitle: "Biên bản bàn giao ca trực và sự vụ tồn đọng tại chốt",
    description: "Ghi nhận tình trạng thiết bị, barie và sự vụ còn mở.",
    stressDescription:
      "Ký xác nhận điện tử khi bàn giao chìa khóa tủ thiết bị, bộ đàm và nhật ký xử lý phương tiện vi phạm giữa 2 ca.",
    badge: "Bàn giao",
    badgeVariant: "success",
    src: "/illustrations/feature-shift-handover.svg",
    actionLabel: "Lập biên bản",
  },
  {
    id: "mobile-report",
    title: "Phản ánh qua di động",
    stressTitle: "Tiếp nhận phản ánh hiện trường trực tiếp từ ứng dụng",
    description: "Gửi ảnh sự cố và định vị GPS tức thời từ đội tuần tra.",
    stressDescription:
      "Đồng bộ ảnh chụp biển số, âm thanh hiện trường và tọa độ chốt gần nhất về màn hình trực ban trong dưới 2 giây.",
    badge: "Mobile App",
    badgeVariant: "brand",
    src: "/illustrations/feature-mobile-report.svg",
    actionLabel: "Xem phản ánh",
  },
  {
    id: "analytics-chart",
    title: "Thống kê & biểu đồ",
    stressTitle: "Báo cáo lưu lượng phương tiện & chỉ số an toàn tuyến",
    description: "Tổng hợp lượt qua cổng và cảnh báo theo từng khung giờ.",
    stressDescription:
      "Phân tích xu hướng vi phạm tốc độ, phương tiện lạ ra vào ban đêm và hiệu suất xử lý sự vụ theo từng ấp/khu vực.",
    badge: "Báo cáo",
    badgeVariant: "neutral",
    src: "/illustrations/feature-analytics-chart.svg",
    actionLabel: "Xem biểu đồ",
  },
  {
    id: "workflow-timeline",
    title: "Quy trình xử lý 3 bước",
    stressTitle: "Chuỗi điều phối xử lý sự cố từ tiếp nhận đến đóng hồ sơ",
    description: "Theo dõi tiến độ tiếp nhận, xác minh và hoàn tất sự vụ.",
    stressDescription:
      "Minh bạch từng mốc thời gian chuyển trạng thái giữa người báo tin, tổ tuần tra cơ động và trực ban điều hành.",
    badge: "Quy trình",
    badgeVariant: "info",
    src: "/illustrations/feature-workflow-timeline.svg",
    actionLabel: "Theo dõi tiến độ",
  },
];

const TYPOGRAPHY_VARIANTS: ReadonlyArray<{
  variant: TextVariant;
  normal: string;
  stress: string;
}> = [
  {
    variant: "display-brand",
    normal: "RURAL-SAFE",
    stress: "RURAL-SAFE AN NINH CỘNG ĐỒNG",
  },
  {
    variant: "display-hero",
    normal: "GIÁM SÁT CỔNG A",
    stress: "KIỂM SOÁT RA VÀO KHU ĐÔ THỊ",
  },
  {
    variant: "display-tagline",
    normal: "RURAL PUBLIC ORDER PORTAL",
    stress: "AN NINH ĐỒNG BỘ 24/7",
  },
  {
    variant: "heading-h1",
    normal: "Nhật ký phương tiện ra vào",
    stress:
      "Hệ thống kiểm soát và đối chiếu biển số đa làn trong điều kiện cao điểm buổi sáng",
  },
  {
    variant: "heading-h2",
    normal: "Trạng thái barie & camera ALPR",
    stress:
      "Giám sát thời gian thực trạng thái kết nối edge gateway và cảm biến radar",
  },
  {
    variant: "heading-h3",
    normal: "Làn xe cơ giới số 01",
    stress:
      "Cấu hình ngưỡng tin cậy nhận diện biển số tự động dành cho xe cư dân và khách",
  },
  {
    variant: "heading-subtitle",
    normal: "Dữ liệu đồng bộ tự động mỗi 2 giây từ chốt trực.",
    stress:
      "Vui lòng kiểm tra kỹ ảnh chụp toàn cảnh và đối chiếu mã thẻ RFID trước khi xác nhận mở cổng thủ công.",
  },
  {
    variant: "body-lg",
    normal: "Đoạn tóm tắt chính hiển thị nội dung nổi bật.",
    stress:
      "Người trực chốt cần xử lý các trường hợp biển số bị mờ do mưa hoặc góc khuất ánh sáng ngược chiều.",
  },
  {
    variant: "body-base",
    normal: "Văn bản nội dung chuẩn trên thẻ và hộp thoại.",
    stress:
      "Cư dân đã đăng ký phương tiện hợp lệ sẽ được mở thanh chắn tự động trong vòng dưới 1.2 giây.",
  },
  {
    variant: "body-sm",
    normal: "Chi tiết bổ trợ trong bảng và chú thích phụ.",
    stress:
      "Mã thiết bị: EDGE-GATE-01-SUBSYSTEM-CAMERA-ALPR-PRIMARY-STREAM-FALLBACK-MODE.",
  },
  {
    variant: "label-eyebrow",
    normal: "TRẠNG THÁI HỆ THỐNG",
    stress: "CẢNH BÁO ĐỒNG BỘ EDGE GATEWAY CẦN KIỂM TRA NGAY",
  },
  {
    variant: "label-base",
    normal: "Xác nhận mở cổng",
    stress: "Phê duyệt ngoại lệ thủ công có ghi nhật ký kiểm tra",
  },
  {
    variant: "label-caption",
    normal: "Cập nhật lúc 11:45:02 • Cổng chính",
    stress:
      "Phiên bản phần mềm kiểm soát cổng v2.4.12 — đồng bộ từ máy chủ quản trị tập trung",
  },
];

const LOG_ROWS: ReadonlyArray<{
  id: string;
  time: string;
  plate: string;
  gate: string;
  driver: string;
  method: string;
  confidence: string;
  status: string;
  variant: BadgeVariant;
}> = [
  {
    id: "LOG-001",
    time: "11:42:08",
    plate: "51H-829.41",
    gate: "Cổng A — Làn vào 01",
    driver: "Nguyễn Minh Tuấn (Căn hộ A12-04)",
    method: "RFID + ALPR",
    confidence: "99.4%",
    status: "Cho phép",
    variant: "success",
  },
  {
    id: "LOG-002",
    time: "11:43:15",
    plate: "29A-603.77",
    gate: "Cổng A — Làn khách",
    driver: "Trần Thị Hương (Khách đăng ký QR)",
    method: "OCR + Xác minh",
    confidence: "71.2%",
    status: "Chờ duyệt",
    variant: "warning",
  },
  {
    id: "LOG-003",
    time: "11:44:49",
    plate: "59X3-991.24",
    gate: "Cổng B — Xe máy",
    driver: "Không xác định (Thẻ hết hạn)",
    method: "RFID Bị khóa",
    confidence: "96.8%",
    status: "Từ chối",
    variant: "danger",
  },
];

const UNBREAKABLE_ID =
  "SEC-GATE-2026-NODE-A01-RFID-9F8E7D6C5B4A3210-CHECKPOINT-VERIFICATION";

const MAPPED_UI_IDS = new Set([
  "ui/text",
  "ui/button",
  "ui/badge",
  "ui/input",
  "ui/card",
  "ui/table",
  "ui/layout",
]);

export interface ComponentWorkbenchProps {
  auditReport: TokenPurposeAuditReport;
}

export function ComponentWorkbench({ auditReport }: ComponentWorkbenchProps) {
  const [framePreset, setFramePreset] = useState<FrameWidthPreset>("full");
  const [stressMode, setStressMode] = useState(false);
  const [actionLog, setActionLog] = useState("Chưa có thao tác thử");
  const [plateValue, setPlateValue] = useState("51H-829.41");
  const [gateValue, setGateValue] = useState("Cổng A — Làn vào 01");
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [openPanels, setOpenPanels] = useState<Record<string, boolean>>({});

  const reportById = new Map<string, ComponentAuditFileReport>(
    auditReport.files.map((item) => [item.id, item])
  );
  const remainingReports = auditReport.files.filter(
    (item) => !MAPPED_UI_IDS.has(item.id)
  );
  const allAuditExpanded =
    auditReport.files.length > 0 &&
    auditReport.files.every((item) => Boolean(openPanels[item.id]));

  const toggleAuditPanel = (id: string) => {
    setOpenPanels((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleJumpToFile = (file: ComponentAuditFileReport) => {
    setOpenPanels((prev) => ({ ...prev, [file.id]: true }));
    const targetId = MAPPED_UI_IDS.has(file.id)
      ? `audit-section-${file.componentKey}`
      : "audit-section-web";
    window.requestAnimationFrame(() => {
      document
        .getElementById(targetId)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const handleToggleAllAudits = () => {
    if (allAuditExpanded) {
      setOpenPanels({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const file of auditReport.files) {
      next[file.id] = true;
    }
    setOpenPanels(next);
  };

  const renderSectionAudit = (id: string) => {
    const report = reportById.get(id);
    if (!report) return null;
    return (
      <TokenAuditPanel
        report={report}
        isOpen={Boolean(openPanels[report.id])}
        onToggle={() => toggleAuditPanel(report.id)}
      />
    );
  };

  const activeFrame =
    FRAME_WIDTH_OPTIONS.find((item) => item.id === framePreset) ??
    FRAME_WIDTH_OPTIONS[0];

  const handleLoadingToggle = () => {
    setIsLoadingDemo((prev) => !prev);
    setActionLog(
      isLoadingDemo ? "Đã tắt trạng thái loading" : "Đang mô phỏng loading..."
    );
  };

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <BrandLogoText priority />
          <div className={styles.topbarActions}>
            <ThemeToggle />
            <Link
              href="/dev/tokens"
              className={getButtonClassName({ variant: "outline", size: "sm" })}
            >
              <Layers size={15} aria-hidden="true" />
              Design Tokens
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

      <nav
        className={styles.controlBar}
        aria-label="Điều khiển kiểm thử giao diện"
      >
        <div className={styles.controlInner}>
          <div className={styles.controlGroup}>
            <Text variant="label-base" tone="muted">
              Khung xem:
            </Text>
            {FRAME_WIDTH_OPTIONS.map((preset) => (
              <Button
                key={preset.id}
                variant={framePreset === preset.id ? "primary" : "outline"}
                size="sm"
                aria-pressed={framePreset === preset.id}
                onClick={() => setFramePreset(preset.id)}
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className={styles.controlGroup}>
            <Button
              data-testid="token-audit-expand-all"
              variant={allAuditExpanded ? "primary" : "outline"}
              size="sm"
              onClick={handleToggleAllAudits}
            >
              {allAuditExpanded ? "Thu gọn Token Check" : "Mở tất cả Token Check"}
            </Button>
            <Button
              data-testid="stress-mode-toggle"
              variant={stressMode ? "accent" : "outline"}
              size="sm"
              aria-pressed={stressMode}
              leftIcon={<Flame size={15} aria-hidden="true" />}
              onClick={() => setStressMode((prev) => !prev)}
            >
              {stressMode ? "Stress Test: BẬT" : "Stress Test: TẮT"}
            </Button>
          </div>
        </div>
      </nav>

      <main className={styles.main}>
        <div className={`${styles.previewFrame} ${activeFrame.className}`}>
          <Card
            as="section"
            accent="top-primary"
            title="Component Workbench (@repo/ui)"
            subtitle={
              stressMode
                ? "Đang bật Stress Mode: văn bản tiếng Việt dài có dấu, mã ID không dấu cách, thông báo lỗi và bảng nhiều cột."
                : "Kiểm thử trực tiếp các component thật từ @repo/ui trên khung xem responsive và chế độ Sáng/Tối."
            }
            headerAction={
              <Badge
                variant={stressMode ? "warning" : "brand"}
                dot
                icon={<Monitor size={13} aria-hidden="true" />}
              >
                {stressMode ? "Stress Mode" : activeFrame.label}
              </Badge>
            }
          >
            <Stack direction="row" gap="inline" wrap align="center">
              <Text variant="body-sm" tone="muted">
                Trạng thái tương tác:
              </Text>
              <Badge variant="info" size="sm">
                {actionLog}
              </Badge>
            </Stack>
          </Card>

          <TokenFindingsSummary
            report={auditReport}
            onJumpToFile={handleJumpToFile}
          />

          <div className={styles.sectionList}>
            {/* 1. Typography */}
            <Card
              id="audit-section-text"
              as="section"
              title="1. Typography (Text)"
              subtitle="13 cấp chữ ngữ nghĩa kết hợp chống tràn wrap='anywhere' và truncate."
            >
              <div className={styles.specimenGrid}>
                {TYPOGRAPHY_VARIANTS.map((item) => (
                  <div key={item.variant} className={styles.specimenRow}>
                    <Text variant="label-caption" tone="muted">
                      {item.variant}
                    </Text>
                    <Text variant={item.variant} wrap="anywhere">
                      {stressMode ? item.stress : item.normal}
                    </Text>
                  </div>
                ))}
              </div>

              <div className={styles.narrowDemoBox}>
                <Card variant="subtle" padding="sm" title="Chống tràn mã dài">
                  <Text variant="body-sm" truncate>
                    truncate: {UNBREAKABLE_ID}
                  </Text>
                  <Text variant="body-sm" tone="brand" wrap="anywhere">
                    wrap=&quot;anywhere&quot;: {UNBREAKABLE_ID}
                  </Text>
                </Card>
              </div>
              {renderSectionAudit("ui/text")}
            </Card>

            {/* 2. Buttons */}
            <Card
              id="audit-section-button"
              as="section"
              title="2. Buttons (Button & Link Style)"
              subtitle="Toàn bộ biến thể bind --comp-button-*, hỗ trợ icon, loading, disabled và fullWidth."
            >
              <Stack direction="row" gap="inline" wrap align="center">
                <Button
                  variant="primary"
                  leftIcon={<DoorOpen size={16} aria-hidden="true" />}
                  onClick={() => setActionLog("Bấm Primary (Mở barie)")}
                >
                  {stressMode
                    ? "Xác nhận mở barie khẩn cấp cho làn xe ưu tiên số 01"
                    : "Mở barie"}
                </Button>
                <Button
                  variant="accent"
                  rightIcon={<ArrowRight size={16} aria-hidden="true" />}
                  onClick={() => setActionLog("Bấm Accent (Chế độ kiểm tra)")}
                >
                  {stressMode
                    ? "Chuyển sang chế độ kiểm tra an ninh tăng cường"
                    : "Chế độ kiểm tra"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setActionLog("Bấm Outline (Tác vụ phụ)")}
                >
                  Tác vụ phụ
                </Button>
                <Button
                  variant="danger"
                  leftIcon={<Lock size={16} aria-hidden="true" />}
                  onClick={() => setActionLog("Bấm Danger (Khóa cổng)")}
                >
                  Khóa cổng
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  loading={isLoadingDemo}
                  onClick={handleLoadingToggle}
                >
                  {isLoadingDemo ? "Đang gửi lệnh..." : "Thử Loading"}
                </Button>
                <Button variant="outline" disabled>
                  Disabled
                </Button>
              </Stack>

              <Stack direction="column" gap="stack-sm">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => setActionLog("Bấm nút fullWidth")}
                >
                  {stressMode
                    ? "Nút chiếm toàn bộ chiều rộng khung chứa với tiêu đề dài tiếng Việt có dấu"
                    : "Nút Full Width"}
                </Button>
              </Stack>
              {renderSectionAudit("ui/button")}
            </Card>

            {/* 3. Badges */}
            <Card
              id="audit-section-badge"
              as="section"
              title="3. Badges (Badge)"
              subtitle="6 biến thể trạng thái với dot indicator, icon và cắt gọn ellipsis khi nhãn quá dài."
            >
              <Stack direction="row" gap="inline" wrap align="center">
                <Badge variant="success" dot>
                  {stressMode
                    ? "Cho phép lưu thông tự động qua cổng an ninh chính"
                    : "Cho phép"}
                </Badge>
                <Badge variant="warning" dot>
                  {stressMode
                    ? "Chờ bảo vệ trực chốt xác minh biển số thủ công"
                    : "Chờ duyệt"}
                </Badge>
                <Badge
                  variant="danger"
                  icon={<ShieldAlert size={13} aria-hidden="true" />}
                >
                  Từ chối truy cập
                </Badge>
                <Badge variant="info" size="sm">
                  Khách đăng ký QR
                </Badge>
                <Badge
                  variant="brand"
                  icon={<ShieldCheck size={13} aria-hidden="true" />}
                >
                  Rural-Safe Core
                </Badge>
                <Badge variant="neutral" size="sm">
                  {stressMode ? UNBREAKABLE_ID : "148 lượt hôm nay"}
                </Badge>
              </Stack>
              {renderSectionAudit("ui/badge")}
            </Card>

            {/* 4. Inputs & Selects */}
            <Card
              id="audit-section-input"
              as="section"
              title="4. Inputs & Selects (Input, Select)"
              subtitle="Tự động gắn htmlFor, aria-invalid, aria-describedby cho nhãn, gợi ý và lỗi."
            >
              <div className={styles.formGrid}>
                <Input
                  label={
                    stressMode
                      ? "Biển số phương tiện hoặc mã thẻ định danh nội bộ khu đô thị"
                      : "Biển số kiểm tra"
                  }
                  hint="Định dạng chuẩn Việt Nam, ví dụ: 51H-829.41"
                  placeholder="Nhập biển số..."
                  value={plateValue}
                  onChange={(e) => setPlateValue(e.target.value)}
                />

                <Select
                  label="Cổng kiểm soát áp dụng"
                  hint="Áp dụng ngay cho camera nhận diện biển số"
                  value={gateValue}
                  onChange={(e) => setGateValue(e.target.value)}
                >
                  <option value="Cổng A — Làn vào 01">
                    Cổng A — Làn vào 01
                  </option>
                  <option value="Cổng A — Làn khách">Cổng A — Làn khách</option>
                  <option value="Cổng B — Xe máy">Cổng B — Xe máy</option>
                </Select>

                <Input
                  label="Trạng thái lỗi kiểm tra"
                  defaultValue={stressMode ? UNBREAKABLE_ID : "51H-INVALID"}
                  error={
                    stressMode
                      ? "Không tìm thấy thông tin đăng ký hợp lệ trên máy chủ xác thực SecurityGate hoặc thẻ RFID đã bị thu hồi."
                      : "Biển số chưa khớp định dạng hệ thống."
                  }
                />

                <Input
                  label="Mã thiết bị Edge Gateway (Disabled)"
                  value="EDGE-GATEWAY-01"
                  disabled
                />
              </div>
              {renderSectionAudit("ui/input")}
            </Card>

            {/* 5. Cards & Container Query */}
            <Card
              id="audit-section-card"
              as="section"
              title="5. Cards & @container Stacking"
              subtitle="Header tự động xếp dọc khi độ rộng Card <= 420px (thử ở khung 360px hoặc trong lưới hẹp bên dưới)."
            >
              <div className={styles.splitCardsGrid}>
                <Card
                  as="article"
                  accent="top-accent"
                  title={
                    stressMode
                      ? "Cảnh báo xác minh thủ công tại Làn xe vào số 01"
                      : "Cảnh báo Làn 01"
                  }
                  subtitle="Dùng @container query để tránh đụng nút headerAction"
                  headerAction={
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<AlertTriangle size={14} aria-hidden="true" />}
                      onClick={() => setActionLog("Xem chi tiết cảnh báo")}
                    >
                      Kiểm tra
                    </Button>
                  }
                  footer={
                    <Text variant="label-caption" tone="muted">
                      Cập nhật 5 giây trước • Độ tin cậy ALPR 71.2%
                    </Text>
                  }
                >
                  <Text variant="body-sm">
                    {stressMode
                      ? "Khi thu hẹp khung chứa xuống dưới 420px, nút thao tác ở header tự chuyển xuống dòng dưới và không bị tràn."
                      : "Header card tự thích ứng với độ rộng khung chứa."}
                  </Text>
                </Card>

                <Card
                  as="article"
                  variant="subtle"
                  accent="left-primary"
                  title="Trạng thái Edge Gateway"
                  subtitle="Thẻ nền subtle kèm thanh nhấn bên trái"
                  headerAction={
                    <Badge
                      variant="success"
                      size="sm"
                      icon={<CheckCircle2 size={12} aria-hidden="true" />}
                    >
                      Trực tuyến
                    </Badge>
                  }
                >
                  <Text variant="body-sm">
                    {stressMode
                      ? `Định danh nút mạng: ${UNBREAKABLE_ID}`
                      : "Camera ALPR + Radar mmWave đang hoạt động ổn định."}
                  </Text>
                </Card>
              </div>
              {renderSectionAudit("ui/card")}
            </Card>

            {/* 6. Tables */}
            <Card
              id="audit-section-table"
              as="section"
              title="6. Data Tables (Table & TableEmptyState)"
              subtitle="Vùng cuộn ngang độc lập (data-scroll-container) ngăn tràn viewport trên Mobile/Tablet."
            >
              <Table
                ariaLabel="Nhật ký kiểm soát cổng an ninh 7 cột"
                minWidth="720px"
              >
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Mã phiên</TableHeaderCell>
                    <TableHeaderCell>Thời gian</TableHeaderCell>
                    <TableHeaderCell>Biển số</TableHeaderCell>
                    <TableHeaderCell>Làn cổng</TableHeaderCell>
                    <TableHeaderCell>Người điều khiển</TableHeaderCell>
                    <TableHeaderCell>Phương thức</TableHeaderCell>
                    <TableHeaderCell align="right">Độ tin cậy</TableHeaderCell>
                    <TableHeaderCell>Trạng thái</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {LOG_ROWS.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.id}</TableCell>
                      <TableCell>{row.time}</TableCell>
                      <TableCell>
                        <span className={styles.plateCode}>{row.plate}</span>
                      </TableCell>
                      <TableCell>{row.gate}</TableCell>
                      <TableCell>
                        {stressMode
                          ? `${row.driver} — Ghi chú kiểm tra bổ sung tại chốt bảo vệ`
                          : row.driver}
                      </TableCell>
                      <TableCell>{row.method}</TableCell>
                      <TableCell align="right">{row.confidence}</TableCell>
                      <TableCell>
                        <Badge variant={row.variant} size="sm">
                          {row.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Table ariaLabel="Bảng trạng thái rỗng">
                <TableHead>
                  <TableRow>
                    <TableHeaderCell>Biển số</TableHeaderCell>
                    <TableHeaderCell>Cổng</TableHeaderCell>
                    <TableHeaderCell>Trạng thái</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableEmptyState
                    colSpan={3}
                    title="Chưa có lượt phương tiện nào phù hợp"
                    description="Thử thay đổi bộ lọc thời gian hoặc chọn cổng khác để xem dữ liệu."
                  />
                </TableBody>
              </Table>
              {renderSectionAudit("ui/table")}
            </Card>

            {/* 7. Layout Primitives */}
            <Card
              id="audit-section-layout"
              as="section"
              title="7. Layout Primitives (Stack & Container)"
              subtitle="Khóa khoảng cách theo semantic spacings và luôn đặt min-width: 0 chống phình flex."
            >
              <div className={styles.layoutPreviewStrip}>
                <Container size="narrow">
                  <Stack direction="column" gap="stack-sm">
                    <Text variant="label-base">
                      Container size=&quot;narrow&quot; (max-width: 680px) + Stack
                      gap=&quot;stack-sm&quot;
                    </Text>
                    <Stack direction="row" gap="inline" wrap align="center">
                      <Badge variant="brand">inline gap</Badge>
                      <Badge variant="neutral">flex-wrap</Badge>
                      <Badge variant="info">min-width: 0</Badge>
                    </Stack>
                  </Stack>
                </Container>
              </div>
              {renderSectionAudit("ui/layout")}
            </Card>

            {/* 8. Brand Graphics & Halftone Texture Patterns */}
            <Card
              id="audit-section-graphics-textures"
              as="section"
              title="8. Brand Graphics & Halftone Texture Patterns"
              subtitle="Cách ghép 9 feature-*.svg với .surface-texture-halftone (tự đổi Light/Dark) và các component @repo/ui."
            >
              {/* Pattern A: Hero Banner with adaptive .surface-texture-halftone */}
              <div className={`${styles.mediaHeroBanner} surface-texture-halftone`}>
                <div className={styles.mediaHeroBody}>
                  <div>
                    <Badge variant="brand" size="sm">
                      .surface-texture-halftone
                    </Badge>
                  </div>
                  <Text as="h3" variant="heading-h2">
                    {stressMode
                      ? "Cổng điều hành bản đồ an ninh trật tự địa bàn đa khu vực"
                      : "Bản đồ giám sát điểm trực & định vị sự cố"}
                  </Text>
                  <Text variant="body-sm" tone="muted">
                    {stressMode
                      ? "Kết hợp nền chấm lưới tự thích ứng Light/Dark cùng minh họa vector sắc nét để làm nổi bật khu vực Hero và thẻ giới thiệu nghiệp vụ."
                      : "Mẫu Hero dùng nền .surface-texture-halftone kết hợp feature-map-search.svg."}
                  </Text>
                  <Stack direction="row" gap="inline" wrap>
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<ShieldCheck size={14} aria-hidden="true" />}
                      onClick={() => setActionLog("Mở bản đồ giám sát địa bàn")}
                    >
                      Mở bản đồ trực
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActionLog("Xem hướng dẫn tích hợp Hero")}
                    >
                      Tài liệu pattern
                    </Button>
                  </Stack>
                </div>

                <div className={styles.mediaHeroArtwork}>
                  <Image
                    src="/illustrations/feature-map-search.svg"
                    width={512}
                    height={512}
                    alt="Minh họa tra cứu bản đồ & định vị"
                    unoptimized
                    className={styles.featureMediaImg}
                  />
                </div>
              </div>

              {/* Pattern B: High-Emphasis Brand Banner with .surface-texture-halftone--brand */}
              <div
                className={`${styles.brandTextureBanner} surface-texture-halftone--brand`}
              >
                <div className={styles.brandTextureLead}>
                  <div className={styles.brandTextureThumb}>
                    <Image
                      src="/illustrations/feature-emergency-alert.svg"
                      width={512}
                      height={512}
                      alt="Minh họa cảnh báo sự cố khẩn cấp"
                      unoptimized
                      className={styles.featureMediaImg}
                    />
                  </div>
                  <div className={styles.brandTextureCopy}>
                    <div>
                      <Badge variant="warning" size="sm">
                        .surface-texture-halftone--brand
                      </Badge>
                    </div>
                    <h3 className={`type-heading-h3 ${styles.brandBannerText}`}>
                      {stressMode
                        ? "Kích hoạt quy trình ứng phó khẩn cấp toàn tuyến ngay lập tức"
                        : "Cảnh báo khẩn cấp toàn tuyến"}
                    </h3>
                    <p className={`type-body-sm ${styles.brandBannerText}`}>
                      Dùng trên nền --brand-primary với chữ --text-on-brand và nút
                      accent cho banner ưu tiên cao.
                    </p>
                  </div>
                </div>

                <Button
                  variant="accent"
                  size="sm"
                  leftIcon={<AlertTriangle size={14} aria-hidden="true" />}
                  onClick={() => setActionLog("Kích hoạt cảnh báo toàn tuyến")}
                >
                  Kích hoạt báo động
                </Button>
              </div>

              {/* Pattern C: 6 Feature Module Cards Grid */}
              <div className={styles.featureCardsGrid}>
                {FEATURE_MODULE_CARDS.map((item) => (
                  <Card key={item.id} as="article" padding="sm">
                    <div className={styles.featureCardTop}>
                      <div className={styles.featureCardThumbWrap}>
                        <Image
                          src={item.src}
                          width={512}
                          height={512}
                          alt={item.title}
                          unoptimized
                          className={styles.featureMediaImg}
                        />
                      </div>
                      <div className={styles.featureCardHeadText}>
                        <div>
                          <Badge variant={item.badgeVariant} size="sm">
                            {item.badge}
                          </Badge>
                        </div>
                        <Text variant="label-base">
                          {stressMode ? item.stressTitle : item.title}
                        </Text>
                      </div>
                    </div>
                    <Text variant="body-sm" tone="muted">
                      {stressMode ? item.stressDescription : item.description}
                    </Text>
                    <div>
                      <Button
                        variant="outline"
                        size="sm"
                        rightIcon={<ArrowRight size={14} aria-hidden="true" />}
                        onClick={() => setActionLog(`Chọn module: ${item.title}`)}
                      >
                        {item.actionLabel}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              {/* Pattern D: Inline Notification Strip */}
              <Card
                as="article"
                variant="subtle"
                accent="left-accent"
                padding="sm"
              >
                <div className={styles.notificationStrip}>
                  <div className={styles.notificationLead}>
                    <div className={styles.notificationThumb}>
                      <Image
                        src="/illustrations/feature-notification-bell.svg"
                        width={512}
                        height={512}
                        alt="Minh họa thông báo thời gian thực"
                        unoptimized
                        className={styles.featureMediaImg}
                      />
                    </div>
                    <div className={styles.brandTextureCopy}>
                      <div>
                        <Badge variant="warning" size="sm">
                          Thông báo mới
                        </Badge>
                      </div>
                      <Text variant="label-base">
                        {stressMode
                          ? "Có 3 cảnh báo cần duyệt ở Cổng A và Cổng B trong 5 phút vừa qua"
                          : "Có 3 sự kiện chờ trực ban xác nhận"}
                      </Text>
                      <Text variant="body-sm" tone="muted">
                        Dải thông báo kết hợp Card subtle + accent=&quot;left-accent&quot;
                        và feature-notification-bell.svg.
                      </Text>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setActionLog("Mở hộp thư thông báo")}
                  >
                    Xem tất cả
                  </Button>
                </div>
              </Card>
            </Card>

            {/* 9. Web Domain & Extra Components */}
            {remainingReports.length > 0 && (
              <Card
                id="audit-section-web"
                as="section"
                title="9. Web Domain Components (apps/web/src/components)"
                subtitle="Bảng kiểm tra token (TC1–TC4) cho các CSS Module thuộc domain của web."
              >
                <div className={styles.auditPanelList}>
                  {remainingReports.map((report) => (
                    <TokenAuditPanel
                      key={report.id}
                      report={report}
                      isOpen={Boolean(openPanels[report.id])}
                      onToggle={() => toggleAuditPanel(report.id)}
                    />
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>

      <BrandFooter />
    </div>
  );
}
