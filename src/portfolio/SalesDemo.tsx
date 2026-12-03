import React, { useEffect, useRef, useState } from "react";

const accounts = [
  {
    id: "a",
    name: "Cửa hàng mẫu A",
    need: "Thanh toán tại quầy",
    days: -1,
    prices: [490000, 790000, 1190000],
    next: "Gửi phương án thanh toán tại quầy.",
  },
  {
    id: "b",
    name: "Văn phòng mẫu B",
    need: "Gia hạn chữ ký số",
    days: 0,
    prices: [750000, 1050000, 1490000],
    next: "Gửi các phương án gia hạn để khách chọn.",
  },
  {
    id: "c",
    name: "Trung tâm mẫu C",
    need: "Hóa đơn điện tử",
    days: 2,
    prices: [320000, 620000, 980000],
    next: "So sánh các gói theo số lượng hóa đơn.",
  },
  {
    id: "d",
    name: "Cửa hàng mẫu D",
    need: "Kết nối Internet",
    days: 7,
    prices: [210000, 310000, 460000],
    next: "Chuẩn bị phương án đường truyền.",
  },
];
const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
});
const planNames = ["Cơ bản", "Tiêu chuẩn", "Mở rộng"];

export default function SalesDemo() {
  const [filter, setFilter] = useState<"all" | "due">("all");
  const [selected, setSelected] = useState("a");
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [plans, setPlans] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState("");
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const due = accounts.filter(
    (account) => account.days <= 2 && !completed.has(account.id),
  );
  const visible = filter === "due" ? due : accounts;
  const active =
    visible.find((account) => account.id === selected) || visible[0];
  const done = !!active && completed.has(active.id);
  const plan = active ? plans[active.id] || 0 : 0;

  useEffect(() => {
    if (feedback) feedbackRef.current?.focus({ preventScroll: true });
  }, [feedback]);

  function timing(account: (typeof accounts)[number]) {
    if (completed.has(account.id)) return "Đã chuẩn bị báo giá";
    if (account.days < 0) return `Quá hạn ${-account.days} ngày`;
    return account.days === 0 ? "Đến hạn hôm nay" : `Còn ${account.days} ngày`;
  }

  function reset() {
    setCompleted(new Set());
    setPlans({});
    setSelected("a");
    setFilter("all");
    setFeedback("Đã khôi phục dữ liệu mẫu.");
  }

  return (
    <section
      className="sales wrap"
      id="sales-demo"
      aria-labelledby="sales-title"
    >
      <div className="sales-heading">
        <div>
          <p className="eyebrow">THỬ MỘT QUY TRÌNH</p>
          <h2 id="sales-title">Từ cuộc gặp đến công cụ.</h2>
          <p>Chọn khách, so sánh phương án và ghi nhận bước tiếp theo.</p>
        </div>
        <span className="sales-badge">Dữ liệu giả lập</span>
      </div>
      <details className="demo-expand">
        <summary>
          Bàn làm việc của AM <span>Thử quy trình sales ↗</span>
        </summary>
        <div className="sales-console">
          <div className="sales-toolbar">
            <strong>Bàn làm việc của AM</strong>
            <p id="sales-count" role="status">
              4 khách mẫu · {due.length} cần xử lý
            </p>
            <button
              className="plain-button"
              id="sales-reset"
              onClick={reset}
              type="button"
            >
              Đặt lại demo
            </button>
          </div>
          <div className="sales-workspace">
            <div className="sales-inbox">
              <h3>Chọn khách</h3>
              <div
                className="toggle-group"
                role="group"
                aria-label="Lọc khách hàng"
              >
                {(["all", "due"] as const).map((value) => (
                  <button
                    type="button"
                    key={value}
                    data-sales-filter={value}
                    aria-pressed={filter === value}
                    onClick={() => {
                      setFilter(value);
                      setFeedback("");
                    }}
                  >
                    {value === "all" ? "Tất cả" : "Cần xử lý"}
                  </button>
                ))}
              </div>
              <ul className="sales-list">
                {visible.map((account) => (
                  <li key={account.id}>
                    <button
                      type="button"
                      data-account={account.id}
                      aria-pressed={active?.id === account.id}
                      onClick={() => {
                        setSelected(account.id);
                        setFeedback("");
                      }}
                    >
                      <strong>{account.name}</strong>
                      <span>{timing(account)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p id="sales-empty" hidden={visible.length > 0}>
                Đã xử lý hết việc cần ưu tiên. Chọn “Tất cả” để xem danh sách.
              </p>
            </div>
            {active && (
              <div className="sales-detail" id="sales-detail">
                <div className="sales-detail-heading">
                  <div>
                    <p className="category">{active.need}</p>
                    <h3>{active.name}</h3>
                  </div>
                  <span className="sales-badge">{timing(active)}</span>
                </div>
                <p className="sales-next">
                  Bước tiếp theo ·{" "}
                  {done
                    ? "Gửi phương án đã chọn và hẹn phản hồi."
                    : active.next}
                </p>
                <h4>
                  So sánh phương án <small>Giá mẫu · chưa VAT</small>
                </h4>
                <div
                  className="sales-options"
                  role="group"
                  aria-label="Chọn phương án báo giá"
                >
                  {planNames.map((name, index) => (
                    <button
                      key={name}
                      type="button"
                      data-plan={index}
                      aria-pressed={plan === index}
                      disabled={done}
                      onClick={() =>
                        setPlans((current) => ({
                          ...current,
                          [active.id]: index,
                        }))
                      }
                    >
                      <span>{name}</span>
                      <strong>{currency.format(active.prices[index])}</strong>
                    </button>
                  ))}
                </div>
                <div className="sales-total" aria-live="polite">
                  <span>Tạm tính phương án chọn</span>
                  <strong id="sales-total">
                    {currency.format(active.prices[plan])}
                  </strong>
                </div>
                <h4>Ghi nhận bước tiếp theo</h4>
                <button
                  className="button sales-submit"
                  id="sales-submit"
                  type="button"
                  disabled={done}
                  onClick={() => {
                    setCompleted((current) => new Set([...current, active.id]));
                    setFeedback(
                      `${active.name} · Đã chuẩn bị báo giá. Tiếp theo: gửi phương án và hẹn phản hồi.`,
                    );
                  }}
                >
                  {done
                    ? "Đã chuẩn bị báo giá ✓"
                    : "Ghi nhận đã chuẩn bị báo giá ✓"}
                </button>
              </div>
            )}
          </div>
          <p
            className="sales-feedback"
            id="sales-feedback"
            role="status"
            tabIndex={-1}
            ref={feedbackRef}
          >
            {feedback}
          </p>
        </div>
      </details>
    </section>
  );
}
