"use client";

import { useEffect, useRef } from "react";

function insideE(x: number, y: number) {
  const stem = x >= 0.18 && x <= 0.4 && y >= 0.12 && y <= 0.88;
  const top = x >= 0.18 && x <= 0.82 && y >= 0.12 && y <= 0.3;
  const mid = x >= 0.18 && x <= 0.68 && y >= 0.42 && y <= 0.58;
  const bot = x >= 0.18 && x <= 0.82 && y >= 0.7 && y <= 0.88;
  return stem || top || mid || bot;
}

export function DotMark() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let progress = reduce ? 1 : 0;
    const started = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || 280;
      height = parent?.clientHeight || 320;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      if (!reduce) {
        const elapsed = (performance.now() - started) / 1400;
        progress = Math.min(1, elapsed);
      }
      const cols = 22;
      const rows = 26;
      const ease = 1 - Math.pow(1 - progress, 3);
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const u = (col + 0.5) / cols;
          const v = (row + 0.5) / rows;
          if (!insideE(u, v)) continue;
          const x = width * (0.12 + u * 0.76);
          const y = height * (0.08 + v * 0.84);
          const scatterX = x + (1 - ease) * Math.sin(col * 1.7 + row) * 46;
          const scatterY = y + (1 - ease) * Math.cos(row * 1.3 + col) * 36;
          context.beginPath();
          context.fillStyle = `rgba(37, 99, 235, ${0.25 + ease * 0.7})`;
          context.arc(scatterX, scatterY, 3.6, 0, Math.PI * 2);
          context.fill();
        }
      }
      if (!reduce && progress < 1) frame = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          draw();
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    const onResize = () => {
      resize();
      progress = 1;
      draw();
    };

    resize();
    observer.observe(canvas);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="relative h-[20rem] w-full max-w-[26rem] lg:h-[28rem]" aria-hidden>
      <canvas ref={ref} className="h-full w-full" />
    </div>
  );
}
