import React, { useEffect } from "react";
import Hero from "./Hero";
import AuroraReport from "./AuroraReport";
import SalesDemo from "./SalesDemo";
import { projects, PortfolioProject } from "./projectData";
import {
  Experience,
  GalleryMotion,
  Reveal,
  SceneDepth,
  EditorialStatement,
} from "./ExperienceMotion";
import "./portfolio.css";
import "./experience.css";

function Header({ detail = false }: { detail?: boolean }) {
  const home = detail ? window.location.pathname : "";
  return (
    <header className="header wrap">
      <a className="brand" href={`${home}#noi-dung`}>
        PHAN MINH TÂN
      </a>
      <nav aria-label="Điều hướng chính">
        <a href={`${home}#du-an`}>Dự án</a>
        <a href={`${home}#ve-toi`}>Hồ sơ</a>
        <a href={`${home}#nang-luc`}>Năng lực</a>
        <a href={`${home}#lien-he`}>Liên hệ</a>
      </nav>
      <span className="header-location">SALES / DATA / AI</span>
    </header>
  );
}

function ProjectArt({ project }: { project: PortfolioProject }) {
  return (
    <div className={`screen-composition screen-${project.scene}`}>
      <div className="project-screen">
        <div className="screen-bar" aria-hidden="true">
          <i />
          <i />
          <i />
          <span>{project.name}</span>
        </div>
        <img
          src={project.image}
          alt={project.imageAlt}
          loading="eager"
          decoding="async"
          width="1440"
          height="1000"
        />
      </div>
      {project.scene === "tendoo" && (
        <img
          className="speaker"
          src="/portfolio/tendoo-product.webp"
          alt="Loa thanh toán Tendoo"
          width="1000"
          height="916"
          loading="eager"
          decoding="async"
        />
      )}
      {project.scene === "landing" && (
        <span className="scene-note">BẢN DÙNG THỬ · DỮ LIỆU MẪU</span>
      )}
      {(project.scene === "crm" || project.scene === "protrack") && (
        <span className="scene-note">GIAO DIỆN THẬT · DỮ LIỆU MẪU</span>
      )}
    </div>
  );
}

