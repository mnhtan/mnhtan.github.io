"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  motion,
  AnimatePresence,
  MotionValue,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { motionTokens as tokens } from "./motionTokens";

const GalleryContext = createContext<{
  progress: MotionValue<number>;
  step: number;
  viewport: number;
  distance: number;
} | null>(null);

function shouldPlayOpening() {
  if (typeof window === "undefined") return false;
  if (
    window.location.hash ||
    window.location.search.includes("project=") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return false;
  try {
    return !sessionStorage.getItem("portfolio-opening-v2");
  } catch {
    return true;
  }
}

export function Experience({ children }: { children: React.ReactNode }) {
  const [opening, setOpening] = useState(shouldPlayOpening);
  const [prepared, setPrepared] = useState(false);
  const [dismissal, setDismissal] = useState<"curtain" | "keyboard">("curtain");
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    if (!opening) return;
    try {
      sessionStorage.setItem("portfolio-opening-v2", "seen");
    } catch {
      /* Storage may be disabled. */
    }
    const finish = () => setOpening(false);
    const skipWithKeyboard = () => {
      setDismissal("keyboard");
      finish();
    };
    let disposed = false;
    let scheduled = false;
    let frame = 0;
    const prepare = () => {
      if (disposed || scheduled) return;
      scheduled = true;
      // Allow font layout and the first GPU paint to settle behind the opaque
      // curtain before moving the large title. Never wait indefinitely.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (!disposed) setPrepared(true);
        });
      });
    };
    const preparationLimit = window.setTimeout(
      prepare,
      tokens.intro.prepareLimit,
    );
    document.fonts.ready.then(() => {
      if (disposed) return;
      clearTimeout(preparationLimit);
      prepare();
    });
    // Keep native input responsive while the curtain finishes its exit.
    window.addEventListener("wheel", finish, { passive: true });
    window.addEventListener("pointerdown", finish, { passive: true });
    window.addEventListener("keydown", skipWithKeyboard);
    return () => {
      disposed = true;
      clearTimeout(preparationLimit);
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", finish);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", skipWithKeyboard);
    };
  }, [opening]);
  useEffect(() => {
    if (!opening || !prepared) return;
    const timer = window.setTimeout(
      () => setOpening(false),
      tokens.intro.hold * 1000,
    );
    return () => clearTimeout(timer);
  }, [opening, prepared]);
  useEffect(() => {
    if (reduce) setOpening(false);
  }, [reduce]);

  return (
    <MotionConfig reducedMotion="user">
      {!reduce && (
        <motion.div
          className="reading-progress"
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
        />
      )}
      {!reduce && (
        <AnimatePresence custom={dismissal}>
          {opening && (
            <motion.div
              key="opening"
              className="opening-scene"
              aria-hidden="true"
              initial={{ y: 0 }}
              animate={{ y: 0 }}
              variants={{
                exit: (kind: "curtain" | "keyboard") =>
                  kind === "keyboard"
                    ? {
                        opacity: 0,
                        transition: { duration: tokens.duration.fast },
                      }
                    : {
                        y: "-101%",
                        transition: {
                          duration: tokens.duration.curtain,
                          ease: tokens.easing.curtain,
                        },
                      },
              }}
              exit="exit"
            >
              <div className="opening-top">
                <span>PHAN MINH TÂN</span>
                <span>PORTFOLIO / DATA & TECHNOLOGY</span>
              </div>
              <div className="opening-title-mask">
                <motion.p
                  initial={{ y: "105%" }}
                  animate={{ y: prepared ? 0 : "105%" }}
                  transition={{
                    duration: tokens.duration.reveal,
                    ease: tokens.easing.editorial,
                  }}
                >
                  Từ bài toán.
                  <br />
                  <em>Đến sản phẩm.</em>
                </motion.p>
              </div>
              <div className="opening-bottom">
                <span>HIỂU · XÂY DỰNG · KIỂM CHỨNG</span>
                <span>↗</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
      {children}
    </MotionConfig>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
  inline = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  inline?: boolean;
}) {
  const reduce = useReducedMotion();
  const Element = inline ? motion.span : motion.div;
  return (
    <Element
      className={className}
      initial={reduce ? false : { opacity: 0, y: tokens.distance.reveal }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: reduce ? 0 : tokens.duration.reveal,
        delay: reduce ? 0 : delay,
        ease: tokens.easing.editorial,
      }}
    >
      {children}
    </Element>
  );
}

export function GalleryMotion({
  children,
  count,
}: {
  children: React.ReactNode;
  count: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const [geometry, setGeometry] = useState({
    step: 1.23,
    viewport: 1,
    distance: count + (count - 1) * 0.23 + 1,
  });
  useLayoutEffect(() => {
    const gallery = ref.current;
    if (!gallery) return;
    const measure = () => {
      const sheet = gallery.querySelector<HTMLElement>(".project-scene");
      if (!sheet) return;
      setGeometry({
        step:
          sheet.offsetHeight + parseFloat(getComputedStyle(sheet).marginBottom),
        viewport: window.innerHeight,
        distance: gallery.offsetHeight + window.innerHeight,
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(gallery);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return (
    <GalleryContext.Provider value={{ progress: scrollYProgress, ...geometry }}>
      <div ref={ref} className="project-gallery">
        {children}
      </div>
    </GalleryContext.Provider>
  );
}

export function SceneDepth({
  children,
  index,
}: {
  children: React.ReactNode;
  index: number;
}) {
  const reduce = useReducedMotion();
  const gallery = useContext(GalleryContext)!;
  // Measure the normal-flow gallery, never the moving sticky sheet. A sticky
  // target changes its own scroll offset and can make parallax jump at pinning.
  const start = (index * gallery.step) / gallery.distance;
  const end = (index * gallery.step + gallery.viewport) / gallery.distance;
  const progress = useTransform(gallery.progress, [start, end], [0, 1]);
  const settle = useTransform(progress, (value) => (1 - value) * (1 - value));
  const scale = useTransform(settle, [0, 1], [1, tokens.scale.art]);
  const y = useTransform(settle, [0, 1], [0, tokens.distance.art]);
  return (
    <motion.div
      className="scene-depth"
      style={reduce ? undefined : { scale, y }}
    >
      {children}
    </motion.div>
  );
}

export function EditorialStatement() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 90%", "end 50%"],
  });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (
    <div className="approach-statement" ref={ref}>
      <span className="eyebrow">CÁCH TÔI LÀM VIỆC</span>
      <h3>
        <Reveal inline>Hiểu bài toán.</Reveal>
        <Reveal inline delay={0.08}>
          Làm rõ bằng dữ liệu.
        </Reveal>
        <Reveal inline delay={0.16}>
          <em>Biến thành công cụ.</em>
        </Reveal>
      </h3>
      <div className="approach-line">
        <motion.i style={{ scaleX: reduce ? 1 : scaleX }} />
      </div>
      <div className="approach-steps">
        <p>
          <span>01 / HIỂU</span>Nhu cầu từ khách hàng.
        </p>
        <p>
          <span>02 / XÂY</span>Dữ liệu, giao diện, quy trình.
        </p>
        <p>
          <span>03 / KIỂM CHỨNG</span>Tự kiểm tra và chỉnh sửa.
        </p>
      </div>
    </div>
  );
}
