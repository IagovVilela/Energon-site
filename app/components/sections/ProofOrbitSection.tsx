"use client";

import { useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { ORBIT_LOGOS } from "@/lib/energon-shots";
import { SERVICE_HREF } from "@/lib/environments";
import { useScrollClock } from "@/app/hooks/useScrollClock";

const ORBIT_ITEMS = [
  { key: "barber", src: ORBIT_LOGOS.barber, alt: "BARBERNEGON", size: 156, radius: 40, angle: 6, tone: "navy" as const, href: SERVICE_HREF.barber },
  { key: "pages", src: ORBIT_LOGOS.pages, alt: "Enerpages", size: 148, radius: 36, angle: 46, tone: "light" as const, href: SERVICE_HREF.pages },
  { key: "clinic", src: ORBIT_LOGOS.clinic, alt: "Gestor de Consultas", size: 156, radius: 41, angle: 86, tone: "light" as const, href: SERVICE_HREF.clinic },
  { key: "learn", src: ORBIT_LOGOS.learn, alt: "Aprenda Aqui", size: 140, radius: 35, angle: 126, tone: "light" as const, href: SERVICE_HREF.learn },
  { key: "portfolio", src: ORBIT_LOGOS.portfolio, alt: "Portfólio", size: 152, radius: 39, angle: 166, tone: "light" as const, href: "#portfolio" },
  { key: "treino", src: ORBIT_LOGOS.treino, alt: "Treino e nutrição", size: 144, radius: 36, angle: 206, tone: "light" as const, href: "#portfolio" },
  { key: "gastos", src: ORBIT_LOGOS.gastos, alt: "Gestor de Gastos", size: 152, radius: 41, angle: 246, tone: "light" as const, href: "#portfolio" },
  { key: "review", src: ORBIT_LOGOS.review, alt: "Review WEB", size: 146, radius: 36, angle: 290, tone: "light" as const, href: "#portfolio" },
  { key: "gringo", src: ORBIT_LOGOS.gringo, alt: "GringoTell", size: 140, radius: 38, angle: 330, tone: "light" as const, href: "#portfolio" },
];

export function ProofOrbitSection() {
  const { t } = useLanguage();
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);

  useScrollClock(() => {
    if (entered) return;
    const section = document.getElementById("destaques");
    if (!section) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || section.getBoundingClientRect().top <= window.innerHeight * 0.85) setEntered(true);
  });

  return (
    <SectionShell id="destaques" labelledBy="destaques-heading" className="overflow-visible">
      <div className="grid items-end gap-8 lg:grid-cols-12">
        <h2 id="destaques-heading" className="headline-lg lg:col-span-6">
          {t("hero.showcase.title")}
        </h2>
        <p className="max-w-md text-[18px] font-light leading-[1.5] text-[var(--ink-soft)] lg:col-span-6 lg:justify-self-end">
          {t("hero.showcase.subtitle")}
        </p>
      </div>

      <div className="relative mx-auto mt-8 aspect-square w-full max-w-[22.5rem] sm:max-w-[28rem] lg:mt-2 lg:max-w-[40rem]">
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
                width: `clamp(4.5rem, ${item.size / 10.4}vw, ${item.size}px)`,
                height: `clamp(4.5rem, ${item.size / 10.4}vw, ${item.size}px)`,
                left: `${50 + Math.cos(((item.angle - 90) * Math.PI) / 180) * item.radius}%`,
                top: `${50 + Math.sin(((item.angle - 90) * Math.PI) / 180) * item.radius}%`,
                transform: "translate(-50%, -50%)",
                zIndex: highlighted ? 30 : 8 + (index % 5),
                transitionDelay: `${index * 70}ms`,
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
              <span
                className="orbit-float block h-full w-full"
                style={{
                  animationDelay: `${index * 0.37}s`,
                  animationDuration: `${5.2 + (index % 4) * 0.45}s`,
                  animationPlayState: paused ? "paused" : "running",
                }}
              >
                <span
                  className={`relative grid h-full w-full place-items-center overflow-hidden rounded-full border-[4px] shadow-[0_18px_40px_-22px_rgba(37,99,235,0.5)] transition-[transform,box-shadow] duration-500 ${
                    item.tone === "navy" ? "border-[#e8edf5] bg-[#0b1220]" : "border-white bg-white"
                  } ${highlighted ? "scale-110 shadow-[0_24px_48px_-16px_rgba(37,99,235,0.55)]" : ""}`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    className={item.tone === "navy" ? "object-contain object-center p-[3%]" : "object-contain object-center p-[6%]"}
                    sizes="180px"
                  />
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </SectionShell>
  );
}
