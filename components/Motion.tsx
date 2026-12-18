"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type MotionProps = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Positive values drift up the page, negative down. 0.1 is subtle. */
  speed?: number;
  as?: "div" | "span" | "em" | "p" | "li" | "figure" | "article" | "section" | "header" | "h2";
};

/**
 * Layer that moves at its own speed against the scroll.
 * JS only writes --py; each element composes its own transform in CSS.
 */
export function Parallax({ children, className, style, speed = 0.1, as = "div" }: MotionProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let y = 0;
    let ticking = false;

    const frame = () => {
      ticking = false;
      const vh = window.innerHeight || 1;
      const damp = window.innerWidth < 900 ? 0.55 : 1;
      const rect = el.getBoundingClientRect();
      // rect.top already includes the offset we applied last frame — subtract it
      // so the measurement is the untransformed position.
      const offset = rect.top - y + rect.height / 2 - vh / 2;
      const cap = vh * 0.9;
      y = Math.max(-cap, Math.min(cap, -offset * speed * damp));
      el.style.setProperty("--py", `${y.toFixed(2)}px`);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    frame();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [speed]);

  const Tag = as as "div";

  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} style={style} data-speed="">
      {children}
    </Tag>
  );
}

/** Fades and lifts its children in the first time they enter the viewport. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}: MotionProps & { delay?: number }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as as "div";

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      className={`reveal ${className}`.trim()}
      style={{ "--d": `${delay}s` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}
