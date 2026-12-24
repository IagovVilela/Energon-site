"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionTransition } from "@/app/components/animations/SectionTransition";
import { SectionHeader, SectionShell } from "@/app/components/layout/SectionShell";
import { HOUSE_SHOTS } from "@/lib/energon-shots";
import { useScrollClock } from "@/app/hooks/useScrollClock";

const STEP_SHOTS = [
  HOUSE_SHOTS.barber.desktop,
  HOUSE_SHOTS.pages.desktop,
  HOUSE_SHOTS.clinic.desktop,
  HOUSE_SHOTS.custom.desktop,
] as const;

const MARKS = [
  "from-[#22d3ee] to-[#2563eb]",
  "from-[#2563eb] to-[#7c3aed]",
  "from-[#7c3aed] to-[#22d3ee]",
  "from-[#0b1220] to-[#2563eb]",
] as const;

export function ProcessSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const desktopListRef = useRef<HTMLOListElement>(null);
  const mobileFillRef = useRef<HTMLSpanElement>(null);
  const desktopFillRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(0);
  const [litCount, setLitCount] = useState(0);

  const steps = [
    { number: "01", title: t("process.step1.title"), description: t("process.step1.desc") },
    { number: "02", title: t("process.step2.title"), description: t("process.step2.desc") },
    { number: "03", title: t("process.step3.title"), description: t("process.step3.desc") },
    { number: "04", title: t("process.step4.title"), description: t("process.step4.desc") },
  ];

  useScrollClock(() => {
    const mobile = window.innerWidth < 1024;
    const list = mobile ? listRef.current : desktopListRef.current;
    if (!list) return;
    if (reduce) {
      progressRef.current = 1;
      if (mobileFillRef.current) mobileFillRef.current.style.transform = "scaleY(1)";
      if (desktopFillRef.current) desktopFillRef.current.style.transform = "scaleY(1)";
      setLitCount(steps.length);
      return;
    }
    const rect = list.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const start = window.innerHeight * 0.8;
    const end = window.innerHeight * 0.45;
    const travel = Math.max(1, rect.height - (start - end));
    const next = Math.min(1, Math.max(0, (start - rect.top) / travel));
    if (Math.abs(progressRef.current - next) >= 0.004) {
      progressRef.current = next;
      const fill = mobile ? mobileFillRef.current : desktopFillRef.current;
      if (fill) fill.style.transform = `scaleY(${next})`;
    }

    const cards = [...list.querySelectorAll<HTMLElement>("[data-process-step]")];
    const line = window.innerHeight * 0.5;
    let best = 0;
    let distance = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const box = card.getBoundingClientRect();
      const gap = Math.abs((box.top + box.bottom) / 2 - line);
      if (gap < distance) {
        distance = gap;
        best = index;
      }
    });
    setActive((current) => (current === best ? current : best));
    const nextLit = steps.reduce((count, _step, index) => (
      next >= index / Math.max(1, steps.length - 1) - 0.02 ? index + 1 : count
    ), 0);
    setLitCount((current) => (current === nextLit ? current : nextLit));
  });

  return (
    <SectionTransition variant="none">
      <SectionShell id="processo" tone="default" labelledBy="processo-heading" className="overflow-visible pb-28 lg:pb-0">
        <SectionHeader
          label={t("nav.process")}
          title={
            <span id="processo-heading">
              <span className="title-split">
                <span>{t("process.title.prefix")}</span>
                <span className="title-wash">{t("process.title.highlight")}</span>
              </span>
            </span>
          }
          subtitle={t("process.subtitle")}
          className="max-w-none"
        />

        <ol ref={listRef} className="relative grid gap-4 pl-8 lg:hidden">
          <span className="pointer-events-none absolute bottom-4 left-[0.7rem] top-4 w-px bg-[#c7d5e8]" aria-hidden />
          <span
            ref={mobileFillRef}
            className="pointer-events-none absolute bottom-4 left-[0.7rem] top-4 w-px origin-top bg-[linear-gradient(180deg,#22d3ee,#2563eb_50%,#7c3aed)]"
            style={{ transform: `scaleY(${reduce ? 1 : 0})` }}
            aria-hidden
          />
          {steps.map((step, index) => {
            const selected = index === active;
            const expanded = open === index;
            return (
              <li key={step.number} className="relative">
                <span
                  className={`absolute -left-8 top-6 z-10 grid h-6 w-6 place-items-center rounded-full ${selected || reduce || litCount > index ? "bg-[#2563eb]" : "bg-white ring-1 ring-[#c7d5e8]"}`}
                  aria-hidden
                />
                <button
                  type="button"
                  data-process-step
                  onClick={() => setOpen(index)}
                  className={`w-full rounded-[24px] px-5 py-5 text-left ${selected ? "bg-[#e7f0fb]" : "bg-white"}`}
                  aria-expanded={expanded}
                >
                  <span className={`mb-4 block h-24 rounded-[18px] bg-gradient-to-br ${MARKS[index]}`} aria-hidden>
                    <span className="block h-full w-full opacity-80" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.45), transparent 42%), linear-gradient(90deg, transparent 48%, rgba(255,255,255,0.35) 50%, transparent 52%)" }} />
                  </span>
                  <span className="flex items-center gap-3">
                    <span className={`grid h-9 w-9 place-items-center rounded-full text-[13px] font-medium ${selected ? "bg-[#2563eb] text-white" : "bg-white text-[#2563eb] ring-1 ring-[#c7d5e8]"}`}>
                      {step.number}
                    </span>
                    <span className="text-[22px] leading-tight text-[var(--ink)]">{step.title}</span>
                  </span>
                  <span className={`grid ${expanded ? "mt-3 grid-rows-[1fr]" : "grid-rows-[0fr]"}`} style={{ transition: reduce ? "none" : "grid-template-rows 0.28s cubic-bezier(0.22, 1, 0.36, 1)" }}>
                    <span className="overflow-hidden">
                      <span className="block text-[16px] font-light leading-[1.5] text-[var(--ink-soft)]">{step.description}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="hidden items-start gap-10 lg:grid lg:grid-cols-12 lg:gap-16">
          <motion.div
            className="relative z-0 min-w-0 lg:sticky lg:top-28 lg:col-span-5"
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative overflow-hidden rounded-[32px] bg-[#eef3fa] p-5 shadow-[0_24px_50px_-32px_rgba(37,99,235,0.32)]">
              <ol className="grid gap-3">
                {steps.map((step, index) => (
                  <li key={step.number} className={`grid grid-cols-[4.5rem_1fr] items-center gap-3 rounded-[20px] bg-white p-3 ${index === Math.min(litCount, steps.length) - 1 || (litCount === 0 && index === 0) ? "ring-1 ring-[#2563eb]/30" : ""}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={STEP_SHOTS[index]} alt="" className="h-14 w-[4.5rem] rounded-[12px] object-cover object-center" />
                    <span>
                      <span className="block text-[13px] text-[#2563eb]">{step.number}</span>
                      <span className="block text-[16px] leading-tight text-[var(--ink)]">{step.title}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </motion.div>

          <ol ref={desktopListRef} className="relative z-10 min-w-0 lg:col-span-7 lg:pb-24">
            <span className="pointer-events-none absolute bottom-2 left-[1.15rem] top-2 w-px bg-transparent" aria-hidden />
            <span
              ref={desktopFillRef}
              className="pointer-events-none absolute bottom-2 left-[1.15rem] top-2 hidden w-px origin-top"
              style={{ transform: `scaleY(${reduce ? 1 : 0})` }}
              aria-hidden
            />
            {steps.map((step, index) => {
              const lit = reduce || litCount > index;
              return (
                <li key={step.number} className="relative grid grid-cols-[2.5rem_1fr] gap-5 py-7 first:pt-0 last:pb-0 lg:py-14">
                  <span
                    className="relative z-10 grid h-9 w-9 place-items-center rounded-full text-[13px] font-medium ring-1"
                    style={{
                      backgroundColor: lit ? "#2563eb" : "#ffffff",
                      color: lit ? "#ffffff" : "#2563eb",
                      boxShadow: lit ? "0 0 18px rgba(34,211,238,0.55)" : "none",
                    }}
                  >
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-[26px] font-normal leading-tight text-[var(--ink)] lg:text-[30px]">{step.title}</h3>
                    <p className="mt-3 max-w-xl text-[17px] font-light leading-[1.5] text-[var(--ink-soft)]">{step.description}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </SectionShell>
    </SectionTransition>
  );
}
