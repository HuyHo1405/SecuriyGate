export interface PortalBannerSlide {
  id: string;
  image: string;
  alt: string;
  href?: string;
}

export interface PortalArticle {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  href: string;
  illustration: string;
  illustrationAlt: string;
}

export type PortalCategoryIconKey =
  | "news"
  | "campaign"
  | "community"
  | "security"
  | "party"
  | "digital";

export interface PortalCategoryTile {
  id: string;
  name: string;
  iconKey: PortalCategoryIconKey;
  href: string;
}

export interface PortalPhotoItem {
  id: string;
  caption: string;
  date: string;
  href: string;
  illustration: string;
  illustrationAlt: string;
}

export interface PortalVideoItem {
  id: string;
  title: string;
  date: string;
  duration: string;
  href: string;
  illustration: string;
  illustrationAlt: string;
}

export interface SidebarWidgetItem {
  id: string;
  title: string;
  date?: string;
  href: string;
  thumbnail?: string;
  thumbnailAlt?: string;
}

export type TTHCBannerIconKey = "list" | "decision" | "feedback";

export interface TTHCBannerItem {
  id: string;
  label: string;
  iconKey: TTHCBannerIconKey;
  href: string;
}

export interface LinkBankAgency {
  id: string;
  name: string;
  href: string;
}

export interface LinkBankTab {
  id: string;
  label: string;
  agencies: ReadonlyArray<LinkBankAgency>;
}

export const PORTAL_BANNER_SLIDES: ReadonlyArray<PortalBannerSlide> = [
  {
    id: "slide-cong-thong-tin",
    image: "/banners/banner-commune-gate.jpg",
    alt: "Cổng chào và chốt kiểm soát an ninh thông minh Rural-Safe tại cửa ngõ xã",
    href: "/#giam-sat-cong",
  },
  {
    id: "slide-tuan-tra-so",
    image: "/banners/banner-night-patrol.jpg",
    alt: "Tổ tuần tra an ninh cơ sở đi tuần trên tuyến đường nông thôn vào buổi tối",
    href: "/#lich-truc",
  },
  {
    id: "slide-phan-anh-cong-dan",
    image: "/banners/banner-digital-portal.jpg",
    alt: "Không gian tiếp nhận thủ tục hành chính và dịch vụ công số tại trung tâm xã",
    href: "/#tthc-tien-ich",
  },
];

export const PORTAL_FEATURED_ARTICLE: PortalArticle = {
  id: "art-1",
  title:
    "Xã triển khai đồng bộ hệ thống giám sát cổng chốt Đông Xuyên và quét mã QR cư dân toàn địa bàn",
  excerpt:
    "UBND xã phối hợp Công an xã vận hành thử nghiệm 6 chốt trực liên thôn kết nối bảng điều hành tập trung, rút ngắn 45% thời gian xác minh phương tiện ra vào khung giờ cao điểm.",
  category: "An ninh trật tự",
  date: "30/11/2026",
  href: "/bai-viet/giam-sat-cong-chot-dong-xuyen-quet-qr",
  illustration: "/portal/portal-checkpoint-booth.jpg",
  illustrationAlt: "Chốt kiểm soát an ninh thông minh và thanh chắn cổng Rural-Safe",
};

export const PORTAL_SECONDARY_ARTICLES: ReadonlyArray<PortalArticle> = [
  {
    id: "art-2",
    title: "Hội nghị giao ban công tác tuần tra đêm và bàn giao ca số giữa dân quân các ấp",
    excerpt: "Đánh giá hiệu quả mô hình nhật ký trực tuyến và kế hoạch trực cao điểm cuối năm.",
    category: "Tuần tra & Ca trực",
    date: "26/11/2026",
    href: "/bai-viet/giao-ban-tuan-tra-dem-ban-giao-ca-so",
    illustration: "/portal/portal-patrol-officers.jpg",
    illustrationAlt: "Lực lượng tuần tra an ninh cơ sở thực hiện nhiệm vụ buổi tối",
  },
  {
    id: "art-3",
    title: "Tập huấn kỹ năng tiếp nhận tin báo khẩn qua ứng dụng di động cho tổ an ninh cơ sở",
    excerpt: "Hướng dẫn quy trình xác minh tọa độ GPS và điều phối tổ phản ứng nhanh.",
    category: "Phản ánh & Sự cố",
    date: "25/11/2026",
    href: "/bai-viet/tap-huan-tiep-nhan-tin-bao-khan",
    illustration: "/portal/portal-service-counter.jpg",
    illustrationAlt: "Cán bộ xã hướng dẫn người dân sử dụng dịch vụ số tại quầy tiếp nhận",
  },
  {
    id: "art-4",
    title: "Công khai danh mục 12 thủ tục hành chính cấp xã giải quyết trong ngày qua cổng dịch vụ",
    excerpt: "Người dân có thể tra cứu biểu mẫu, lệ phí và theo dõi tiến độ trực tuyến.",
    category: "Chuyển đổi số",
    date: "24/11/2026",
    href: "/bai-viet/cong-khai-12-thu-tuc-hanh-chinh-cap-xa",
    illustration: "/portal/portal-civic-courtyard.jpg",
    illustrationAlt: "Khuôn viên trung tâm hành chính công cấp xã khang trang",
  },
];