function ProjectScene({
  project,
  index,
}: {
  project: PortfolioProject;
  index: number;
}) {
  return (
    <a
      href={`?project=${project.id}`}
      className={`project-scene scene-${project.scene}`}
      aria-label={`Khám phá ${project.name}`}
      onFocus={(event) => {
        // Sticky layers keep their normal-flow order for keyboard navigation.
        // Bring the focused sheet to the front instead of focusing a covered link.
        if (event.currentTarget.matches(":focus-visible")) {
          const gallery = event.currentTarget.parentElement;
          if (
            !gallery ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            return;
          const firstScene =
            gallery.querySelector<HTMLElement>(".project-scene");
          const style = getComputedStyle(firstScene || event.currentTarget);
          const step =
            event.currentTarget.offsetHeight + parseFloat(style.marginBottom);
          window.scrollTo({
            top:
              gallery.getBoundingClientRect().top +
              window.scrollY +
              index * step,
            behavior: "instant" as ScrollBehavior,
          });
        }
      }}
    >
      <SceneDepth index={index}>
        <ProjectArt project={project} />
      </SceneDepth>
      <span className="scene-number" aria-hidden="true">
        0{index + 1}
      </span>
      <div className="scene-caption">
        <div className="scene-identity">
          <p>{project.summary}</p>
          <h3>{project.name}</h3>
        </div>
        <div>
          <span>{project.category}</span>
          <span className="scene-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
      </div>
    </a>
  );
}

function Footer() {
  return (
    <footer className="footer" id="lien-he">
      <Reveal className="contact-invite wrap">
        <p className="section-title">Cùng làm điều tiếp theo.</p>
        <a className="explore-pill" href="mailto:mtann0603@gmail.com">
          Trao đổi với tôi <span>↗</span>
        </a>
      </Reveal>
      <div className="footer-panel">
        <Reveal className="footer-head">
          <a href="mailto:mtann0603@gmail.com" className="footer-title">
            CÙNG XÂY
            <br />
            <em>TIẾP.</em>
          </a>
          <a href="mailto:mtann0603@gmail.com" className="footer-email">
            mtann0603@gmail.com ↗
          </a>
        </Reveal>
        <div className="footer-bottom">
          <span>Phan Minh Tân</span>
          <a href="https://github.com/mnhtan">GitHub ↗</a>
          <a href="https://www.linkedin.com/in/mtann/">LinkedIn ↗</a>
          <a href="#noi-dung">Lên đầu ↑</a>
        </div>
      </div>
    </footer>
  );
}

function CaseStudy({ project }: { project: PortfolioProject }) {
  return (
    <>
      <Header detail />
      <main id="noi-dung" className="case-study">
        <Reveal className="case-heading wrap">
          <a className="back-link" href={`${window.location.pathname}#du-an`}>
            ← Dự án chọn lọc
          </a>
          <p className="eyebrow">{project.category}</p>
          <h1>{project.name}</h1>
          <p>{project.summary}</p>
        </Reveal>
        <div className={`case-art scene-${project.scene}`}>
          <ProjectArt project={project} />
        </div>
        <div className="case-copy wrap">
          <h2>Phần tôi phát triển.</h2>
          <div>
            <p>{project.contribution}</p>
            <p className="case-tools">{project.tools.join(" / ")}</p>
            {project.note && <p className="case-note">{project.note}</p>}
            <div className="case-links">
              {project.repo && <a href={project.repo}>Xem mã nguồn ↗</a>}
              {project.website && <a href={project.website}>Mở website ↗</a>}
            </div>
          </div>
        </div>
        {project.id === "aurora" && <AuroraReport />}
        {project.id === "amhub" && <SalesDemo />}
        <div className="case-return wrap">
          <a href={`${window.location.pathname}#du-an`}>← Xem các dự án khác</a>
        </div>
      </main>
      <Footer />
    </>
  );
}

function PortfolioContent() {
  const projectId = new URLSearchParams(window.location.search).get("project");
  const selectedProject = projects.find((project) => project.id === projectId);
  useEffect(() => {
    document.title = selectedProject
      ? `${selectedProject.name} — Phan Minh Tân`
      : "Phan Minh Tân — Portfolio";
  }, [selectedProject]);
  if (selectedProject) return <CaseStudy project={selectedProject} />;
  return (
    <>
      <a className="skip" href="#noi-dung">
        Đến nội dung
      </a>
      <Header />
      <main id="noi-dung">
        <Hero />
        <section
          className="profile wrap"
          id="ve-toi"
          aria-labelledby="profile-title"
        >
          <Reveal>
            <h2 className="section-title" id="profile-title">
              Từ thực tế, đến giải pháp.
            </h2>
          </Reveal>
          <EditorialStatement />
          <Reveal className="profile-editorial">
            <p className="profile-description">
              Là Account Manager tại Viettel với nền tảng Khoa học dữ liệu, tôi
              kết nối nhu cầu kinh doanh với web, phân tích dữ liệu và AI. Những
              dự án ở đây bắt đầu từ công việc thực tế và quá trình học tập.
            </p>
            <p className="profile-aside">SQL · Python · Power BI · Web</p>
          </Reveal>
          <details className="profile-background">
            <summary>
              Kinh nghiệm & nền tảng <span>↗</span>
            </summary>
            <dl>
              <div>
                <dt>Công việc</dt>
                <dd>Account Manager · Viettel</dd>
              </div>
              <div>
                <dt>Trải nghiệm</dt>
                <dd>Data Analyst Intern · TK Ventures · 06–08/2025</dd>
              </div>
              <div>
                <dt>Đào tạo</dt>
                <dd>Cử nhân CNTT, Khoa học dữ liệu · HUFLIT · 2025</dd>
              </div>
            </dl>
          </details>
        </section>
        <section id="du-an" className="work" aria-labelledby="work-title">
          <Reveal className="work-heading wrap">
            <span className="section-index">
              01 — SELECTED WORK / 05 PROJECTS
            </span>
            <h2 className="section-title" id="work-title">
              Dự án chọn lọc.
            </h2>
            <p>Năng lực thể hiện qua những gì tôi xây dựng.</p>
          </Reveal>
          <GalleryMotion count={5}>
            {projects.slice(0, 5).map((project, index) => (
              <ProjectScene project={project} index={index} key={project.id} />
            ))}
          </GalleryMotion>
        </section>
        <section className="other-work wrap" aria-labelledby="other-title">
          <Reveal className="other-heading">
            <h2 id="other-title">Thêm những khám phá.</h2>
            <a href="https://github.com/mnhtan">GitHub ↗</a>
          </Reveal>
          <div className="other-grid">
            {projects.slice(5).map((project) => (
              <a key={project.id} href={`?project=${project.id}`}>
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  loading="lazy"
                  width="1400"
                  height="780"
                />
                <div>
                  <h3>{project.name}</h3>
                  <span>↗</span>
                </div>
                <p>{project.category}</p>
              </a>
            ))}
          </div>
        </section>
        <section
          className="capabilities wrap"
          id="nang-luc"
          aria-labelledby="capabilities-title"
        >
          <Reveal>
            <span className="section-index">02 — CAPABILITIES</span>
            <h2 className="section-title" id="capabilities-title">
              Năng lực.
            </h2>
          </Reveal>
          <p className="capabilities-intro">
            Mỗi năng lực, một dự án để khám phá.
          </p>
          <div className="capability-list">
            {[
              [
                "Tư vấn giải pháp",
                "Tìm hiểu nhu cầu, trình bày phương án và đồng hành cùng khách hàng.",
                "Tendoo Voice",
                "tendoo",
              ],
              [
                "Web & quy trình",
                "Landing page, công cụ cho đội AM và những bước công việc có thể tự động hóa.",
                "AMHub / AM Landing",
                "amhub",
              ],
              [
                "Phân tích dữ liệu",
                "SQL, Python và Power BI để làm rõ vấn đề và ưu tiên hành động.",
                "Aurora Banking",
                "aurora",
              ],
              [
                "AI ứng dụng",
                "Xử lý dữ liệu, huấn luyện YOLOv8, tích hợp ByteTrack và demo Streamlit.",
                "Traffic Flow · Đề tài nhóm",
                "traffic",
              ],
            ].map(([title, description, proof, project], index) => (
              <Reveal key={title}>
                <a className="capability-proof" href={`?project=${project}`}>
                  <div className="capability-name">
                    <span>0{index + 1}</span>
                    <h3>{title}</h3>
                  </div>
                  <div>
                    <p>{description}</p>
                    <span className="proof-link">
                      {proof} <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default function Portfolio() {
  return (
    <Experience>
      <PortfolioContent />
    </Experience>
  );
}
