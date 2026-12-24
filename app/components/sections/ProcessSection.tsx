"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionTransition } from "@/app/components/animations/SectionTransition";
import { SectionHeader, SectionShell } from "@/app/components/layout/SectionShell";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { PROCESS_ILLUSTRATIONS } from "@/app/components/sections/ProcessIllustrations";

export function ProcessSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLOListElement>(null);
  const desktopListRef = useRef<HTMLOListElement>(null);
  const mobileFillRef = useRef<HTMLSpanElement>(null);
  const desktopFillRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);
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

        <ol ref={listRef} className="relative grid gap-3 pl-7 lg:hidden">
          <span className="pointer-events-none absolute bottom-8 left-[9px] top-8 w-px bg-[#d7e6f7]" aria-hidden />
          <span
            ref={mobileFillRef}
            className="pointer-events-none absolute bottom-8 left-[9px] top-8 w-px origin-top bg-[linear-gradient(180deg,#22d3ee,#2563eb_52%,#7c3aed)]"
            style={{ transform: `scaleY(${reduce ? 1 : 0})` }}
            aria-hidden
          />
          {steps.map((step, index) => {
            const selected = index === active;
            const lit = selected || reduce || litCount > index;
            const Illustration = PROCESS_ILLUSTRATIONS[index] ?? PROCESS_ILLUSTRATIONS[0];
            return (
              <li key={step.number} className="relative">
                <span
                  className={`absolute -left-[22px] top-1/2 z-10 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${lit ? "bg-[#2563eb] ring-2 ring-[#e8f7fb]" : "bg-white ring-1 ring-[#c7d5e8]"}`}
                  aria-hidden
                />
                <article
                  data-process-step
                  className={`rounded-[24px] px-4 py-4 ${selected ? "bg-[#e7f0fb]" : "bg-white"}`}
                >
                  <motion.div
                    className="mb-3 h-[132px] overflow-hidden rounded-[18px]"
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={{ duration: reduce ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Illustration id={`process-m-${index}`} />
                  </motion.div>
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-medium ${selected ? "bg-[#2563eb] text-white" : "bg-white text-[#2563eb] ring-1 ring-[#c7d5e8]"}`}>
                      {step.number}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[20px] leading-tight text-[var(--ink)]">{step.title}</h3>
                      <p className="mt-2 text-[15px] font-light leading-[1.45] text-[var(--ink-soft)]">{step.description}</p>
                    </div>
                  </div>
                </article>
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
            <div className="relative aspect-[3/4] overflow-hidden rounded-[32px] shadow-[0_24px_50px_-32px_rgba(37,99,235,0.32)]">
              <Image
                src="/images/energon/fotos/iago.jpg"
                alt="Iago Vilela"
                fill
                className="object-cover object-top"
                sizes="(min-width: 1024px) 36vw, 92vw"
              />
            </div>
          </motion.div>

          <ol ref={desktopListRef} className="relative z-10 min-w-0 lg:col-span-7 lg:pb-16">
            <span className="pointer-events-none absolute bottom-6 left-[17px] top-4 w-px bg-[#d7e6f7]" aria-hidden />
            <span
              ref={desktopFillRef}
              className="pointer-events-none absolute bottom-6 left-[17px] top-4 w-px origin-top bg-[linear-gradient(180deg,#22d3ee,#2563eb_52%,#7c3aed)]"
              style={{ transform: `scaleY(${reduce ? 1 : 0})` }}
              aria-hidden
            />
            {steps.map((step, index) => {
              const lit = reduce || litCount > index;
              const selected = index === active;
              const Illustration = PROCESS_ILLUSTRATIONS[index] ?? PROCESS_ILLUSTRATIONS[0];
              return (
                <li key={step.number} className="relative grid grid-cols-[2.25rem_1fr] gap-4 py-3 first:pt-0 last:pb-0">
                  <span
                    className="relative z-10 grid h-9 w-9 place-items-center rounded-full text-[13px] font-medium ring-1"
                    style={{
                      backgroundColor: lit ? "#2563eb" : "#ffffff",
                      color: lit ? "#ffffff" : "#2563eb",
                    }}
                  >
                    {step.number}
                  </span>
                  <article
                    data-process-step
                    className={`rounded-[24px] px-4 py-4 ${selected ? "bg-[#e7f0fb]" : "bg-white"}`}
                  >
                    <motion.div
                      className="mb-3 h-[148px] max-w-[420px] overflow-hidden rounded-[18px]"
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: reduce ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Illustration id={`process-d-${index}`} />
                    </motion.div>
                    <h3 className="text-[26px] font-normal leading-tight text-[var(--ink)]">{step.title}</h3>
                    <p className="mt-2 max-w-xl text-[16px] font-light leading-[1.5] text-[var(--ink-soft)]">{step.description}</p>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </SectionShell>
    </SectionTransition>
  );
}