export const PORTAL_CATEGORY_TILES: ReadonlyArray<PortalCategoryTile> = [
  {
    id: "cat-tin-tuc",
    name: "Tin tức sự kiện",
    iconKey: "news",
    href: "/#tin-moi-cap-nhat",
  },
  {
    id: "cat-tuyen-truyen",
    name: "Tuyên truyền",
    iconKey: "campaign",
    href: "/#thong-bao-thu-moi",
  },
  {
    id: "cat-mat-tran",
    name: "Mặt trận đoàn thể",
    iconKey: "community",
    href: "/#anh-hoat-dong",
  },
  {
    id: "cat-an-ninh",
    name: "An ninh trật tự",
    iconKey: "security",
    href: "/#giam-sat-cong",
  },
  {
    id: "cat-xay-dung-dang",
    name: "Xây dựng Đảng",
    iconKey: "party",
    href: "/#van-ban-moi",
  },
  {
    id: "cat-chuyen-doi-so",
    name: "Chuyển đổi số",
    iconKey: "digital",
    href: "/dev/components",
  },
];

export const PORTAL_PHOTOS: ReadonlyArray<PortalPhotoItem> = [
  {
    id: "photo-1",
    caption: "Kiểm tra thiết bị quét QR tại chốt Đông Xuyên",
    date: "29/11/2026",
    href: "/#giam-sat-cong",
    illustration: "/portal/portal-checkpoint-booth.jpg",
    illustrationAlt: "Ảnh hoạt động kiểm tra điểm chốt an ninh xã",
  },
  {
    id: "photo-2",
    caption: "Giao ban phân ca tuần tra đêm khu vực chợ mới",
    date: "27/11/2026",
    href: "/#lich-truc",
    illustration: "/portal/portal-patrol-officers.jpg",
    illustrationAlt: "Ảnh hoạt động giao ban phân ca tuần tra",
  },
  {
    id: "photo-3",
    caption: "Hướng dẫn người dân gửi phản ánh qua điện thoại",
    date: "24/11/2026",
    href: "/#canh-bao-khan",
    illustration: "/portal/portal-service-counter.jpg",
    illustrationAlt: "Ảnh hoạt động hỗ trợ người dân gửi phản ánh trực tuyến",
  },
  {
    id: "photo-4",
    caption: "Điểm danh quân số lực lượng an ninh cơ sở",
    date: "21/11/2026",
    href: "/#tin-moi-cap-nhat",
    illustration: "/portal/portal-civic-courtyard.jpg",
    illustrationAlt: "Ảnh hoạt động điểm danh tổ đội cơ sở",
  },
  {
    id: "photo-5",
    caption: "Tổng hợp số liệu lưu lượng cổng phục vụ giao ban",
    date: "18/11/2026",
    href: "/#lich-cong-tac",
    illustration: "/portal/portal-village-road.jpg",
    illustrationAlt: "Ảnh hoạt động tổng hợp số liệu an ninh trật tự",
  },
  {
    id: "photo-6",
    caption: "Ký duyệt biên bản bàn giao ca trực liên thôn",
    date: "15/11/2026",
    href: "/#van-ban-moi",
    illustration: "/portal/portal-twilight-boulevard.jpg",
    illustrationAlt: "Ảnh hoạt động ký duyệt biên bản bàn giao ca",
  },
];

