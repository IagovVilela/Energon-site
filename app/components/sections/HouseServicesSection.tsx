"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { HOUSE_SHOTS } from "@/lib/energon-shots";
import { HOUSE_SERVICES, SERVICE_HREF } from "@/lib/environments";
import { useScrollClock } from "@/app/hooks/useScrollClock";

const ITEMS = HOUSE_SERVICES;

export function HouseServicesSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const lockUntil = useRef(0);
  const lockScroll = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    ITEMS.forEach((item) => {
      const image = new window.Image();
      image.src = HOUSE_SHOTS[item.key].desktop;
      if (image.decode) image.decode().catch(() => undefined);
    });
  }, []);

  const activationLine = () => {
    if (window.innerWidth >= 1024) return window.innerHeight * 0.5;
    const cardBottom = cardRef.current?.getBoundingClientRect().bottom ?? 0;
    return cardBottom + 132;
  };

  const rowAnchor = (row: HTMLButtonElement) => {
    const title = row.querySelector("span")?.getBoundingClientRect();
    if (window.innerWidth < 1024 && title) return (title.top + title.bottom) / 2;
    const box = row.getBoundingClientRect();
    return (box.top + box.bottom) / 2;
  };

  const titleCovered = (row: HTMLButtonElement) => {
    if (window.innerWidth >= 1024) return false;
    const title = row.querySelector("span")?.getBoundingClientRect();
    const cardBottom = cardRef.current?.getBoundingClientRect().bottom ?? 0;
    return Boolean(title && title.bottom < cardBottom + 8);
  };

  useScrollClock(() => {
    if (!ready || reduce) return;
    if (performance.now() < lockUntil.current) return;
    if (lockScroll.current !== null && Math.abs(window.scrollY - lockScroll.current) < 36) return;
    lockScroll.current = null;

    const line = activationLine();
    let next = 0;
    let best = Number.POSITIVE_INFINITY;
    rowRefs.current.forEach((row, index) => {
      if (!row || titleCovered(row)) return;
      const distance = Math.abs(rowAnchor(row) - line);
      if (distance < best) {
        best = distance;
        next = index;
      }
    });

    if (!Number.isFinite(best)) return;

    setActive((current) => (current === next ? current : next));
  });

  const scrub = ready && !reduce;
  const current = ITEMS[active] ?? ITEMS[0];

  return (
    <SectionShell id="produtos" labelledBy="produtos-heading" className="overflow-visible">
      <div className="mb-8 grid items-end gap-4 lg:mb-12 lg:grid-cols-12">
        <h2 id="produtos-heading" className="headline-lg lg:col-span-6">
          {t("house.title")}
        </h2>
        <p className="max-w-md text-[18px] font-light leading-[1.5] text-[var(--ink-soft)] lg:col-span-6 lg:justify-self-end">
          {t("house.signature")}
        </p>
      </div>

      {scrub ? (
        <div className="relative pb-28 lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-stretch lg:gap-x-12 lg:pb-40">
          <div ref={cardRef} className="sticky top-[5.5rem] z-30 -mx-4 bg-[var(--page)] px-4 pb-3 pt-3 lg:top-32 lg:mx-0 lg:self-start lg:px-0 lg:pb-4 lg:pt-0">
            <div className="relative mx-auto aspect-[4/3] h-[32vh] w-auto max-w-full overflow-hidden rounded-[22px] bg-[#eef3fa] lg:h-auto lg:max-h-[28rem] lg:w-full">
              {ITEMS.map((item) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={item.key}
                  src={HOUSE_SHOTS[item.key].desktop}
                  alt={item.key === current.key ? t(item.title) : ""}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  style={{ opacity: item.key === current.key ? 1 : 0 }}
                />
              ))}
            </div>
            <p className="mt-4 text-[13px] text-[#2563eb]">{t("house.signature")}</p>
            <p className="mt-2 font-display text-[28px] font-medium leading-none text-[var(--ink)]">{t(current.title)}</p>
            <p className="mt-2 max-w-md text-[16px] font-light leading-[1.5] text-[var(--copy)] sm:text-[17px]">{t(current.short)}</p>
          </div>

          <div className="relative z-0 border-b border-[#c7d5e8] pb-28 lg:col-start-2 lg:pb-0">
            {ITEMS.map((item, index) => {
              const selected = index === active;
              return (
                <div
                  key={item.key}
                  className="flex min-h-[28vh] w-full items-center justify-between gap-3 border-t border-[#c7d5e8] py-3 text-left lg:min-h-[12.5rem] lg:py-4"
                >
                  <button
                    type="button"
                    ref={(node) => {
                      rowRefs.current[index] = node;
                    }}
                    className="min-w-0 flex-1 text-left"
                    aria-current={selected ? "true" : undefined}
                    data-active={selected ? "true" : "false"}
                    onMouseEnter={() => {
                      if (!window.matchMedia("(hover: hover) and (min-width: 1024px)").matches) return;
                      lockUntil.current = performance.now() + 900;
                      lockScroll.current = window.scrollY;
                      setActive(index);
                    }}
                    onFocus={() => {
                      lockUntil.current = performance.now() + 900;
                      lockScroll.current = window.scrollY;
                      setActive(index);
                    }}
                    onClick={() => {
                      if (selected && window.matchMedia("(max-width: 1023px)").matches) {
                        window.location.href = SERVICE_HREF[item.key];
                        return;
                      }
                      lockUntil.current = performance.now() + 900;
                      lockScroll.current = window.scrollY;
                      setActive(index);
                    }}
                  >
                    <span
                      className={`block break-words font-display text-[34px] font-medium uppercase leading-[0.9] tracking-[-0.03em] sm:text-[48px] lg:text-[64px] ${
                        selected ? "text-[#0b1220]" : "text-[#9aabc0]"
                      }`}
                    >
                      {t(item.title)}
                    </span>
                  </button>
                  {selected ? (
                    <a
                      href={SERVICE_HREF[item.key]}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e7f0fb] text-[#2563eb]"
                      aria-label={`${t("house.open")}: ${t(item.title)}`}
                    >
                      <ArrowRight className="h-5 w-5" strokeWidth={1.8} />
                    </a>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid gap-10">
          {ITEMS.map((item) => (
            <article key={item.key} className="border-t border-[#c7d5e8] pt-6">
              <h3 className="break-words font-display text-[34px] font-medium uppercase leading-[0.9] tracking-[-0.03em] text-[#0b1220] sm:text-[48px]">
                <a href={SERVICE_HREF[item.key]}>{t(item.title)}</a>
              </h3>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HOUSE_SHOTS[item.key].desktop}
                alt={t(item.title)}
                className="mt-4 aspect-[4/3] w-full rounded-[22px] bg-[#eef3fa] object-cover object-center"
              />
              <p className="mt-4 text-[13px] text-[#2563eb]">{t("house.signature")}</p>
              <p className="mt-2 max-w-md text-[16px] font-light leading-[1.5] text-[var(--copy)]">{t(item.short)}</p>
            </article>
          ))}
        </div>
      )}
    </SectionShell>
  );
}
