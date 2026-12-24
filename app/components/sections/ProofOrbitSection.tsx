"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { SERVICE_HREF } from "@/lib/environments";
import { ORBIT_LOGOS } from "@/lib/energon-shots";
import { useScrollClock } from "@/app/hooks/useScrollClock";

const ORBIT_ITEMS = [
  { key: "barber", src: ORBIT_LOGOS.barber, alt: "BARBERNEGON", size: 156, radius: 40, angle: 6, href: SERVICE_HREF.barber, tone: "dark" },
  { key: "pages", src: ORBIT_LOGOS.pages, alt: "Enerpages", size: 148, radius: 36, angle: 46, href: SERVICE_HREF.pages, tone: "light" },
  { key: "clinic", src: ORBIT_LOGOS.clinic, alt: "Gestor de Consultas", size: 156, radius: 41, angle: 86, href: SERVICE_HREF.clinic, tone: "light" },
  { key: "learn", src: ORBIT_LOGOS.learn, alt: "Aprenda Aqui", size: 140, radius: 35, angle: 126, href: SERVICE_HREF.learn, tone: "dark" },
  { key: "portfolio", src: ORBIT_LOGOS.portfolio, altKey: "nav.portfolio", size: 152, radius: 39, angle: 166, href: "#portfolio", tone: "dark" },
  { key: "gastos", src: ORBIT_LOGOS.gastos, alt: "Gestor de Gastos", size: 144, radius: 36, angle: 206, href: "#portfolio", tone: "dark" },
  { key: "review", src: ORBIT_LOGOS.review, alt: "Review WEB", size: 152, radius: 41, angle: 246, href: "#portfolio", tone: "dark" },
  { key: "gringo", src: ORBIT_LOGOS.gringo, alt: "GringoTell", size: 146, radius: 36, angle: 290, href: SERVICE_HREF.gringo, tone: "dark" },
  { key: "custom", src: ORBIT_LOGOS.custom, altKey: "house.custom.title", size: 140, radius: 38, angle: 330, href: SERVICE_HREF.custom, tone: "dark" },
] as const;

function orbitLabel(item: (typeof ORBIT_ITEMS)[number], t: (key: string) => string) {
  return "altKey" in item ? t(item.altKey) : item.alt;
}

export function ProofOrbitSection() {
  const { t } = useLanguage();
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);
  const [live, setLive] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const current = ORBIT_ITEMS.find((item) => item.key === active) ?? null;

  useScrollClock(() => {
    if (entered) return;
    const section = document.getElementById("destaques");
    if (!section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || section.getBoundingClientRect().top <= window.innerHeight * 0.85) setEntered(true);
  });

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setLive(Boolean(entry?.isIntersecting)),
      { rootMargin: "80px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <SectionShell id="destaques" labelledBy="destaques-heading" className="overflow-x-clip">
      <div className="grid items-end gap-8 lg:grid-cols-12">
        <h2 id="destaques-heading" className="headline-lg lg:col-span-6">
          {t("hero.showcase.title")}
        </h2>
        <p className="max-w-md text-[18px] font-light leading-[1.5] text-[var(--ink-soft)] lg:col-span-6 lg:justify-self-end">
          {t("hero.showcase.subtitle")}
        </p>
      </div>

      <div ref={stageRef} className={`orbit-stage relative mx-auto mt-5 aspect-square w-full max-w-[22rem] overflow-visible pb-10 sm:max-w-[28rem] lg:mt-2 lg:max-w-[40rem] ${live ? "is-live" : ""}`}>
        <div className="absolute left-1/2 top-1/2 z-20 h-[8.5rem] w-[8.5rem] -translate-x-1/2 -translate-y-1/2 sm:h-44 sm:w-44 lg:h-60 lg:w-60">
          <span className="absolute inset-[-18%] rounded-full bg-[linear-gradient(135deg,#22d3ee,#2563eb_50%,#7c3aed)] opacity-55 blur-2xl" aria-hidden />
          <Image src="/brand/energon-e-3d-hero.webp" alt="" width={360} height={360} className="relative h-full w-full object-contain" />
        </div>

        {ORBIT_ITEMS.map((item, index) => {
          const highlighted = active === item.key;
          return (
            <a
              key={item.key}
              href={item.href}
              className={`orbit-chip absolute ${entered ? "is-in" : ""}`}
              style={{
                width: `clamp(4.25rem, ${item.size / 11.2}vw, ${item.size}px)`,
                height: `clamp(4.25rem, ${item.size / 11.2}vw, ${item.size}px)`,
                left: `${50 + Math.cos(((item.angle - 90) * Math.PI) / 180) * item.radius}%`,
                top: `${50 + Math.sin(((item.angle - 90) * Math.PI) / 180) * item.radius}%`,
                transform: "translate(-50%, -50%)",
                zIndex: highlighted ? 30 : 8 + (index % 5),
                transitionDelay: `${index * 70}ms`,
              }}
              onClick={(event) => {
                const touch = window.matchMedia("(hover: none), (max-width: 1023px)").matches;
                if (!touch) return;
                if (active !== item.key) {
                  event.preventDefault();
                  setPaused(true);
                  setActive(item.key);
                }
              }}
              onMouseEnter={() => {
                setPaused(true);
                setActive(item.key);
              }}
              onMouseLeave={() => {
                setPaused(false);
                setActive(null);
              }}
              onFocus={() => {
                setPaused(true);
                setActive(item.key);
              }}
              onBlur={() => {
                setPaused(false);
                setActive(null);
              }}
            >
              <span className="orbit-label pointer-events-none absolute left-1/2 top-[calc(100%+0.35rem)] z-10 w-max max-w-[7.5rem] -translate-x-1/2 text-center text-[11px] font-medium leading-tight text-[#0b1220] sm:text-[12px]">
                {orbitLabel(item, t)}
              </span>
              <span
                className="orbit-float block h-full w-full"
                style={{
                  animationDelay: `${index * 0.37}s`,
                  animationDuration: `${5.2 + (index % 4) * 0.45}s`,
                  animationPlayState: paused || !live ? "paused" : "running",
                }}
              >
                <span
                  className={`relative grid h-full w-full place-items-center overflow-hidden rounded-full border-[4px] border-white shadow-[0_18px_40px_-22px_rgba(37,99,235,0.5)] transition-[transform,box-shadow] duration-500 ${
                    item.tone === "light" ? "bg-[#f4f1ea]" : "bg-black"
                  } ${highlighted ? "scale-110 shadow-[0_24px_48px_-16px_rgba(37,99,235,0.55)]" : ""}`}
                >
                  <Image src={item.src} alt={orbitLabel(item, t)} fill className="object-contain object-center p-[8%]" sizes="180px" />
                </span>
              </span>
            </a>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {current ? orbitLabel(current, t) : ""}
      </p>
    </SectionShell>
  );
}