export const PORTAL_VIDEOS: ReadonlyArray<PortalVideoItem> = [
  {
    id: "video-1",
    title: "Khánh thành cầu Giồng Dài & điểm chốt giao thông thông minh",
    date: "17/09/2026",
    duration: "03:45",
    href: "/#anh-hoat-dong",
    illustration: "/portal/portal-village-road.jpg",
    illustrationAlt: "Video lễ khánh thành cầu Giồng Dài và điểm chốt thông minh",
  },
  {
    id: "video-2",
    title: "Lễ trao huy hiệu Đảng & biểu dương tổ an ninh tiêu biểu",
    date: "10/09/2026",
    duration: "05:12",
    href: "/#tin-moi-cap-nhat",
    illustration: "/portal/portal-civic-courtyard.jpg",
    illustrationAlt: "Video lễ trao huy hiệu Đảng và biểu dương tổ an ninh",
  },
  {
    id: "video-3",
    title: "Khởi công cầu liên thôn kết hợp lắp đặt camera tuyến chính",
    date: "10/09/2026",
    duration: "02:58",
    href: "/#giam-sat-cong",
    illustration: "/banners/banner-commune-gate.jpg",
    illustrationAlt: "Video lễ khởi công cầu liên thôn và tuyến giám sát",
  },
  {
    id: "video-4",
    title: "Diễn tập PCCC và phối hợp xử lý sự cố khẩn ban đêm",
    date: "04/09/2026",
    duration: "04:20",
    href: "/#canh-bao-khan",
    illustration: "/portal/portal-patrol-officers.jpg",
    illustrationAlt: "Video diễn tập PCCC và xử lý tình huống khẩn",
  },
];

export const PORTAL_LATEST_NEWS: ReadonlyArray<SidebarWidgetItem> = [
  {
    id: "latest-1",
    title: "Xã tổ chức hội nghị tổng kết công tác quân sự, an ninh trật tự năm 2026",
    href: "/#giam-sat-cong",
  },
  {
    id: "latest-2",
    title: "Sôi nổi các hoạt động thể thao hưởng ứng tuần lễ chuyển đổi số cộng đồng",
    href: "/#anh-hoat-dong",
  },
  {
    id: "latest-3",
    title: "Triển khai kế hoạch bầu cử trưởng ấp và kiện toàn tổ tuần tra cơ sở",
    href: "/#lich-cong-tac",
  },
  {
    id: "latest-4",
    title: "Triển khai tháng hành động vì bình đẳng giới và an toàn khu dân cư",
    href: "/#thong-bao-thu-moi",
  },
];

export const PORTAL_NOTICES: ReadonlyArray<SidebarWidgetItem> = [
  {
    id: "notice-1",
    title: "Chính thức triển khai 12 dịch vụ công trực tuyến toàn trình cấp xã",
    date: "26/10/2026",
    href: "/#tthc-tien-ich",
  },
  {
    id: "notice-2",
    title: "Thông báo niêm yết kết quả rà soát hộ nghèo và hỗ trợ an sinh xã hội",
    date: "19/10/2026",
    href: "/#thong-bao-thu-moi",
  },
  {
    id: "notice-3",
    title: "Thông báo lịch bảo trì hệ thống điện chiếu sáng tuyến đường trục ấp 3",
    date: "12/10/2026",
    href: "/#thong-bao-thu-moi",
  },
  {
    id: "notice-4",
    title: "Thư mời họp dân góp ý phương án lắp đặt barie cổng phụ khu chợ mới",
    date: "08/10/2026",
    href: "/#giam-sat-cong",
  },
  {
    id: "notice-5",
    title: "Thông báo tiếp nhận hồ sơ cấp thẻ ra vào tạm cho phương tiện vận tải",
    date: "05/10/2026",
    href: "/#quet-qr",
  },
  {
    id: "notice-6",
    title: "Lịch tiêm chủng mở rộng định kỳ tháng 10 tại Trạm Y tế xã",
    date: "02/10/2026",
    href: "/#thong-bao-thu-moi",
  },
  {
    id: "notice-7",
    title: "Thông báo tập huấn nghiệp vụ PCCC cơ sở và sử dụng bình chữa cháy",
    date: "28/09/2026",
    href: "/#canh-bao-khan",
  },
  {
    id: "notice-8",
    title: "Thư mời đối thoại trực tiếp với Chủ tịch UBND xã quý IV/2026",
    date: "22/09/2026",
    href: "/#lich-cong-tac",
  },
  {
    id: "notice-9",
    title: "Thông báo cập nhật mã định danh điện tử mức độ 2 tại bộ phận Một cửa",
    date: "16/09/2026",
    href: "/#tthc-tien-ich",
  },
];

