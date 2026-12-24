"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { HOUSE_SHOTS } from "@/lib/energon-shots";

const BARBER_SHOT = "/images/energon/servicos/servico-barbernegon-agendamento.webp";
const CLINIC_SHOT = HOUSE_SHOTS.clinic.desktop;
const IAGO_SHOT = "/images/energon/fotos/iago.jpg";

const SERVICE_FRAMES = [
  { key: "barber", src: HOUSE_SHOTS.barber.desktop, title: "house.barber.title" },
  { key: "clinic", src: HOUSE_SHOTS.clinic.desktop, title: "house.clinic.title" },
  { key: "pages", src: HOUSE_SHOTS.pages.desktop, title: "house.pages.title" },
  { key: "learn", src: HOUSE_SHOTS.learn.desktop, title: "house.learn.title" },
] as const;

const PRELOAD = [BARBER_SHOT, CLINIC_SHOT, IAGO_SHOT, ...SERVICE_FRAMES.map((frame) => frame.src)];

type WhyKey = "clients" | "calm" | "grow" | "idea";

const ITEMS: Array<{ key: WhyKey; title: string; desc: string }> = [
  { key: "clients", title: "diff.item1.title", desc: "diff.item1.desc" },
  { key: "calm", title: "diff.item2.title", desc: "diff.item2.desc" },
  { key: "grow", title: "diff.item3.title", desc: "diff.item3.desc" },
  { key: "idea", title: "about.cta.title", desc: "about.cta.subtitle" },
];

