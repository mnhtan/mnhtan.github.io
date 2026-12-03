import React, { useEffect, useRef } from "react";
import "./career-timeline.css";

const milestones = [
  {
    date: "2025",
    title: "Nền tảng Khoa học dữ liệu",
    place: "HUFLIT",
    body: "Hoàn thành chương trình Cử nhân Công nghệ thông tin, chuyên ngành Khoa học dữ liệu.",
  },
  {
    date: "06–08/2025",
    title: "Data Analyst Intern",
    place: "TK Ventures",
    body: "Đưa nền tảng phân tích dữ liệu vào môi trường làm việc qua kỳ thực tập.",
  },
  {
    date: "Hiện tại",
    title: "Account Manager",
    place: "Viettel",
    body: "Tư vấn giải pháp số cho khách hàng doanh nghiệp và phát triển công cụ hỗ trợ quy trình của đội AM.",
  },
];

export default function CareerTimeline() {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | undefined;
    let visible = false;

    function paint() {
      frame = undefined;
      if (!list || reduceMotion.matches) return;
      const { top, height } = list.getBoundingClientRect();
      const progress = height
        ? Math.min(1, Math.max(0, (window.innerHeight * 0.67 - top) / height))
        : 0;
      list.style.setProperty("--career-progress", String(progress));
    }

    function requestPaint() {
      if (visible && frame === undefined && !reduceMotion.matches) {
        frame = window.requestAnimationFrame(paint);
      }
    }

    function updatePreference() {
      if (reduceMotion.matches) {
        list?.style.removeProperty("--career-progress");
      } else {
        paint();
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestPaint();
    });
    observer.observe(list);
    window.addEventListener("scroll", requestPaint, { passive: true });
    window.addEventListener("resize", requestPaint);
    reduceMotion.addEventListener("change", updatePreference);
    paint();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", requestPaint);
      window.removeEventListener("resize", requestPaint);
      reduceMotion.removeEventListener("change", updatePreference);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="career-timeline" aria-labelledby="career-title">
      <div className="career-heading">
        <p className="section-index">HỒ SƠ / HÀNH TRÌNH</p>
        <h3 id="career-title">Từ dữ liệu đến giải pháp.</h3>
      </div>
      <ol ref={listRef} className="career-list">
        {milestones.map(({ date, title, place, body }) => (
          <li key={title}>
            <p className="career-date">{date}</p>
            <div>
              <h4>{title}</h4>
              <p className="career-place">{place}</p>
              <p className="career-copy">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