export const PORTAL_TTHC_BANNERS: ReadonlyArray<TTHCBannerItem> = [
  {
    id: "tthc-danh-muc",
    label: "Danh mục TTHC",
    iconKey: "list",
    href: "/#danh-muc-niem-yet-tthc",
  },
  {
    id: "tthc-quyet-dinh",
    label: "Quyết định công bố",
    iconKey: "decision",
    href: "/#van-ban-moi",
  },
  {
    id: "tthc-gop-y",
    label: "Góp ý TTHC",
    iconKey: "feedback",
    href: "/#canh-bao-khan",
  },
];

export const PORTAL_TTHC_LIST: ReadonlyArray<SidebarWidgetItem> = [
  {
    id: "tthc-item-1",
    title: "Danh mục thủ tục hành chính cấp xã thuộc lĩnh vực Tư pháp – Hộ tịch",
    href: "/#tthc-tien-ich",
    thumbnail: "/portal/portal-service-counter.jpg",
    thumbnailAlt: "Ảnh quầy tiếp nhận thủ tục hành chính cấp xã",
  },
  {
    id: "tthc-item-2",
    title: "Danh mục TTHC thuộc thẩm quyền giải quyết của UBND xã năm 2026",
    href: "/#tthc-tien-ich",
    thumbnail: "/portal/portal-civic-courtyard.jpg",
    thumbnailAlt: "Ảnh trụ sở giải quyết thủ tục UBND xã",
  },
  {
    id: "tthc-item-3",
    title: "Hướng dẫn đăng ký tạm trú, xác nhận cư trú và thẻ QR qua chốt an ninh",
    href: "/#quet-qr",
    thumbnail: "/portal/portal-checkpoint-booth.jpg",
    thumbnailAlt: "Ảnh chốt an ninh kiểm tra mã QR cư dân",
  },
];

export const PORTAL_WORK_SCHEDULE: ReadonlyArray<SidebarWidgetItem> = [
  {
    id: "schedule-1",
    title: "Lịch công tác tuần đầu tháng 12/2026 của Thường trực UBND xã",
    date: "30/11/2026",
    href: "/#lich-truc",
  },
  {
    id: "schedule-2",
    title: "Lịch công tác tháng 11/2026 và phân công trực chỉ huy an ninh",
    date: "02/11/2026",
    href: "/#lich-truc",
  },
  {
    id: "schedule-3",
    title: "Lịch tiếp công dân định kỳ của Chủ tịch và Phó Chủ tịch UBND xã",
    date: "20/10/2026",
    href: "/#tthc-tien-ich",
  },
  {
    id: "schedule-4",
    title: "Lịch công tác tháng 10/2026 và kế hoạch kiểm tra 6 chốt dân quân",
    date: "01/10/2026",
    href: "/#lich-truc",
  },
  {
    id: "schedule-5",
    title: "Lịch họp giao ban tổ trưởng tổ an ninh trật tự các ấp",
    date: "18/09/2026",
    href: "/#ban-giao-ca",
  },
  {
    id: "schedule-6",
    title: "Lịch công tác tháng 09/2026 và phương án đảm bảo an toàn khai giảng",
    date: "03/09/2026",
    href: "/#giam-sat-cong",
  },
  {
    id: "schedule-7",
    title: "Lịch kiểm tra định kỳ hệ thống camera và đèn tín hiệu barie",
    date: "15/08/2026",
    href: "/#giam-sat-cong",
  },
  {
    id: "schedule-8",
    title: "Lịch công tác tháng 08/2026 và sơ kết chuyển đổi số quý III",
    date: "01/08/2026",
    href: "/dev/components",
  },
];

export const PORTAL_NEW_DOCUMENTS: ReadonlyArray<SidebarWidgetItem> = [
  {
    id: "doc-1",
    title: "Quy trình cấp phép xây dựng công trình dân dụng trên địa bàn xã",
    href: "/#van-ban-moi",
  },
  {
    id: "doc-2",
    title: "Quyết định về chuyển mục đích sử dụng đất nông nghiệp sang đất ở",
    href: "/#van-ban-moi",
  },
  {
    id: "doc-3",
    title: "Thông báo nộp hồ sơ đề nghị xác định nghĩa vụ tài chính sử dụng đất",
    href: "/#van-ban-moi",
  },
  {
    id: "doc-4",
    title: "Quy chế phối hợp tuần tra ban đêm và bàn giao ca trực chốt Rural-Safe",
    href: "/#ban-giao-ca",
  },
];