function WhyVisual({ itemKey, active }: { itemKey: WhyKey; active: boolean }) {
  const { t } = useLanguage();

  switch (itemKey) {
    case "clients":
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={BARBER_SHOT}
          alt={active ? "BARBERNEGON pronto para agendar" : ""}
          className="h-full w-full object-contain object-center"
        />
      );
    case "calm":
      return (
        <figure className="flex h-full w-full flex-col">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={CLINIC_SHOT}
            alt={active ? "Gestor de Consultas com as informações do paciente num lugar só" : ""}
            className="min-h-0 w-full flex-1 object-contain object-center"
          />
          <figcaption className="pt-2 text-center text-[12px] font-medium text-[#2563eb]">Gestor de Consultas</figcaption>
        </figure>
      );
    case "grow":
      return (
        <div className="flex h-full w-full flex-col bg-[#f5f8fc] px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-2 sm:gap-3">
            {SERVICE_FRAMES.map((frame) => (
              <figure key={frame.key} className="flex min-h-0 flex-col overflow-hidden rounded-[16px] bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={frame.src} alt="" className="min-h-0 w-full flex-1 object-contain object-center" />
                <figcaption className="px-2 py-1.5 text-center text-[11px] font-medium text-[#0b1220] sm:text-[12px]">
                  {t(frame.title)}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-2 text-center text-[12px] text-[#2563eb] sm:text-[13px]">{t("house.signature")}</p>
        </div>
      );
    case "idea":
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={IAGO_SHOT}
          alt={active ? "Iago Vilela" : ""}
          className="h-full w-full object-cover object-[center_18%]"
        />
      );
    default: {
      const exhaustive: never = itemKey;
      return exhaustive;
    }
  }
}

export function WhyServicesSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const rowRefs = useRef<Array<HTMLElement | null>>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    PRELOAD.forEach((src) => {
      const image = new window.Image();
      image.src = src;
      if (image.decode) image.decode().catch(() => undefined);
    });
  }, []);

  const activationLine = () => {
    if (window.innerWidth >= 1024) return window.innerHeight * 0.5;
    const cardBottom = cardRef.current?.getBoundingClientRect().bottom ?? 0;
    return cardBottom + 120;
  };

  const rowAnchor = (row: HTMLElement) => {
    const title = row.querySelector("h4")?.getBoundingClientRect();
    if (window.innerWidth < 1024 && title) return (title.top + title.bottom) / 2;
    const box = row.getBoundingClientRect();
    return (box.top + box.bottom) / 2;
  };

  const titleCovered = (row: HTMLElement) => {
    if (window.innerWidth >= 1024) return false;
    const title = row.querySelector("h4")?.getBoundingClientRect();
    const cardBottom = cardRef.current?.getBoundingClientRect().bottom ?? 0;
    return Boolean(title && title.bottom < cardBottom + 8);
  };

  useScrollClock(() => {
    if (!ready || reduce) return;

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

    setActive((current) => {
      if (next === current) return current;
      const currentRow = rowRefs.current[current];
      if (!currentRow || titleCovered(currentRow)) return next;
      const currentDistance = Math.abs(rowAnchor(currentRow) - line);
      if (currentDistance < best + 64) return current;
      return next;
    });
  });

  const scrub = ready && !reduce;
  const current = ITEMS[active] ?? ITEMS[0];

  if (!scrub) {
    return (
      <div>
        <h3 className="mb-6 text-[28px] font-normal text-[var(--ink)] lg:text-[32px]">
          <span className="title-split">
            <span>{t("diff.title")}</span>
            <span>{t("diff.highlight")}</span>
          </span>
        </h3>
        <div className="grid gap-10">
          {ITEMS.map((item) => (
            <article key={item.key} className="border-t border-[var(--ink)]/10 pt-6">
                <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-[24px] bg-[#eef3fa] p-3">
                <WhyVisual itemKey={item.key} active />
              </div>
              <h4 className="text-[22px] font-medium text-[var(--ink)]">{t(item.title)}</h4>
              <p className="mt-2 text-[17px] leading-[1.5] text-[var(--ink-soft)]">{t(item.desc)}</p>
            </article>
          ))}
        </div>
        <a href="#contato" className="site-cta mt-8">
          {t("about.cta.button")}
        </a>
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-6 text-[28px] font-normal text-[var(--ink)] lg:mb-8 lg:text-[32px]">
        <span className="title-split">
          <span>{t("diff.title")}</span>
          <span>{t("diff.highlight")}</span>
        </span>
      </h3>
      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-x-14">
        <div
          ref={cardRef}
          className="sticky top-16 z-20 -mx-4 bg-[var(--page)] px-4 pb-3 pt-2 lg:top-28 lg:mx-0 lg:px-0 lg:pb-0 lg:pt-0"
        >
          <div
            className="relative mx-auto h-[34vh] w-full overflow-hidden rounded-[28px] bg-[#eef3fa] p-3 shadow-[0_24px_50px_-32px_rgba(37,99,235,0.35)] lg:aspect-[4/3] lg:h-auto lg:max-h-[min(68vh,38rem)] lg:p-4"
            data-why-card={current.key}
          >
            {ITEMS.map((item) => {
              const selected = item.key === current.key;
              return (
                <div
                  key={item.key}
                  className="absolute inset-3 lg:inset-4"
                  aria-hidden={!selected}
                  style={{
                    opacity: selected ? 1 : 0,
                    transform: selected ? "scale(1)" : "scale(1.025)",
                    transition: selected ? "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
                    zIndex: selected ? 2 : 1,
                  }}
                >
                  <WhyVisual itemKey={item.key} active={selected} />
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:pb-16">
          <div className="border-b border-[var(--ink)]/10">
            {ITEMS.map((item, index) => {
              const selected = index === active;
              return (
                <article
                  key={item.key}
                  ref={(node) => {
                    rowRefs.current[index] = node;
                  }}
                  data-active={selected ? "true" : "false"}
                  className="flex min-h-[34vh] flex-col justify-center border-t border-[var(--ink)]/10 py-6 lg:min-h-[52vh]"
                >
                  <h4 className={`text-[22px] font-medium lg:text-[28px] ${selected ? "text-[#0b1220]" : "text-[#3d4f68]"}`}>
                    {t(item.title)}
                  </h4>
                  <p className={`mt-2 text-[17px] leading-[1.5] ${selected ? "text-[#243044]" : "text-[#4a5d78]"}`}>
                    {t(item.desc)}
                  </p>
                </article>
              );
            })}
          </div>
          <div className="mt-8 hidden lg:block">
            <a href="#contato" className="site-cta">
              {t("about.cta.button")}
            </a>
          </div>
        </div>
      </div>
      <div className="mt-8 lg:hidden">
        <a href="#contato" className="site-cta">
          {t("about.cta.button")}
        </a>
      </div>
    </div>
  );
}
