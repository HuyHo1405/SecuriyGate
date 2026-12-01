export interface ArticleMetric {
  label: string;
  value: string;
}

export type ArticleBlock =
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "subheading";
      text: string;
    }
  | {
      type: "list";
      ordered?: boolean;
      items: ReadonlyArray<string>;
    }
  | {
      type: "image";
      src: string;
      alt: string;
      caption: string;
    }
  | {
      type: "callout";
      title: string;
      body: string;
      metrics?: ReadonlyArray<ArticleMetric>;
    }
  | {
      type: "quote";
      text: string;
      attribution: string;
    };

export interface ArticleFaqItem {
  question: string;
  answer: string;
}

export interface ArticleSection {
  id: string;
  heading: string;
  blocks: ReadonlyArray<ArticleBlock>;
}

export interface ArticleDetail {
  slug: string;
  shortTitle: string;
  title: string;
  description: string;
  category: string;
  authorName: string;
  authorRole: string;
  publishedDate: string;
  publishedIso: string;
  updatedDate: string;
  updatedIso: string;
  readingTime: string;
  coverImage: string;
  coverAlt: string;
  coverCaption: string;
  sections: ReadonlyArray<ArticleSection>;
  faqs: ReadonlyArray<ArticleFaqItem>;
}

export const ARTICLE_PUBLISHER_INFO = {
  title: "Về Cổng thông tin Rural-Safe",
  description:
    "Nền tảng cổng thông tin điện tử cấp xã tích hợp điều phối chốt an ninh cơ sở, quét mã QR cư dân và tiếp nhận phản ánh hiện trường 24/7.",
  image: "/banners/banner-commune-gate.jpg",
  imageAlt: "Chốt kiểm soát an ninh thông minh Rural-Safe tại cửa ngõ xã",
  ctaLabel: "Xem trang chủ cổng",
  ctaHref: "/",
} as const;

