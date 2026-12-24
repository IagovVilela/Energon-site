"use client";

import { useEffect, useRef } from "react";
import { subscribeRaf } from "@/lib/raf-hub";

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  hue: number;
  alpha: number;
};

export function HeroField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stopRaf: (() => void) | null = null;
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || window.innerWidth;
      height = parent?.clientHeight || window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = Array.from({ length: width < 700 ? 70 : 120 }, () => {
        const speck = Math.random() > 0.45;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: speck ? 0.7 + Math.random() * 1.4 : 2.4 + Math.random() * 8,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.03 - Math.random() * 0.14,
          hue: Math.random() > 0.62 ? 190 : Math.random() > 0.45 ? 222 : 262,
          alpha: speck ? 0.22 + Math.random() * 0.4 : 0.12 + Math.random() * 0.32,
        };
      });
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        const glowRadius = particle.r < 2.2 ? particle.r * 2.2 : particle.r * 5.4;
        const glow = context.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          glowRadius
        );
        glow.addColorStop(0, `hsla(${particle.hue}, 85%, 92%, ${particle.alpha})`);
        glow.addColorStop(0.45, `hsla(${particle.hue}, 70%, 82%, ${particle.alpha * 0.35})`);
        glow.addColorStop(1, `hsla(${particle.hue}, 70%, 80%, 0)`);
        context.fillStyle = glow;
        context.beginPath();
        context.arc(particle.x, particle.y, glowRadius, 0, Math.PI * 2);
        context.fill();

        if (!reduce) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.y < -12) particle.y = height + 12;
          if (particle.x < -12) particle.x = width + 12;
          if (particle.x > width + 12) particle.x = -12;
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

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-0" aria-hidden />;
}
