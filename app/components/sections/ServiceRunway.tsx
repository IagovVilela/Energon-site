"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { SEGMENT_SHOTS } from "@/lib/energon-shots";
import { SEGMENT_HREF } from "@/lib/environments";
import { useScrollClock } from "@/app/hooks/useScrollClock";

const SEGMENTS = [
  { key: "barber" },
  { key: "clinic" },
  { key: "law" },
  { key: "shop" },
  { key: "provider" },
] as const;

export function ServiceRunway() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const rowRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const hovering = useRef(false);
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    SEGMENTS.forEach((segment) => {
      const image = new window.Image();
      image.src = SEGMENT_SHOTS[segment.key].src;
    });
  }, []);

  useEffect(() => {
    if (reduce) {
      setExpanded(active);
      return;
    }
    if (expanded === active) return;
    setExpanded(-1);
    const timer = window.setTimeout(() => setExpanded(active), 220);
    return () => window.clearTimeout(timer);
  }, [active, expanded, reduce]);

  useScrollClock(() => {
    if (hovering.current) return;
    const line = window.innerHeight * 0.5;
    let next = 0;
    let best = Number.POSITIVE_INFINITY;
    rowRefs.current.forEach((row, index) => {
      if (!row) return;
      const box = row.getBoundingClientRect();
      const mid = (box.top + box.bottom) / 2;
      const distance = Math.abs(mid - line);
      if (distance < best) {
        best = distance;
        next = index;
      }
    });
    setActive((current) => {
      if (next === current) return current;
      const currentRow = rowRefs.current[current];
      if (!currentRow) return next;
      const box = currentRow.getBoundingClientRect();
      const currentDistance = Math.abs((box.top + box.bottom) / 2 - line);
      if (currentDistance < best + 72) return current;
      return next;
    });
  });

  const collapse = ready && !reduce;

  return (
    <SectionShell id="servicos" labelledBy="servicos-heading" className="overflow-visible">
      <div className="mb-8 grid items-end gap-4 lg:mb-10 lg:grid-cols-12">
        <h2 id="servicos-heading" className="headline-lg lg:col-span-6">
          {t("segments.title")}
        </h2>
        <p className="max-w-md text-[18px] font-light leading-[1.5] text-[var(--ink-soft)] lg:col-span-6 lg:justify-self-end">
          {t("segments.subtitle")}
        </p>
      </div>

      <div
        className="border-t border-[#c7d5e8]"
        onMouseLeave={() => {
          hovering.current = false;
        }}
      >
        {SEGMENTS.map((segment, index) => {
          const selected = index === active;
          const open = !collapse || index === expanded;
          const shot = SEGMENT_SHOTS[segment.key];
          const labeled = "labeled" in shot && shot.labeled;
          const label = labeled ? null : shot.kind === "illustration" ? t("shot.illustration") : shot.kind === "example" ? t("shot.example") : null;
          return (
            <a
              key={segment.key}
              href={SEGMENT_HREF[segment.key]}
              ref={(node) => {
                rowRefs.current[index] = node;
              }}
              onMouseEnter={() => {
                hovering.current = true;
                setActive(index);
              }}
              onFocus={() => setActive(index)}
              className={`grid w-full grid-cols-[7.25rem_1fr_auto] items-center gap-4 border-b border-[#c7d5e8] px-3 text-left sm:grid-cols-[10.5rem_1fr_auto] sm:gap-6 sm:px-5 ${
                selected ? "rounded-[18px] bg-[#e7f0fb] py-5 sm:py-6" : "bg-transparent py-4 sm:py-5"
              }`}
              aria-current={selected ? "true" : undefined}
              data-active={selected ? "true" : "false"}
              data-expanded={open ? "true" : "false"}
            >
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-[#eef3fa]">
                {label ? (
                  <span className="absolute inset-x-1.5 bottom-1.5 z-10 rounded-full bg-white px-1 py-0.5 text-center text-[9px] font-medium leading-none text-[#2563eb] shadow-sm sm:text-[10px]">
                    {label}
                  </span>
                ) : null}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.src}
                  alt=""
                  className={`h-full w-full object-cover object-[center_28%] ${selected || !collapse ? "grayscale-0" : "grayscale"}`}
                />
              </span>
              <span>
                <span className={`block font-display text-[26px] font-medium leading-none sm:text-[34px] lg:text-[40px] ${selected || !collapse ? "text-[#0b1220]" : "text-[#6d829c]"}`}>
                  {t(`segments.${segment.key}.title`)}
                </span>
                <span
                  className={`grid ${open ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                  style={{
                    transition: reduce ? "none" : "grid-template-rows 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.16s linear",
                  }}
                >
                  <span className="overflow-hidden">
                    <span className="block max-w-xl text-[15px] font-light leading-[1.5] text-[var(--copy)] sm:text-[16px]">
                      {t(`segments.${segment.key}.line`)}
                    </span>
                    <span className="mt-1 block text-[14px] text-[#2563eb]">{t(`segments.${segment.key}.service`)}</span>
                    <span className="mt-1 block text-[13px] text-[#2563eb]">{t("house.signature")}</span>
                  </span>
                </span>
              </span>
              <ArrowRight
                className={`h-7 w-10 sm:h-8 sm:w-14 ${selected ? "text-[#2563eb]" : "text-[#6d829c]"}`}
                strokeWidth={selected ? 2 : 1.6}
                aria-hidden
              />
            </a>
          );
        })}
      </div>
    </SectionShell>
  );
}
