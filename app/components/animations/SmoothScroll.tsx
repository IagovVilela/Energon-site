"use client";

import { ReactNode, useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { publishScroll, startScrollClock } from "@/lib/scroll-clock";

interface SmoothScrollProps {
  children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const stopClock = startScrollClock();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.dataset.motion = reduce ? "off" : "ready";
    if (reduce) return stopClock;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      anchors: true,
      smoothWheel: true,
    });

    const onScroll = () => {
      publishScroll(lenis.scroll, lenis.direction);
      window.dispatchEvent(
        new CustomEvent("energon-scroll", {
          detail: {
            scroll: lenis.scroll,
            direction: lenis.direction,
            progress: lenis.progress,
          },
        })
      );
    };

    lenis.on("scroll", onScroll);
    onScroll();
    const onHome = window.location.pathname === "/";
    if (!onHome) window.scrollTo(0, 0);
    const restored = onHome ? window.scrollY : 0;
    if (restored > 0) {
      window.scrollTo(0, restored);
      lenis.scrollTo(restored, { immediate: true });
      onScroll();
    }

    return () => {
      lenis.off("scroll", onScroll);
      lenis.destroy();
      stopClock();
    };
  }, []);

  return <>{children}</>;
}
