"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/lib/content";

const links = [
  { n: "01", label: "Work", href: "#work" },
  { n: "02", label: "Games", href: "#games" },
  { n: "03", label: "GitHub", href: "#github" },
  { n: "04", label: "About", href: "#about" },
  { n: "05", label: "Contact", href: "#contact" },
];

export default function SiteNav() {
  const [stuck, setStuck] = useState(false);
  const barRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY || document.documentElement.scrollTop;
      setStuck(y > 40);

      const bar = barRef.current;
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight || 1;
        const pct = Math.min(100, Math.max(0, (y / max) * 100));
        bar.style.width = `${pct.toFixed(2)}%`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true">
        <span ref={barRef} />
      </div>

      <header className={`nav${stuck ? " is-stuck" : ""}`}>
        <a className="nav__mark" href="#top" aria-label="Back to top">
          SM
        </a>

        <nav className="nav__links" aria-label="Sections">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              <i>{l.n}</i>
              {l.label}
            </a>
          ))}
        </nav>

        <a className="nav__cta" href={profile.github} target="_blank" rel="noreferrer noopener">
          GitHub ↗
        </a>
      </header>
    </>
  );
}
