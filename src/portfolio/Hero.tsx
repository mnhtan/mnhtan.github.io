import React, { useEffect, useRef } from "react";
import { mountWaterLens } from "./waterLens";

export default function Hero() {
  const titleAreaRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (
      !titleAreaRef.current ||
      !titleRef.current ||
      !canvasRef.current ||
      !toggleRef.current
    )
      return;
    return mountWaterLens({
      titleArea: titleAreaRef.current,
      title: titleRef.current,
      canvas: canvasRef.current,
      toggle: toggleRef.current,
    });
  }, []);
  return (
    <section className="atelier-opening wrap" aria-labelledby="page-title">
      <div className="hero-overline">
        <span>PORTFOLIO / DATA & TECHNOLOGY</span>
        <span>VIETNAM · PHAN MINH TÂN</span>
      </div>
      <div className="liquid-title" id="liquid-title" ref={titleAreaRef}>
        <h1 id="page-title" ref={titleRef}>
          PHAN MINH TÂN
        </h1>
      </div>
      <div className="atelier-intro">
        <p>
          Hiểu kinh doanh. Xây bằng công nghệ.
          <br />
          <span>Account Manager tại Viettel · Nền tảng Data & AI</span>
        </p>
        <a className="explore-pill" href="#du-an">
          Khám phá dự án <span aria-hidden="true">↘</span>
        </a>
      </div>
      <div className="atelier-foot">
        <a className="hero-scroll" href="#ve-toi">
          <span aria-hidden="true">↓</span> Khám phá góc nhìn của tôi
        </a>
        <button
          id="water-toggle"
          ref={toggleRef}
          type="button"
          aria-pressed="true"
          hidden
        >
          Tắt giọt nước
        </button>
      </div>
      <canvas id="water-lens" ref={canvasRef} aria-hidden="true"></canvas>
    </section>
  );
}
