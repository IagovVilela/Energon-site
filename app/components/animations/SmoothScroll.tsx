"use client";

import { ReactNode, useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { subscribeRaf } from "@/lib/raf-hub";
import { publishScroll, scrollPageTo, setPageScroller, startScrollClock } from "@/lib/scroll-clock";

interface SmoothScrollProps {
  children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const stopClock = startScrollClock();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4;
    document.documentElement.dataset.motion = reduce ? "off" : "ready";
    if (reduce || weak) return stopClock;

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      anchors: true,
      smoothWheel: true,
    });
    setPageScroller(lenis);

    let stopRaf: (() => void) | null = null;
    let idleFrames = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      if (lenis.isScrolling) idleFrames = 0;
      else idleFrames += 1;
      if (idleFrames > 3) {
        stopRaf?.();
        stopRaf = null;
        idleFrames = 0;
      }
    };
    const kick = () => {
      if (!stopRaf) stopRaf = subscribeRaf(tick);
    };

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
      if (lenis.isScrolling) kick();
    };

    lenis.on("scroll", onScroll);
    window.addEventListener("wheel", kick, { passive: true });
    window.addEventListener("touchstart", kick, { passive: true });
    onScroll();
    const onHome = window.location.pathname === "/";
    const forceTop = onHome && sessionStorage.getItem("energon-home-top") === "1";
    if (forceTop) {
      sessionStorage.removeItem("energon-home-top");
      sessionStorage.removeItem("energon-home-scroll");
      scrollPageTo(0);
    }
    if (!onHome) scrollPageTo(0);
    const restored = onHome && !forceTop ? window.scrollY : 0;
    if (restored > 0) {
      window.scrollTo(0, restored);
      lenis.scrollTo(restored, { immediate: true });
      onScroll();
    }

    return () => {
      stopRaf?.();
      window.removeEventListener("wheel", kick);
      window.removeEventListener("touchstart", kick);
      lenis.off("scroll", onScroll);
      setPageScroller(null);
      lenis.destroy();
      stopClock();
    };
  }, []);

  return <>{children}</>;
}