export const PORTAL_LINK_BANK_TABS: ReadonlyArray<LinkBankTab> = [
  {
    id: "so-ban-nganh",
    label: "Sở ban ngành",
    agencies: [
      { id: "sbn-1", name: "Văn phòng UBND tỉnh", href: "/#lien-ket-trang" },
      { id: "sbn-2", name: "Sở Khoa học Công nghệ", href: "/#lien-ket-trang" },
      { id: "sbn-3", name: "Sở Giáo dục Đào tạo", href: "/#lien-ket-trang" },
      { id: "sbn-4", name: "Sở Tài chính", href: "/#lien-ket-trang" },
      { id: "sbn-5", name: "Sở Công thương", href: "/#lien-ket-trang" },
      { id: "sbn-6", name: "Sở Y tế", href: "/#lien-ket-trang" },
      { id: "sbn-7", name: "Sở Xây dựng", href: "/#lien-ket-trang" },
      { id: "sbn-8", name: "Công an tỉnh", href: "/#lien-ket-trang" },
    ],
  },
  {
    id: "cap-xa",
    label: "Cấp xã",
    agencies: [
      { id: "cx-1", name: "UBND Xã Đông Xuyên", href: "/#lien-ket-trang" },
      { id: "cx-2", name: "UBND Xã Tân Thạnh", href: "/#lien-ket-trang" },
      { id: "cx-3", name: "UBND Xã Mỹ Hòa", href: "/#lien-ket-trang" },
      { id: "cx-4", name: "UBND Xã Phú Hưng", href: "/#lien-ket-trang" },
      { id: "cx-5", name: "UBND Xã An Bình", href: "/#lien-ket-trang" },
      { id: "cx-6", name: "UBND Xã Long Đức", href: "/#lien-ket-trang" },
      { id: "cx-7", name: "UBND Xã Bình Thành", href: "/#lien-ket-trang" },
      { id: "cx-8", name: "UBND Xã Nhơn Nghĩa", href: "/#lien-ket-trang" },
    ],
  },
  {
    id: "don-vi-truc-thuoc",
    label: "Đơn vị trực thuộc",
    agencies: [
      { id: "dv-1", name: "Ban Chỉ huy Quân sự xã", href: "/#lich-truc" },
      { id: "dv-2", name: "Công an xã chính quy", href: "/#giam-sat-cong" },
      { id: "dv-3", name: "Bộ phận Tiếp nhận & Trả kết quả", href: "/#tthc-tien-ich" },
      { id: "dv-4", name: "Trạm Y tế xã", href: "/#thong-bao-thu-moi" },
      { id: "dv-5", name: "Trung tâm Văn hóa – Thể thao", href: "/#anh-hoat-dong" },
      { id: "dv-6", name: "Đài truyền thanh cơ sở", href: "/#video-hoat-dong" },
      { id: "dv-7", name: "Tổ công nghệ số cộng đồng", href: "/dev/components" },
      { id: "dv-8", name: "Ban bảo vệ dân phố liên ấp", href: "/#giam-sat-cong" },
    ],
  },
  {
    id: "don-vi-khac",
    label: "Đơn vị khác",
    agencies: [
      { id: "dk-1", name: "Cổng Dịch vụ công Quốc gia", href: "/#tthc-tien-ich" },
      { id: "dk-2", name: "Cơ sở dữ liệu Quốc gia về dân cư", href: "/#quet-qr" },
      { id: "dk-3", name: "Cổng Thông tin Điện tử Chính phủ", href: "/#lien-ket-trang" },
      { id: "dk-4", name: "Điện lực khu vực nông thôn", href: "/#thong-bao-thu-moi" },
      { id: "dk-5", name: "Bưu điện văn hóa xã", href: "/#tthc-tien-ich" },
      { id: "dk-6", name: "Ngân hàng Chính sách Xã hội", href: "/#lien-ket-trang" },
      { id: "dk-7", name: "Kho bạc Nhà nước khu vực", href: "/#van-ban-moi" },
      { id: "dk-8", name: "Hệ thống Design Tokens Rural-Safe", href: "/dev/tokens" },
    ],
  },
];

