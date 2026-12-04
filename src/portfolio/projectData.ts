export interface PortfolioProject {
  id: string;
  name: string;
  category: string;
  summary: string;
  contribution: string;
  tools: string[];
  image: string;
  imageAlt: string;
  scene: "tendoo" | "landing" | "crm" | "banking" | "protrack" | "study";
  repo?: string;
  website?: string;
  note?: string;
}

export const projects: PortfolioProject[] = [
  {
    id: "tendoo",
    name: "Tendoo Voice",
    category: "Web trải nghiệm sản phẩm",
    summary: "Đưa giải pháp thanh toán đến gần người kinh doanh.",
    contribution:
      "Tôi phát triển landing page giới thiệu loa thanh toán Tendoo, trình bày tính năng, sản phẩm và hướng dẫn sử dụng để hỗ trợ tư vấn khách hàng.",
    tools: ["HTML", "CSS", "JavaScript"],
    image: "/portfolio/tendoo-landing-capture.webp",
    imageAlt: "Landing page giới thiệu loa thanh toán Tendoo",
    scene: "tendoo",
    repo: "https://github.com/mnhtan/tendoo-voice-payment-landing-page",
    website: "https://tendoo-voice.vercel.app/",
    note: "Dự án website. Thiết bị Tendoo là sản phẩm của Viettel.",
  },
  {
    id: "am-landing",
    name: "AM Landing",
    category: "Nền tảng cho đội AM",
    summary: "Một trang riêng. Một nơi quản lý cho cả đội.",
    contribution:
      "Tôi lên ý tưởng và yêu cầu từ công việc của đội AM, dùng AI hỗ trợ lập trình rồi tự kiểm tra, chỉnh sửa. Hệ thống tập trung vào hồ sơ, thư viện mẫu, quản lý landing page và theo dõi khách đăng ký.",
    tools: ["React", "TypeScript", "Cloudflare Workers", "Supabase"],
    image: "/portfolio/am-landing-demo.webp",
    imageAlt: "Dashboard AM Landing với dữ liệu dùng thử",
    scene: "landing",
    note: "Ảnh chụp bản dùng thử, dùng dữ liệu mẫu. Mã nguồn riêng tư.",
  },
  {
    id: "aurora",
    name: "Aurora Banking",
    category: "Power BI · Retail banking",
    summary: "Đọc tăng trưởng cùng những tín hiệu rủi ro.",
    contribution:
      "Báo cáo Power BI kết nối hoạt động khách hàng, hiệu suất giao dịch, nhóm merchant và các tín hiệu rủi ro. Năm trang báo cáo đi từ tổng quan đến phân khúc, merchant, risk và insight.",
    tools: ["Power BI", "Power Query", "DAX", "Design Thinking"],
    image: "/portfolio/aurora-overview.webp",
    imageAlt: "Trang Overview của báo cáo Aurora Banking",
    scene: "banking",
    repo: "https://github.com/mnhtan/powerbi-aurora-banking-performance-dashboard",
    note: "Dự án học tập tại UniGap, không phải báo cáo triển khai cho ngân hàng.",
  },
  {
    id: "amhub",
    name: "AMHub",
    category: "Sales workspace & CRM",
    summary: "Từ khách hàng đến công việc cần làm tiếp theo.",
    contribution:
      "Từ nhu cầu theo dõi khách hàng và chăm sóc tại Viettel, tôi lên ý tưởng, xác định yêu cầu, dùng AI hỗ trợ code rồi tự kiểm tra và chỉnh sửa. AMHub tập trung vào khách hàng, chăm sóc, gia hạn và nhập bảng tính.",
    tools: ["React", "TypeScript", "Quy trình kinh doanh"],
    image: "/portfolio/amhub-dashboard-actual.webp",
    imageAlt:
      "Dashboard AMHub thật với công việc, lịch và KPI trên dữ liệu mẫu",
    scene: "crm",
    note: "Ảnh chụp giao diện thật sau đăng nhập, dùng dữ liệu mẫu. Mã nguồn riêng tư.",
  },
  {
    id: "protrack",
    name: "Viettel ProTrack",
    category: "Quản lý dự án & tiến độ",
    summary: "Theo dõi một dự án qua 11 bước triển khai.",
    contribution:
      "Công cụ quản lý vòng đời dự án qua 11 bước cung cấp dịch vụ, theo dõi hợp đồng, các đợt thanh toán và nhật ký thay đổi.",
    tools: ["PHP", "Quy trình 11 bước", "Excel / CSV"],
    image: "/portfolio/protrack-dashboard-actual.webp",
    imageAlt:
      "Dashboard Viettel ProTrack thật với tiến độ và thanh toán trên dữ liệu mẫu",
    scene: "protrack",
    note: "Ảnh chụp giao diện thật sau đăng nhập trong bản demo chạy từ mã nguồn, dùng dữ liệu mẫu. Mã nguồn riêng tư.",
  },
  {
    id: "traffic",
    name: "Traffic Flow",
    category: "Computer Vision · Đề tài nhóm",
    summary: "Phát hiện và theo dõi phương tiện từ video.",
    contribution:
      "Phần tôi tham gia trong đề tài nhóm gồm chuẩn bị dữ liệu, huấn luyện YOLOv8, so sánh trình theo dõi và xây ứng dụng Streamlit.",
    tools: ["Python", "YOLOv8", "ByteTrack", "Streamlit"],
    image: "/portfolio/traffic-detection-demo.png",
    imageAlt: "Ứng dụng nhận diện và theo dõi phương tiện",
    scene: "study",
    repo: "https://github.com/mnhtan/intelligent-traffic-flow-monitoring-yolov8",
  },
  {
    id: "superstore",
    name: "Global Superstore",
    category: "Power BI · Sales analytics",
    summary: "Doanh thu, lợi nhuận và thị trường đáng ưu tiên.",
    contribution:
      "Dashboard phân tích doanh thu, lợi nhuận, hiệu quả thị trường, sản phẩm và hoàn hàng trên bộ dữ liệu Global Superstore.",
    tools: ["Power BI", "DAX"],
    image: "/portfolio/superstore-overview.png",
    imageAlt: "Dashboard Global Superstore",
    scene: "study",
    repo: "https://github.com/mnhtan/powerbi-global-superstore-sales-performance",
    note: "Dự án học tập tại UniGap trên bộ dữ liệu Global Superstore.",
  },
];
