"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { SERVICE_LOGOS } from "@/lib/energon-shots";
import { HOUSE_SERVICES, SERVICE_HREF } from "@/lib/environments";
import { SwapFrame } from "@/app/components/SwapFrame";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { subscribeRaf } from "@/lib/raf-hub";

const CLUSTER_STYLE = {
  pages: { logo: SERVICE_LOGOS.pages, glow: "#22d3ee", tone: "light" as const },
  barber: { logo: SERVICE_LOGOS.barber, glow: "#2563eb", tone: "navy" as const },
  clinic: { logo: SERVICE_LOGOS.clinic, glow: "#2563eb", tone: "light" as const },
  learn: { logo: SERVICE_LOGOS.learn, glow: "#7c3aed", tone: "light" as const },
  enterprise: { logo: SERVICE_LOGOS.enterprise, glow: "#58cc02", tone: "light" as const },
  gringo: { logo: SERVICE_LOGOS.gringo, glow: "#22d3ee", tone: "light" as const },
  custom: { logo: SERVICE_LOGOS.custom, glow: "#2563eb", tone: "navy" as const },
} as const;

const NODES = HOUSE_SERVICES.map((item) => ({
  key: item.key,
  title: item.title,
  line: item.short,
  ...CLUSTER_STYLE[item.key],
}));

const ORBIT_STEP = 360 / NODES.length;

