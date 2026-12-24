"use client";

import { useRef, useState } from "react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { useScrollClock } from "@/app/hooks/useScrollClock";

const PAIRS = [
  { pain: "1", outcome: "1" },
  { pain: "2", outcome: "4" },
  { pain: "3", outcome: "3" },
  { pain: "4", outcome: "2" },
] as const;

export function HeroOutcomeBridge() {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);

  useScrollClock(() => {
    const nodes = itemRefs.current.filter((node): node is HTMLElement => Boolean(node));
    if (nodes.length === 0) return;
    const line = window.innerHeight * 0.5;
    let next = 0;
    let best = Number.POSITIVE_INFINITY;
    nodes.forEach((node, index) => {
      const box = node.getBoundingClientRect();
      const distance = Math.abs((box.top + box.bottom) / 2 - line);
      if (distance < best) {
        best = distance;
        next = index;
      }
    });
    setActive((current) => {
      if (next === current) return current;
      const currentNode = nodes[current];
      if (!currentNode) return next;
      const box = currentNode.getBoundingClientRect();
      const currentDistance = Math.abs((box.top + box.bottom) / 2 - line);
      if (currentDistance < best + 48) return current;
      return next;
    });
  });

  return (
    <SectionShell id="resultados" labelledBy="resultados-heading" className="overflow-x-clip">
      <div className="mb-8 grid items-end gap-6 lg:grid-cols-12">
        <h2 id="resultados-heading" className="headline-lg min-w-0 lg:col-span-7">
          {t("bridge.title")}
        </h2>
        <p className="max-w-md text-[18px] font-light leading-[1.5] text-[var(--ink-soft)] lg:col-span-5 lg:justify-self-end">
          {t("bridge.pains.label")}
        </p>
      </div>

      <div className="grid gap-4">
        {PAIRS.map((pair, index) => {
          const selected = index === active;
          return (
            <article
              key={pair.pain}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              className={`grid grid-cols-1 items-start gap-3 overflow-hidden rounded-2xl px-4 py-4 transition-colors duration-500 lg:grid-cols-3 lg:gap-8 lg:px-7 lg:py-6 ${
                selected ? "bg-[#e3edfb]" : "bg-white"
              }`}
            >
              <p className={`flex min-w-0 items-start gap-3 overflow-hidden text-[16px] font-light leading-[1.5] ${selected ? "text-[#243044]" : "text-[#3a4a63]"}`}>
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#2563eb]" aria-hidden />
                <span className="min-w-0 break-words">{t(`bridge.pain${pair.pain}`)}</span>
              </p>
              <h3 className={`min-w-0 overflow-hidden break-words font-display text-[28px] leading-[1.15] transition-colors duration-500 lg:text-[34px] ${selected ? "text-[#0b1220]" : "text-[#3a4a63]"}`}>
                {t(`bridge.outcome${pair.outcome}.title`)}
              </h3>
              <p className={`min-w-0 overflow-hidden break-words rounded-xl px-3 py-2 text-[16px] font-light leading-[1.5] transition-colors duration-500 ${selected ? "bg-[#d6f3fb] text-[#243044]" : "text-[#3a4a63]"}`}>
                {t(`bridge.outcome${pair.outcome}.desc`)}
              </p>
            </article>
          );
        })}
      </div>
    </SectionShell>
  );
}
