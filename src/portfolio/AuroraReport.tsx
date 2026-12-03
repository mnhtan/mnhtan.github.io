import React, { useEffect, useState } from "react";

const pages = {
  overview: [
    "Overview",
    "Tổng quan hiệu suất, khách hàng hoạt động và giá trị giao dịch.",
  ],
  customer: [
    "Customer Segment",
    "Phân khúc khách hàng, giá trị giao dịch và tiềm năng tăng trưởng.",
  ],
  merchant: [
    "Merchant",
    "Hiệu suất theo đơn vị chấp nhận thanh toán và kênh giao dịch.",
  ],
  risk: [
    "Risk",
    "Giao dịch thất bại, số dư không đủ và các nhóm rủi ro cần theo dõi.",
  ],
  insight: ["Insight", "Tổng hợp phát hiện và các hướng ưu tiên từ phân tích."],
} as const;
type Page = keyof typeof pages;
const imagePath = (page: Page) => `/portfolio/aurora-${page}.png`;

export default function AuroraReport() {
  const [selected, setSelected] = useState<Page>("overview");
  const [displayed, setDisplayed] = useState<Page>("overview");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("ready");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.src = imagePath(selected);
    setStatus("loading");
    image
      .decode()
      .then(() => {
        if (cancelled) return;
        setDisplayed(selected);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [selected, retry]);

  let caption = `${pages[displayed][0]} · ${pages[displayed][1]}`;
  if (status === "loading") caption = `Đang tải trang ${pages[selected][0]}…`;
  if (status === "error")
    caption = `Chưa tải được trang ${pages[selected][0]}. Chọn lại trang để thử hoặc mở repo.`;

  return (
    <section
      className="aurora-feature"
      id="aurora-banking"
      aria-labelledby="aurora-title"
    >
      <div className="wrap">
        <div className="aurora-heading">
          <div>
            <p className="eyebrow">SELECTED ANALYTICS / POWER BI</p>
            <h2 id="aurora-title">
              Aurora
              <br />
              <span>Banking.</span>
            </h2>
          </div>
          <div className="aurora-description">
            <p>
              Đọc sức khỏe tăng trưởng
              <br />
              qua khách hàng, giao dịch và rủi ro.
            </p>
            <a href="https://github.com/mnhtan/powerbi-aurora-banking-performance-dashboard">
              Khám phá repo ↗
            </a>
          </div>
        </div>
        <div className="aurora-viewer" aria-busy={status === "loading"}>
          <div className="aurora-toolbar">
            <span>AURORA / REPORT GALLERY</span>
            <div role="group" aria-label="Chọn trang dashboard Aurora Banking">
              {(Object.keys(pages) as Page[]).map((page) => (
                <button
                  key={page}
                  type="button"
                  data-aurora={page}
                  aria-pressed={selected === page}
                  onClick={() => {
                    setSelected(page);
                    setRetry((value) => value + 1);
                  }}
                >
                  {page === "customer" ? "Customer" : pages[page][0]}
                </button>
              ))}
            </div>
          </div>
          <a
            id="aurora-image-link"
            href={imagePath(displayed)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Mở ảnh báo cáo đầy đủ trong tab mới"
          >
            <img
              id="aurora-image"
              src={imagePath(displayed)}
              width="1315"
              height="739"
              loading="lazy"
              alt={`Trang ${pages[displayed][0]} của báo cáo Power BI Aurora Banking`}
            />
            <span className="aurora-enlarge">Xem ảnh lớn ↗</span>
          </a>
          <p id="aurora-caption" role="status">
            {caption}
          </p>
        </div>
        <div className="aurora-notes">
          <span>POWER QUERY / DATA MODEL / DAX</span>
          <span>VPAC · VALUE PER ACTIVE CUSTOMER</span>
          <span>ẢNH BÁO CÁO TỪ REPO</span>
        </div>
      </div>
    </section>
  );
}