export function ServiceClusterSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(-90);
  const pausedRef = useRef(false);
  const [active, setActive] = useState<(typeof NODES)[number]["key"] | null>(null);
  const [entered, setEntered] = useState(false);
  const [live, setLive] = useState(false);
  const current = NODES.find((node) => node.key === active) ?? null;

  useScrollClock(() => {
    if (entered) return;
    const section = document.getElementById("ecossistema-servicos");
    if (!section) return;
    if (reduce || section.getBoundingClientRect().top <= window.innerHeight * 0.85) setEntered(true);
  });

  useEffect(() => {
    pausedRef.current = Boolean(active);
  }, [active]);

  useEffect(() => {
    if (reduce) return;
    let last = performance.now();
    let visible = false;
    let stopRaf: (() => void) | null = null;
    const nodes = NODES.map((node) => stageRef.current?.querySelector<HTMLElement>(`[data-cluster="${node.key}"]`) ?? null);
    const tick = (now: number) => {
      if (!visible) return;
      const delta = Math.min(48, now - last);
      last = now;
      if (!pausedRef.current) angleRef.current += delta * 0.012;
      const stage = stageRef.current;
      if (!stage) return;
      const radius = stage.clientWidth < 640 ? 46 : 44;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      NODES.forEach((node, index) => {
        const el = nodes[index];
        if (!el) return;
        const angle = ((angleRef.current + index * ORBIT_STEP) * Math.PI) / 180;
        const x = (Math.cos(angle) * radius * width) / 100;
        const y = (Math.sin(angle) * radius * height) / 100;
        el.style.left = "50%";
        el.style.top = "50%";
        el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      setLive(visible);
      if (visible && !stopRaf) {
        last = performance.now();
        stopRaf = subscribeRaf(tick);
      }
      if (!visible && stopRaf) {
        stopRaf();
        stopRaf = null;
      }
    }, { rootMargin: "120px" });
    if (stageRef.current) observer.observe(stageRef.current);
    return () => {
      observer.disconnect();
      stopRaf?.();
    };
  }, [reduce]);

  return (
    <SectionShell id="ecossistema-servicos" labelledBy="cluster-heading" className="overflow-x-clip pb-36 lg:pb-0">
      <div
        ref={stageRef}
        className={`cluster-stage relative mx-auto aspect-square w-full max-w-[26rem] sm:max-w-[34rem] lg:max-w-[36rem] ${live ? "is-live" : ""}`}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 400 400" fill="none" aria-hidden>
          <circle cx="200" cy="200" r="148" stroke="rgba(37,99,235,0.34)" strokeWidth="1.15" strokeDasharray="3 8" />
        </svg>

        <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 w-[min(10.5rem,38%)] -translate-x-1/2 -translate-y-1/2 text-center sm:w-[min(13.5rem,42%)]">
          <h2 id="cluster-heading" className="headline-lg text-[clamp(1.45rem,6vw,2.8rem)]">
            {t("cluster.title")}
          </h2>
          <div className="relative mt-2 min-h-[3.6rem] sm:mt-3 sm:min-h-[3.8rem]">
            <SwapFrame
              activeKey={current?.key ?? "hint"}
              reduce={reduce}
              items={[
                { key: "hint", node: <p className="text-[13px] font-light leading-[1.4] text-[#243044] sm:text-[15px] sm:leading-[1.45]"><span className="lg:hidden">{t("cluster.hintMobile")}</span><span className="hidden lg:inline">{t("cluster.hint")}</span></p> },
                ...NODES.map((node) => ({
                  key: node.key,
                  node: (
                    <p className="text-[13px] font-light leading-[1.4] text-[#243044] sm:text-[15px] sm:leading-[1.45]">
                      <span className="block font-medium text-[#0b1220]">{t(node.title)}</span>
                      <span className="mt-0.5 block text-[#243044]">{t(node.line)}</span>
                    </p>
                  ),
                })),
              ]}
            />
          </div>
        </div>

        {NODES.map((node, index) => {
          const selected = active === node.key;
          const angle = ((-90 + index * ORBIT_STEP) * Math.PI) / 180;
          return (
            <a
              key={node.key}
              data-cluster={node.key}
              href={SERVICE_HREF[node.key]}
              className={`cluster-node absolute -translate-x-1/2 -translate-y-1/2 ${entered ? "is-in" : ""} ${selected ? "is-active" : ""}`}
              style={{
                left: `${50 + Math.cos(angle) * 46}%`,
                top: `${50 + Math.sin(angle) * 46}%`,
                transitionDelay: `${index * 70}ms`,
                zIndex: selected ? 20 : 12,
              }}
              onMouseEnter={() => setActive(node.key)}
              onMouseLeave={() => {
                if (window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) setActive(null);
              }}
              onFocus={() => setActive(node.key)}
              onBlur={() => {
                if (window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) setActive(null);
              }}
              onClick={(event) => {
                if (window.matchMedia("(min-width: 1024px) and (hover: hover)").matches) return;
                event.preventDefault();
                setActive(node.key);
                requestAnimationFrame(() => {
                  document.getElementById("cluster-open")?.scrollIntoView({ block: "center", behavior: "smooth" });
                });
              }}
            >
              <span
                className="absolute inset-[-18%] rounded-full opacity-70 blur-xl"
                style={{ background: selected ? node.glow : "rgba(37,99,235,0.28)" }}
                aria-hidden
              />
              <span
                className={`relative grid h-[5.6rem] w-[5.6rem] place-items-center overflow-hidden rounded-full border shadow-[0_16px_36px_-22px_rgba(37,99,235,0.45)] transition-transform duration-500 sm:h-[8rem] sm:w-[8rem] ${
                  node.tone === "navy" ? "border-[#e8edf5] bg-[#0b1220]" : "border-white bg-white"
                } ${selected ? "scale-110" : "scale-100"}`}
                style={{ boxShadow: selected ? `0 0 28px ${node.glow}` : undefined }}
              >
                <Image src={node.logo} alt={t(node.title)} fill className="object-contain object-center p-[6%]" sizes="160px" />
              </span>
            </a>
          );
        })}
      </div>
      {current ? (
        <div className="mx-auto mt-4 max-w-md text-center lg:hidden">
          <p className="text-[18px] font-medium text-[#0b1220]">{t(current.title)}</p>
          <p className="mt-1 text-[15px] font-light leading-[1.45] text-[#243044]">{t(current.line)}</p>
          <a id="cluster-open" href={SERVICE_HREF[current.key]} className="mt-3 inline-flex h-11 items-center rounded-full bg-[#2563eb] px-4 text-[15px] text-white">
            {t("house.open")}
          </a>
        </div>
      ) : null}
      <p className="mx-auto mt-6 max-w-xl pb-32 text-center text-[16px] font-light leading-[1.5] text-[var(--copy)] lg:pb-0">{t("cluster.body")}</p>
    </SectionShell>
  );
}
