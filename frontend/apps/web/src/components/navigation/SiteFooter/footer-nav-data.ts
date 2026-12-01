export interface FooterNavLink {
  label: string;
  href: string;
}

export interface FooterNavColumn {
  id: string;
  title: string;
  links: ReadonlyArray<FooterNavLink>;
}

export const FOOTER_NAV_COLUMNS: ReadonlyArray<FooterNavColumn> = [
  {
    id: "he-thong-van-hanh",
    title: "Hệ thống & Vận hành",
    links: [
      { label: "Giám sát cổng", href: "/#giam-sat-cong" },
      { label: "Tuần tra & Ca trực", href: "/#lich-truc" },
      { label: "Phản ánh & Sự cố", href: "/#canh-bao-khan" },
      { label: "Nhân sự & Phân công", href: "/#diem-danh-ca" },
      { label: "Báo cáo & Thống kê", href: "/#tong-quan-tuan" },
      { label: "Biên bản bàn giao", href: "/#ban-giao-ca" },
    ],
  },
  {
    id: "tai-nguyen-he-thiet-ke",
    title: "Tài nguyên & Thiết kế",
    links: [
      { label: "Trang chủ cổng", href: "/" },
      { label: "Design Tokens", href: "/dev/tokens" },
      { label: "UI Components", href: "/dev/components" },
      { label: "Kiểm tra Token", href: "/dev/components#token-audit" },
      { label: "Tài liệu vận hành", href: "/#tai-lieu-van-hanh" },
      { label: "Trang báo lỗi mẫu", href: "/khong-ton-tai" },
    ],
  },
  {
    id: "ho-tro-phap-ly",
    title: "Hỗ trợ & Pháp lý",
    links: [
      { label: "Trung tâm hỗ trợ", href: "/#tai-lieu-van-hanh" },
      { label: "Đường dây nóng 24/7", href: "/#lien-lac-khan" },
      { label: "Quy chế trực chốt", href: "/#quy-tac-gio" },
      { label: "Chính sách bảo mật", href: "/#tai-khoan-vai-tro" },
      { label: "Điều khoản sử dụng", href: "/#nhat-ky-truy-cap" },
      { label: "Liên hệ UBND xã", href: "/#bao-cao-ubnd" },
    ],
  },
];

