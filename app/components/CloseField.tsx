"use client";

import { useEffect, useRef } from "react";
import { subscribeRaf } from "@/lib/raf-hub";

type Dot = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  tone: number;
  alpha: number;
};

export function CloseField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stopRaf: (() => void) | null = null;
    let dots: Dot[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || window.innerWidth;
      height = parent?.clientHeight || 640;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = width < 700 ? 140 : 420;
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.16,
        tone: Math.random() > 0.72 ? 1 : 0,
        alpha: 0.18 + Math.random() * 0.42,
      }));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const dot of dots) {
        context.beginPath();
        context.fillStyle = dot.tone
          ? `rgba(34, 211, 238, ${dot.alpha})`
          : `rgba(37, 99, 235, ${dot.alpha * 0.55})`;
        context.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
        context.fill();
        if (!reduce) {
          dot.x += dot.vx;
          dot.y += dot.vy;
          if (dot.x < -4) dot.x = width + 4;
          if (dot.x > width + 4) dot.x = -4;
          if (dot.y < -4) dot.y = height + 4;
          if (dot.y > height + 4) dot.y = -4;
        }
      }
    };

    const start = () => {
      if (reduce || stopRaf) return;
      stopRaf = subscribeRaf(() => draw());
    };
    const stop = () => {
      stopRaf?.();
      stopRaf = null;
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start();
      else stop();
    });

    resize();
    draw();
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0" aria-hidden />;
}
