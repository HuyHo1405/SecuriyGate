import type { BadgeVariant } from "@repo/ui";

export interface HeaderNavLink {
  label: string;
  href: string;
  badge?: string;
}

export interface HeaderNavGroup {
  id: string;
  title: string;
  columns: [HeaderNavLink[], HeaderNavLink[]];
}

export interface HeaderFeaturedCard {
  eyebrow: string;
  eyebrowVariant: BadgeVariant;
  title: string;
  description: string;
  illustration: string;
  illustrationAlt: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface HeaderNavSection {
  id: string;
  label: string;
  summary: string;
  groups: [HeaderNavGroup, HeaderNavGroup];
  featured: HeaderFeaturedCard;
}

export interface HeaderNotificationItem {
  id: string;
  title: string;
  time: string;
  category: string;
  variant: BadgeVariant;
  unread: boolean;
  href: string;
}

export interface HeaderTickerItem {
  id: string;
  title: string;
  href: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export const HEADER_TICKER_ITEMS: ReadonlyArray<HeaderTickerItem> = [
  {
    id: "ticker-1",
    title: "Tăng cường kiểm soát xe ra vào chốt Đông Xuyên khung giờ cao điểm",
    href: "/#giam-sat-cong",
  },
  {
    id: "ticker-2",
    title: "Hướng dẫn quét mã QR cư dân và cấp thẻ ra vào tạm tại cổng chính",
    href: "/#quet-qr",
  },
  {
    id: "ticker-3",
    title: "Tiếp nhận phản ánh khẩn & định vị hiện trường kết nối đội tuần tra 24/7",
    href: "/#canh-bao-khan",
  },
  {
    id: "ticker-4",
    title: "Chuẩn hóa biên bản bàn giao ca số hóa giữa dân quân và công an xã",
    href: "/#ban-giao-ca",
  },
  {
    id: "ticker-5",
    title: "Cập nhật hệ thống Design Tokens 3 tầng & Component Workbench Rural-Safe",
    href: "/dev/components",
  },
];

export const HEADER_ROUTE_LABELS: Record<string, string> = {
  dev: "Công cụ Dev",
  components: "Thành phần UI",
  tokens: "Design Tokens",
  "bai-viet": "Tin tức & Bài viết",
  "giam-sat-cong": "Giám sát cổng",
  "tuan-tra": "Tuần tra & Ca trực",
  "phan-anh": "Phản ánh & Sự cố",
  "nhan-su": "Nhân sự & Phân công",
  "bao-cao": "Báo cáo & Thống kê",
  "tai-lieu": "Hệ thống & Tài liệu",
};

function formatFallbackSegmentLabel(segment: string): string {
  const decoded = decodeURIComponent(segment).replace(/[-_]+/g, " ").trim();
  if (!decoded) return segment;
  return decoded.charAt(0).toUpperCase() + decoded.slice(1);
}

export function buildBreadcrumbsFromPathname(
  pathname: string
): BreadcrumbItem[] {
  const cleanPath = pathname.split(/[?#]/)[0] || "/";
  const segments = cleanPath.split("/").filter(Boolean);

  if (segments.length === 0) {
    return [{ label: "Trang chủ" }];
  }

  const items: BreadcrumbItem[] = [{ label: "Trang chủ", href: "/" }];
  let currentPath = "";

  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;
    const isLast = index === segments.length - 1;
    const label =
      HEADER_ROUTE_LABELS[segment] ?? formatFallbackSegmentLabel(segment);

    items.push(isLast ? { label } : { label, href: currentPath });
  });

  return items;
}

export const HEADER_NAV_ITEMS: ReadonlyArray<HeaderNavSection> = [
  {
    id: "giam-sat-cong",
    label: "Giám sát cổng",
    summary: "Kiểm soát ra vào phương tiện, khách vãng lai và điểm chốt toàn xã.",
    groups: [
      {
        id: "cong-kiem-soat",
        title: "Cổng & Điểm chốt",
        columns: [
          [
            { label: "Bản đồ chốt", href: "/#giam-sat-cong", badge: "Live" },
            { label: "Nhật ký ra vào", href: "/#nhat-ky-xe" },
            { label: "Khách vãng lai", href: "/#khach-vang-lai" },
            { label: "Thanh chắn cổng", href: "/#thanh-chan" },
          ],
          [
            { label: "Xe ưu tiên", href: "/#xe-uu-tien" },
            { label: "Theo dõi biển số", href: "/#canh-bao-bien-so" },
            { label: "Mở chốt khẩn", href: "/#mo-chot-khan" },
            { label: "Thiết bị cổng", href: "/#thiet-bi-cong" },
          ],
        ],
      },
      {
        id: "tich-hop-hien-truong",
        title: "Giám sát hiện trường",
        columns: [
          [
            { label: "Quét QR cư dân", href: "/#quet-qr" },
            { label: "Camera chốt chính", href: "/#camera-chot" },
            { label: "Tra cứu hộ khẩu", href: "/#tra-cuu-ho" },
            { label: "Thẻ ra vào tạm", href: "/#the-tam" },
          ],
          [
            { label: "Điểm trọng yếu", href: "/#diem-nong" },
            { label: "Đóng mở theo giờ", href: "/#quy-tac-gio" },
            { label: "Đồng bộ ngoại tuyến", href: "/#dong-bo" },
            { label: "Hướng dẫn trực", href: "/dev/components" },
          ],
        ],
      },
    ],
    featured: {
      eyebrow: "Cập nhật tuyến xã",
      eyebrowVariant: "brand",
      title: "Tra cứu chốt trực thời gian thực",
      description:
        "Theo dõi barie, lưu lượng xe và vị trí tổ tuần tra trên một bản đồ hợp nhất.",
      illustration: "/illustrations/feature-map-search.svg",
      illustrationAlt: "Minh họa tra cứu bản đồ chốt an ninh Rural-Safe",
      ctaLabel: "Xem sơ đồ trực",
      ctaHref: "/#giam-sat-cong",
    },
  },
  {
    id: "tuan-tra-ca-truc",
    label: "Tuần tra & Ca trực",
    summary: "Phân ca tuần tra 24/7, điểm check-in GPS và biên bản bàn giao ca.",
    groups: [
      {
        id: "dieu-phoi-ca",
        title: "Lịch trực & Lộ trình",
        columns: [
          [
            { label: "Lịch trực tuần", href: "/#lich-truc", badge: "Mới" },
            { label: "Tuyến tuần tra đêm", href: "/#tuyen-dem" },
            { label: "Điểm check-in QR", href: "/#diem-quet" },
            { label: "Phân bổ 3 kíp", href: "/#phan-bo-ca" },
          ],
          [
            { label: "Đổi ca trực thay", href: "/#doi-ca" },
            { label: "Tăng cường lễ hội", href: "/#tang-cuong" },
            { label: "Nhật ký kiểm tra", href: "/#dung-kiem-tra" },
            { label: "Cảnh báo trễ tuyến", href: "/#tre-lo-trinh" },
          ],
        ],
      },
      {
        id: "ban-giao-ca",
        title: "Giao ban & Thiết bị",
        columns: [
          [
            { label: "Biên bản bàn giao", href: "/#ban-giao-ca" },
            { label: "Kiểm kê bộ đàm", href: "/#kiem-ke-bo-dam" },
            { label: "Sự vụ tồn ca sau", href: "/#su-vu-ton" },
            { label: "Ký duyệt tổ trưởng", href: "/#xac-nhan-to-truong" },
          ],
          [
            { label: "Checklist trước ca", href: "/#checklist-truoc-ca" },
            { label: "Sổ tay tình huống", href: "/#so-tay-xu-ly" },
            { label: "Mẫu báo cáo đêm", href: "/#bao-cao-ca-dem" },
            { label: "Thành phần UI", href: "/dev/components" },
          ],
        ],
      },
    ],
    featured: {
      eyebrow: "Lịch trực thông minh",
      eyebrowVariant: "info",
      title: "Điều phối lịch trực & bàn giao số",
      description:
        "Giảm sai sót giao ca giữa dân quân và công an xã nhờ biên bản số hóa theo chốt.",
      illustration: "/illustrations/feature-patrol-schedule.svg",
      illustrationAlt: "Minh họa lịch trực và điều phối tuần tra Rural-Safe",
      ctaLabel: "Mở bảng phân ca",
      ctaHref: "/#lich-truc",
    },
  },
  {
    id: "phan-anh-su-co",
    label: "Phản ánh & Sự cố",
    summary: "Tiếp nhận tin báo khẩn từ người dân, hiện trường và điều phối xử lý.",
    groups: [
      {
        id: "tiep-nhan-khan",
        title: "Tiếp nhận & Điều phối",
        columns: [
          [
            { label: "Cảnh báo khẩn", href: "/#canh-bao-khan", badge: "SOS" },
            { label: "Tin báo từ dân", href: "/#tin-bao-dan" },
            { label: "Mức độ ưu tiên", href: "/#phan-loai-su-co" },
            { label: "Tổ phản ứng nhanh", href: "/#phan-ung-nhanh" },
          ],
          [
            { label: "Ảnh & tọa độ GPS", href: "/#anh-hien-truong" },
            { label: "Theo dõi SLA", href: "/#sla-xu-ly" },
            { label: "Báo tin đa kênh", href: "/#thong-bao-da-kenh" },
            { label: "Trực ban xã", href: "/#truc-ban-xa" },
          ],
        ],
      },
      {
        id: "ho-so-su-vu",
        title: "Quy trình & Kết quả",
        columns: [
          [
            { label: "Biên bản vụ việc", href: "/#bien-ban-vu-viec" },
            { label: "Phản hồi cho dân", href: "/#phan-hoi-dan" },
            { label: "Lịch sử theo cụm", href: "/#tai-dien-cum" },
            { label: "Kho chứng cứ", href: "/#kho-chung-cu" },
          ],
          [
            { label: "Kịch bản PCCC", href: "/#dien-tap-pccc" },
            { label: "Liên lạc khẩn cấp", href: "/#lien-lac-khan" },
            { label: "Báo tin di động", href: "/#mobile-report" },
            { label: "Danh mục thông báo", href: "/#thong-bao" },
          ],
        ],
      },
    ],
    featured: {
      eyebrow: "Phản ứng nhanh",
      eyebrowVariant: "danger",
      title: "Tiếp nhận tin báo & cảnh báo khẩn",
      description:
        "Đồng bộ tọa độ GPS, ảnh hiện trường và mức khẩn cấp về trung tâm trong vài giây.",
      illustration: "/illustrations/feature-emergency-alert.svg",
      illustrationAlt: "Minh họa cảnh báo khẩn cấp và phản ánh sự cố Rural-Safe",
      ctaLabel: "Xem trung tâm sự cố",
      ctaHref: "/#canh-bao-khan",
    },
  },
  {
    id: "nhan-su-phan-cong",
    label: "Nhân sự & Phân công",
    summary: "Quản lý lực lượng an ninh cơ sở, điểm danh ca và hồ sơ nhiệm vụ.",
    groups: [
      {
        id: "luc-luong-co-so",
        title: "Tổ đội & Quân số",
        columns: [
          [
            { label: "Danh bạ tổ đội", href: "/#danh-ba-to" },
            { label: "Điểm danh đầu ca", href: "/#diem-danh-ca", badge: "Mới" },
            { label: "Phân công chốt", href: "/#phan-cong-chot" },
            { label: "Đánh giá nhiệm vụ", href: "/#danh-gia-nhiem-vu" },
          ],
          [
            { label: "Tập huấn nghiệp vụ", href: "/#tap-huan" },
            { label: "Nghỉ phép & bù ca", href: "/#nghi-phep" },
            { label: "Khen thưởng thôn", href: "/#khen-thuong" },
            { label: "Thẻ công tác", href: "/#the-cong-tac" },
          ],
        ],
      },
      {
        id: "phoi-hop-lien-nganh",
        title: "Phối hợp & Phân quyền",
        columns: [
          [
            { label: "Quyền trực ban", href: "/#phan-quyen" },
            { label: "Điều động liên thôn", href: "/#dieu-dong" },
            { label: "Họp giao ban tháng", href: "/#giao-ban-thang" },
            { label: "Bàn giao nhân sự", href: "/#ban-giao-nhan-su" },
          ],
          [
            { label: "Nhật ký thành viên", href: "/#nhat-ky-thanh-vien" },
            { label: "Cộng tác viên mới", href: "/#cong-tac-vien" },
            { label: "Tổng hợp giờ trực", href: "/#tong-hop-gio-truc" },
            { label: "Kiểm thử UI", href: "/dev/components" },
          ],
        ],
      },
    ],
    featured: {
      eyebrow: "Quản trị tổ đội",
      eyebrowVariant: "success",
      title: "Điểm danh & phân bổ ca minh bạch",
      description:
        "Kiểm duyệt quân số sẵn sàng theo từng chốt trực và lịch tập huấn nghiệp vụ.",
      illustration: "/illustrations/feature-attendance-checklist.svg",
      illustrationAlt: "Minh họa điểm danh và kiểm duyệt nhân sự Rural-Safe",
      ctaLabel: "Quản lý quân số",
      ctaHref: "/#diem-danh-ca",
    },
  },
  {
    id: "bao-cao-thong-ke",
    label: "Báo cáo & Thống kê",
    summary: "Phân tích xu hướng an ninh trật tự, lưu lượng cổng và hiệu suất xử lý.",
    groups: [
      {
        id: "chi-so-van-hanh",
        title: "Chỉ số & Xu hướng",
        columns: [
          [
            { label: "Tổng quan tuần", href: "/#tong-quan-tuan" },
            { label: "Lưu lượng theo giờ", href: "/#luu-luong-gio" },
            { label: "Bản đồ nhiệt sự vụ", href: "/#ban-do-nhiet" },
            { label: "Tỉ lệ đúng hạn", href: "/#ti-le-dung-han" },
          ],
          [
            { label: "So sánh các thôn", href: "/#so-sanh-thon" },
            { label: "Nhóm phản ánh", href: "/#nhom-phan-anh" },
            { label: "Chuyên cần ca tuần", href: "/#chuyen-can-ca" },
            { label: "Xuất biểu đồ", href: "/#xuat-bieu-do" },
          ],
        ],
      },
      {
        id: "tong-hop-dinh-ky",
        title: "Báo cáo UBND & Công an",
        columns: [
          [
            { label: "Giao ban UBND", href: "/#bao-cao-ubnd", badge: "PDF" },
            { label: "Vi phạm trật tự", href: "/#vi-pham-trat-tu" },
            { label: "Kiểm toán dữ liệu", href: "/#kiem-toan" },
            { label: "Lịch gửi tự động", href: "/#gui-tu-dong" },
          ],
          [
            { label: "Nông thôn mới", href: "/#nong-thon-moi" },
            { label: "Thiết bị định kỳ", href: "/#thiet-bi-dinh-ky" },
            { label: "Lưu trữ theo năm", href: "/#luu-tru-nam" },
            { label: "Hệ màu biểu đồ", href: "/dev/tokens" },
          ],
        ],
      },
    ],
    featured: {
      eyebrow: "Phân tích dữ liệu",
      eyebrowVariant: "brand",
      title: "Báo cáo điều hành theo thời gian thực",
      description:
        "Tổng hợp lưu lượng cổng, tốc độ xử lý sự cố và chuyên cần tuần tra phục vụ giao ban.",
      illustration: "/illustrations/feature-analytics-chart.svg",
      illustrationAlt: "Minh họa phân tích số liệu và báo cáo Rural-Safe",
      ctaLabel: "Xem bảng thống kê",
      ctaHref: "/#tong-quan-tuan",
    },
  },
  {
    id: "he-thong-tai-lieu",
    label: "Hệ thống & Tài liệu",
    summary: "Cấu hình cổng, Design System, kiểm tra token và tài liệu vận hành.",
    groups: [
      {
        id: "cau-hinh-cong",
        title: "Quản trị hệ thống",
        columns: [
          [
            { label: "Cấu hình cảm biến", href: "/#cau-hinh-chot" },
            { label: "Tài khoản & vai trò", href: "/#tai-khoan-vai-tro" },
            { label: "Nhật ký truy cập", href: "/#nhat-ky-truy-cap" },
            { label: "Sao lưu dữ liệu", href: "/#sao-luu" },
          ],
          [
            { label: "Kết nối di động", href: "/#ket-noi-mobile" },
            { label: "Ngưỡng cảnh báo", href: "/#nguong-canh-bao" },
            { label: "Thông báo hệ thống", href: "/#thong-bao-he-thong" },
            { label: "Trạng thái dịch vụ", href: "/#trang-thai-dich-vu" },
          ],
        ],
      },
      {
        id: "tai-lieu-ky-thuat",
        title: "Design System & Dev",
        columns: [
          [
            { label: "Tokens Explorer", href: "/dev/tokens", badge: "Core" },
            { label: "UI Workbench", href: "/dev/components" },
            { label: "Token Audit", href: "/dev/components#token-audit" },
            { label: "Hệ lưới 12 cột", href: "/dev/tokens" },
          ],
          [
            { label: "Bộ 9 minh họa", href: "/dev/tokens" },
            { label: "Texture halftone", href: "/dev/tokens" },
            { label: "Trang lỗi 404", href: "/khong-ton-tai" },
            { label: "Tài liệu vận hành", href: "/#tai-lieu-van-hanh" },
          ],
        ],
      },
    ],
    featured: {
      eyebrow: "Kiến trúc & Quy chuẩn",
      eyebrowVariant: "info",
      title: "Quy chuẩn giao diện & tài liệu kỹ thuật",
      description:
        "Khám phá Design Tokens 3 tầng, Component Workbench và bộ kiểm thử Rural-Safe.",
      illustration: "/illustrations/feature-workflow-timeline.svg",
      illustrationAlt: "Minh họa quy trình và tài liệu hệ thống Rural-Safe",
      ctaLabel: "Mở UI Workbench",
      ctaHref: "/dev/components",
    },
  },
];

export const HEADER_NOTIFICATIONS: ReadonlyArray<HeaderNotificationItem> = [
  {
    id: "notif-1",
    title: "Cổng Đông Xuyên ghi nhận xe lạ dừng quá 10 phút",
    time: "3 phút trước",
    category: "Cổng trực",
    variant: "warning",
    unread: true,
    href: "/#canh-bao-khan",
  },
  {
    id: "notif-2",
    title: "Tổ tuần tra số 2 đã hoàn tất check-in điểm Chợ Mới",
    time: "18 phút trước",
    category: "Tuần tra",
    variant: "success",
    unread: true,
    href: "/#lich-truc",
  },
  {
    id: "notif-3",
    title: "Biên bản bàn giao ca chiều đã được tổ trưởng xác nhận",
    time: "1 giờ trước",
    category: "Bàn giao",
    variant: "info",
    unread: false,
    href: "/#ban-giao-ca",
  },
];