export const PORTAL_ARTICLES: ReadonlyArray<ArticleDetail> = [
  {
    slug: "giam-sat-cong-chot-dong-xuyen-quet-qr",
    shortTitle: "Giám sát chốt Đông Xuyên & QR",
    title:
      "Xã triển khai đồng bộ hệ thống giám sát cổng chốt Đông Xuyên và quét mã QR cư dân toàn địa bàn",
    description:
      "UBND xã phối hợp Công an xã vận hành đồng bộ 6 chốt trực liên thôn kết nối bảng điều hành tập trung Rural-Safe, giúp rút ngắn 45% thời gian xác minh phương tiện ra vào trong khung giờ cao điểm.",
    category: "An ninh trật tự",
    authorName: "Ban Biên tập Cổng thông tin Xã",
    authorRole: "Tổ Chuyển đổi số & An ninh cơ sở",
    publishedDate: "30/11/2026",
    publishedIso: "2026-11-30",
    updatedDate: "30/11/2026",
    updatedIso: "2026-11-30",
    readingTime: "8 phút đọc",
    coverImage: "/portal/portal-checkpoint-booth.jpg",
    coverAlt: "Chốt kiểm soát an ninh thông minh và thanh chắn cổng Rural-Safe tại Đông Xuyên",
    coverCaption:
      "Chốt kiểm soát Đông Xuyên hoàn thiện lắp đặt thanh chắn tự động và thiết bị quét mã QR hai chiều.",
    sections: [
      {
        id: "tong-quan-trien-khai",
        heading: "Tổng quan triển khai hệ thống giám sát cổng",
        blocks: [
          {
            type: "paragraph",
            text: "Từ đầu tháng 11/2026, UBND xã Đông Xuyên phối hợp cùng Công an xã và Ban Chỉ huy Quân sự địa phương chính thức đưa vào vận hành mạng lưới 6 điểm chốt kiểm soát an ninh thông minh trên các tuyến đường trục liên thôn. Điểm nhấn của đợt nâng cấp lần này là thay thế hoàn toàn sổ ghi chép giấy bằng phần mềm điều phối tập trung Rural-Safe.",
          },
          {
            type: "paragraph",
            text: "Trước đây, mỗi ca trực phải tự đối chiếu danh sách phương tiện khách vãng lai qua bộ đàm hoặc gọi điện xác minh thủ công, dễ xảy ra ùn ứ cục bộ vào khung giờ sáng sớm và tan tầm. Khi kết nối đồng bộ về trung tâm điều hành xã, toàn bộ lượt quét thẻ và cảnh báo bất thường được cập nhật theo thời gian thực.",
          },
          {
            type: "callout",
            title: "Hiệu quả ghi nhận sau 30 ngày vận hành thử nghiệm",
            body: "Số liệu tổng hợp từ 6 chốt trực liên thôn cho thấy tốc độ thông qua cổng và độ chính xác bàn giao ca đều cải thiện rõ rệt.",
            metrics: [
              { label: "Thời gian xác minh xe", value: "Giảm 45%" },
              { label: "Chốt trực kết nối 24/7", value: "6/6 chốt" },
              { label: "Độ chính xác bàn giao ca", value: "99,4%" },
            ],
          },
        ],
      },
      {
        id: "kien-truc-6-chot-lien-thon",
        heading: "Kiến trúc 6 chốt trực liên thôn kết nối tập trung",
        blocks: [
          {
            type: "paragraph",
            text: "Mỗi chốt trực được thiết kế theo mô hình trạm gác gọn nhẹ, sử dụng nguồn điện chính kết hợp pin dự phòng năng lượng mặt trời để đảm bảo duy trì hoạt động ngay cả khi lưới điện khu vực bảo trì.",
          },
          {
            type: "subheading",
            text: "Bốn nhóm thiết bị cốt lõi tại mỗi điểm chốt",
          },
          {
            type: "list",
            items: [
              "Cụm camera nhận diện biển số góc rộng hoạt động ổn định trong điều kiện ánh sáng yếu ban đêm.",
              "Đầu đọc mã QR cư dân tốc độ cao gắn cố định ngang tầm tay người điều khiển xe máy và ô tô.",
              "Thanh chắn barie tự động tích hợp cảm biến an toàn chống kẹt và đèn tín hiệu cảnh báo hổ phách.",
              "Máy tính bảng đồng bộ nhật ký ca trực giúp dân quân tự vệ tra cứu lịch sử ra vào tức thời.",
            ],
          },
          {
            type: "image",
            src: "/banners/banner-commune-gate.jpg",
            alt: "Toàn cảnh tuyến đường cửa ngõ xã và trạm gác chốt an ninh Rural-Safe",
            caption:
              "Bố trí làn xe cư dân và làn khách đăng ký tạm trú tách biệt giúp giảm xung đột giao thông giờ cao điểm.",
          },
        ],
      },
      {
        id: "quy-trinh-quet-ma-qr-cu-dan",
        heading: "Quy trình quét mã QR cư dân và cấp thẻ tạm",
        blocks: [
          {
            type: "paragraph",
            text: "Người dân sinh sống thường trú hoặc tạm trú trên địa bàn xã chỉ cần kích hoạt mã định danh cư dân một lần tại Bộ phận Một cửa hoặc qua tổ công nghệ số cộng đồng tại ấp. Mã QR có thể lưu trực tiếp trên điện thoại hoặc in ép thẻ cứng tiện mang theo.",
          },
          {
            type: "subheading",
            text: "Các bước kiểm soát nhanh đối với khách và xe vận tải",
          },
          {
            type: "list",
            ordered: true,
            items: [
              "Người lái xe dừng trước vạch cảm biến khoảng 1,5 mét để camera ghi nhận khung hình tổng quan.",
              "Quét mã QR cư dân (hoặc mã hẹn làm việc cấp trước) tại trụ đọc tự động cạnh bốt gác.",
              "Hệ thống đối chiếu trạng thái hợp lệ trong chưa đầy 1 giây và tự động mở thanh chắn barie.",
              "Trường hợp khách vãng lai chưa có mã, trực ban nhập nhanh thông tin hộ đến thăm và cấp mã tạm có thời hạn.",
            ],
          },
          {
            type: "quote",
            text: "Số hóa cổng chốt không nhằm tạo thêm rào cản cho bà con đi lại, mà để lực lượng trực ca rảnh tay hơn cho công tác tuần tra hỗ trợ kịp thời khi có sự cố.",
            attribution: "Trưởng Công an xã Đông Xuyên — Hội nghị sơ kết triển khai giai đoạn 1",
          },
        ],
      },
      {
        id: "so-lieu-hieu-qua-van-hanh",
        heading: "Số liệu hiệu quả vận hành trong tháng đầu tiên",
        blocks: [
          {
            type: "paragraph",
            text: "Theo báo cáo tuần cuối tháng 11/2026, trung bình mỗi ngày toàn mạng lưới tiếp nhận hơn 2.400 lượt phương tiện qua lại hợp lệ, phát hiện và nhắc nhở kịp thời 18 trường hợp xe chở vật liệu quá tải đi vào đường liên ấp vào khung giờ cấm.",
          },
          {
            type: "paragraph",
            text: "Đặc biệt, quy trình bàn giao ca lúc 06:00, 14:00 và 22:00 hiện được thực hiện bằng biên bản điện tử có chữ ký xác nhận giữa hai kíp trực, loại bỏ hoàn toàn tình trạng thất lạc ghi chú hoặc quên chuyển giao đầu việc khẩn.",
          },
          {
            type: "image",
            src: "/portal/portal-patrol-officers.jpg",
            alt: "Tổ tuần tra an ninh cơ sở thực hiện tuần tra tuyến đường trục xã vào buổi tối",
            caption:
              "Tổ tuần tra ban đêm phối hợp cùng trực ban chốt cổng khi nhận cảnh báo từ hệ thống trung tâm.",
          },
        ],
      },
      {
        id: "an-toan-du-lieu-quyen-rieng-tu",
        heading: "An toàn dữ liệu và bảo vệ quyền riêng tư cư dân",
        blocks: [
          {
            type: "paragraph",
            text: "Toàn bộ thông tin định danh trên mã QR được mã hóa một chiều; máy quét tại chốt chỉ hiển thị trạng thái hợp lệ, tên người đăng ký và biển số đối chiếu, tuyệt đối không công khai số căn cước hay thông tin nhạy cảm lên màn hình công cộng.",
          },
          {
            type: "list",
            items: [
              "Dữ liệu nhật ký lưu trữ tập trung trên hạ tầng bảo mật có phân quyền theo từng vai trò trực ban và chỉ huy.",
              "Hình ảnh camera tự động ghi đè theo chu kỳ quy định, chỉ trích xuất phục vụ xác minh khi có yêu cầu nghiệp vụ.",
              "Người dân có quyền yêu cầu cập nhật hoặc thu hồi mã QR ngay khi chuyển nơi cư trú hoặc thay đổi phương tiện.",
            ],
          },
        ],
      },
      {
        id: "ke-hoach-mo-rong-quy-i-2027",
        heading: "Kế hoạch mở rộng và đồng bộ dịch vụ công quý I/2027",
        blocks: [
          {
            type: "paragraph",
            text: "Trong quý I/2027, UBND xã dự kiến tích hợp thêm tính năng gửi cảnh báo thời tiết cực đoan, thông báo cắt điện bảo trì theo từng ấp và liên kết trực tiếp phân hệ phản ánh hiện trường GPS trên ứng dụng di động cho cư dân.",
          },
        ],
      },
      {
        id: "ket-luan",
        heading: "Kết luận",
        blocks: [
          {
            type: "paragraph",
            text: "Mô hình kết hợp giữa cổng thông tin điện tử xã và hệ thống điều phối chốt an ninh Rural-Safe tại Đông Xuyên đã chứng minh tính khả thi cao ở tuyến cơ sở: chi phí triển khai hợp lý, dễ thao tác với lực lượng dân quân và tạo sự an tâm rõ rệt cho người dân địa phương.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Người lớn tuổi không dùng điện thoại thông minh có qua chốt được không?",
        answer:
          "Hoàn toàn được. UBND xã cấp miễn phí thẻ nhựa hoặc thẻ giấy ép cứng có in sẵn mã QR cá nhân để bà con chỉ cần đưa qua đầu đọc tại chốt mà không bắt buộc phải có điện thoại.",
      },
      {
        question: "Người thân từ địa phương khác về thăm nhà vào ban đêm đăng ký thế nào?",
        answer:
          "Chủ hộ có thể tạo trước mã QR khách mời có thời hạn qua cổng thông tin hoặc báo trực tiếp cho trực ban chốt để cấp mã tạm trong vòng chưa đầy 1 phút.",
      },
      {
        question: "Khi mất điện lưới, barie tại chốt có bị kẹt không?",
        answer:
          "Mỗi chốt đều có ắc quy dự phòng duy trì hoạt động tối thiểu 8 giờ liên tục và chốt khóa cơ mở nhanh bằng tay khi cần giải phóng làn xe khẩn cấp.",
      },
    ],
  },
  {
    slug: "giao-ban-tuan-tra-dem-ban-giao-ca-so",
    shortTitle: "Giao ban tuần tra & bàn giao ca số",
    title:
      "Hội nghị giao ban công tác tuần tra đêm và bàn giao ca số giữa dân quân các ấp",
    description:
      "Đánh giá hiệu quả mô hình nhật ký trực tuyến sau một tháng áp dụng và thống nhất phương án trực tăng cường dịp cao điểm cuối năm.",
    category: "Tuần tra & Ca trực",
    authorName: "Ban Chỉ huy Quân sự Xã",
    authorRole: "Tổ Điều phối Ca trực & Tuần tra",
    publishedDate: "26/11/2026",
    publishedIso: "2026-11-26",
    updatedDate: "26/11/2026",
    updatedIso: "2026-11-26",
    readingTime: "5 phút đọc",
    coverImage: "/portal/portal-patrol-officers.jpg",
    coverAlt: "Lực lượng tuần tra an ninh cơ sở thực hiện nhiệm vụ tuần tra ban đêm",
    coverCaption:
      "Tổ tuần tra đêm kiểm tra hệ thống chiếu sáng và an ninh tuyến đường trục các ấp.",
    sections: [
      {
        id: "ket-qua-nhat-ky-truc-tuyen",
        heading: "Kết quả áp dụng nhật ký bàn giao ca trực tuyến",
        blocks: [
          {
            type: "paragraph",
            text: "Tại buổi giao ban định kỳ, chỉ huy các tổ dân quân tự vệ ấp thống nhất đánh giá việc chuyển sang nhật ký số hóa giúp rút ngắn thời gian họp chuyển giao giữa các kíp trực xuống dưới 10 phút.",
          },
          {
            type: "callout",
            title: "Chỉ số phối hợp liên ấp",
            body: "100% tổ tuần tra hoàn thành check-in điểm tuần tra đúng khung giờ quy định trên lộ trình số.",
            metrics: [
              { label: "Tuyến đường giám sát", value: "14 tuyến" },
              { label: "Kíp trực mỗi ngày", value: "3 kíp 24/7" },
            ],
          },
        ],
      },
      {
        id: "phuong-an-tuan-tra-cao-diem",
        heading: "Phương án tuần tra khung giờ cao điểm cuối năm",
        blocks: [
          {
            type: "list",
            items: [
              "Tăng cường tần suất kiểm tra khu vực chợ mới, bến đò và các nút giao giáp ranh từ 21:00 đến 04:00 sáng.",
              "Gắn mã QR kiểm tra điểm danh tại 12 điểm trọng yếu để bảo đảm lộ trình tuần tra khép kín.",
              "Thiết lập đường dây nóng kết nối trực tiếp giữa tổ tuần tra lưu động và chốt Đông Xuyên.",
            ],
          },
        ],
      },
      {
        id: "chuan-hoa-bien-ban-ban-giao",
        heading: "Chuẩn hóa mẫu biên bản bàn giao thiết bị và sự cố",
        blocks: [
          {
            type: "image",
            src: "/portal/portal-twilight-boulevard.jpg",
            alt: "Tuyến đường dân cư sáng đèn vào buổi chiều tối tại địa bàn xã",
            caption:
              "Hệ thống đèn chiếu sáng tuyến trục giúp nâng cao hiệu quả quan sát khi tuần tra đêm.",
          },
          {
            type: "paragraph",
            text: "Mỗi kíp trực khi kết thúc ca phải kiểm tra tình trạng bộ đàm, đèn pin chuyên dụng, máy quét cầm tay và ghi chú rõ các phản ánh đang chờ xử lý để kíp kế tiếp tiếp nhận liền mạch.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Người dân muốn phản ánh điểm tối đèn đường thì liên hệ ở đâu?",
        answer:
          "Bà con có thể gửi phản ánh trực tiếp tại mục Phản ánh & Sự cố trên cổng thông tin hoặc báo cho trưởng ấp để tổ tuần tra kiểm tra trong đêm.",
      },
      {
        question: "Lịch trực các ấp có được công khai cho cư dân không?",
        answer:
          "Cổng thông tin công khai lịch trực chỉ huy và số điện thoại trực ban theo tuần tại mục Lịch công tác để người dân tiện liên hệ khi khẩn cấp.",
      },
    ],
  },
  {
    slug: "tap-huan-tiep-nhan-tin-bao-khan",
    shortTitle: "Tập huấn tiếp nhận tin báo khẩn",
    title:
      "Tập huấn kỹ năng tiếp nhận tin báo khẩn qua ứng dụng di động cho tổ an ninh cơ sở",
    description:
      "Hướng dẫn quy trình xác minh tọa độ GPS, phân loại mức độ ưu tiên sự cố và điều phối tổ phản ứng nhanh tại cơ sở.",
    category: "Phản ánh & Sự cố",
    authorName: "Công an Xã & Tổ Công nghệ số",
    authorRole: "Phụ trách tập huấn nghiệp vụ",
    publishedDate: "25/11/2026",
    publishedIso: "2026-11-25",
    updatedDate: "25/11/2026",
    updatedIso: "2026-11-25",
    readingTime: "6 phút đọc",
    coverImage: "/portal/portal-service-counter.jpg",
    coverAlt: "Cán bộ xã hướng dẫn sử dụng thiết bị số tiếp nhận thông tin người dân",
    coverCaption:
      "Cán bộ chuyên trách thực hành tiếp nhận và phân loại tin báo hiện trường trên thiết bị di động.",
    sections: [
      {
        id: "muc-tieu-buoi-tap-huan",
        heading: "Mục tiêu chuẩn hóa quy trình xử lý tin báo khẩn",
        blocks: [
          {
            type: "paragraph",
            text: "Khóa tập huấn trang bị cho 36 thành viên tổ an ninh cơ sở kỹ năng tiếp nhận, xác thực và phản hồi tin báo sự cố từ ứng dụng di động Rural-Safe, giảm tối đa độ trễ từ lúc người dân gửi tin đến khi lực lượng có mặt tại hiện trường.",
          },
        ],
      },
      {
        id: "quy-trinh-3-buoc-xac-minh-gps",
        heading: "Quy trình 3 bước xác minh tọa độ GPS và điều phối",
        blocks: [
          {
            type: "list",
            ordered: true,
            items: [
              "Tiếp nhận cảnh báo kèm ảnh hiện trường và tọa độ GPS tự động trên màn hình trực ban.",
              "Gọi xác nhận nhanh trong vòng 60 giây để phân loại mức độ khẩn cấp (PCCC, tai nạn, gây rối, sự cố hạ tầng).",
              "Điều phối chốt hoặc tổ tuần tra gần nhất tiếp cận và cập nhật trạng thái xử lý lên hệ thống.",
            ],
          },
          {
            type: "quote",
            text: "Tọa độ chính xác từ điện thoại người dân giúp tổ tuần tra đi thẳng vào tuyến nhánh mà không mất thời gian dò hỏi trong đêm.",
            attribution: "Báo cáo viên Công an xã tại buổi thực hành tình huống",
          },
        ],
      },
      {
        id: "thuc-hanh-tinh-huong-hien-truong",
        heading: "Thực hành tình huống giả định trên địa bàn",
        blocks: [
          {
            type: "image",
            src: "/portal/portal-village-road.jpg",
            alt: "Tuyến đường nông thôn xanh sạch nơi diễn tập phương án phản ứng nhanh",
            caption:
              "Khu vực tuyến trục liên thôn được chọn làm điểm kiểm thử tốc độ điều phối tổ phản ứng nhanh.",
          },
          {
            type: "paragraph",
            text: "Kết quả diễn tập thực địa cho thấy thời gian trung bình từ lúc phát tín hiệu giả định đến khi tổ gần nhất xác nhận lộ trình di chuyển đạt mức 2 phút 15 giây.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Gửi tin báo khi sóng yếu ở vùng rìa xã có bị mất dữ liệu không?",
        answer:
          "Ứng dụng tự động lưu tạm tin báo và tọa độ GPS ngoại tuyến, sau đó đồng bộ ngay khi thiết bị kết nối lại mạng di động hoặc Wi-Fi.",
      },
      {
        question: "Thông tin người gửi tin báo có được bảo mật không?",
        answer:
          "Số điện thoại và danh tính người báo tin chỉ hiển thị cho cán bộ trực ban có thẩm quyền để liên hệ xác minh, không công khai trên bảng tin chung.",
      },
    ],
  },
  {
    slug: "cong-khai-12-thu-tuc-hanh-chinh-cap-xa",
    shortTitle: "Công khai 12 TTHC cấp xã",
    title:
      "Công khai danh mục 12 thủ tục hành chính cấp xã giải quyết trong ngày qua cổng dịch vụ",
    description:
      "Người dân có thể tra cứu thành phần hồ sơ, biểu mẫu điện tử, mức lệ phí và theo dõi tiến độ giải quyết ngay trên cổng thông tin xã.",
    category: "Chuyển đổi số",
    authorName: "Bộ phận Một cửa UBND Xã",
    authorRole: "Cải cách hành chính & Dịch vụ công",
    publishedDate: "24/11/2026",
    publishedIso: "2026-11-24",
    updatedDate: "24/11/2026",
    updatedIso: "2026-11-24",
    readingTime: "5 phút đọc",
    coverImage: "/portal/portal-civic-courtyard.jpg",
    coverAlt: "Không gian Bộ phận Một cửa và trụ sở UBND xã khang trang",
    coverCaption:
      "Khuôn viên Bộ phận Tiếp nhận và Trả kết quả hành chính công tại trung tâm xã.",
    sections: [
      {
        id: "danh-muc-12-thu-tuc-trong-ngay",
        heading: "Danh mục 12 thủ tục giải quyết trong ngày",
        blocks: [
          {
            type: "paragraph",
            text: "Nhằm giảm số lần đi lại cho người dân, Bộ phận Một cửa UBND xã niêm yết công khai 12 nhóm thủ tục thuộc lĩnh vực Tư pháp – Hộ tịch, Chứng thực và Xác nhận cư trú được tiếp nhận và trả kết quả ngay trong ngày làm việc.",
          },
          {
            type: "list",
            items: [
              "Chứng thực bản sao từ bản chính các giấy tờ cá nhân và văn bằng.",
              "Đăng ký khai sinh, khai tử, xác nhận tình trạng hôn nhân đúng thẩm quyền.",
              "Cấp mới hoặc gia hạn thẻ mã QR cư dân ra vào cổng kiểm soát an ninh xã.",
              "Xác nhận đơn đề nghị hỗ trợ an sinh xã hội và thủ tục hộ nghèo, cận nghèo.",
            ],
          },
        ],
      },
      {
        id: "tra-cuu-ho-so-va-le-phi-minh-bach",
        heading: "Tra cứu hồ sơ và lệ phí minh bạch trên cổng điện tử",
        blocks: [
          {
            type: "callout",
            title: "Cam kết tại Bộ phận Một cửa",
            body: "Mỗi hồ sơ hợp lệ đều có mã biên nhận để người dân theo dõi trạng thái xử lý theo từng bước.",
            metrics: [
              { label: "Thời gian xử lý chuẩn", value: "Trong ngày" },
              { label: "Biểu mẫu tải sẵn", value: "100% có mẫu" },
            ],
          },
          {
            type: "image",
            src: "/banners/banner-digital-portal.jpg",
            alt: "Người dân trao đổi cùng cán bộ tại quầy dịch vụ công số cấp xã",
            caption:
              "Cán bộ bộ phận Một cửa hỗ trợ người dân kiểm tra hồ sơ trực tuyến trước khi nộp.",
          },
        ],
      },
    ],
    faqs: [
      {
        question: "Bộ phận Một cửa làm việc vào khung giờ nào trong tuần?",
        answer:
          "Tiếp nhận hồ sơ từ Thứ Hai đến Thứ Sáu (sáng 07:30–11:30, chiều 13:30–17:00) và sáng Thứ Bảy cho các thủ tục chứng thực cấp bách.",
      },
      {
        question: "Có thể tải sẵn biểu mẫu về điền trước ở nhà không?",
        answer:
          "Có. Toàn bộ biểu mẫu chuẩn định dạng PDF/DOCX đều được gắn kèm ở mục Thủ tục hành chính trên trang chủ.",
      },
    ],
  },
];

export function getArticleBySlug(slug: string): ArticleDetail | undefined {
  return PORTAL_ARTICLES.find((article) => article.slug === slug);
}

export function getRelatedArticles(
  currentSlug: string,
  limit = 3
): ReadonlyArray<ArticleDetail> {
  return PORTAL_ARTICLES.filter((article) => article.slug !== currentSlug).slice(
    0,
    limit
  );
}

