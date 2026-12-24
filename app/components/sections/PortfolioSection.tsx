"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionTransition } from "@/app/components/animations/SectionTransition";
import { SectionHeader, SectionShell } from "@/app/components/layout/SectionShell";
import { PROJECT_SHOTS, SEGMENT_SHOTS } from "@/lib/energon-shots";
import { SEGMENT_HREF, SERVICE_HREF } from "@/lib/environments";
import { subscribeRaf } from "@/lib/raf-hub";

interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  link?: string | null;
  tags: string | string[];
  category: string;
  images?: { id: string; url: string; caption?: string }[];
}

interface MarqueeItem {
  key: string;
  title: string;
  category: string;
  image: string;
  href: string | null;
  house: boolean;
  fit: "cover" | "contain";
  ratio?: string;
  tone?: string;
  project: Project | null;
}

function wrapOffset(value: number, loop: number) {
  if (loop <= 0) return value;
  let next = value;
  while (next <= -loop) next += loop;
  while (next > 0) next -= loop;
  return next;
}

export function PortfolioSection({ initialProjects = [] }: { initialProjects: Project[] }) {
  const { t, language } = useLanguage();
  const [enhanced, setEnhanced] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [entered, setEntered] = useState(false);
  const [settled, setSettled] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const loopRef = useRef(0);
  const pausedRef = useRef(false);
  const dragRef = useRef({ active: false, moved: false, startX: 0, startOffset: 0, pointerId: -1 });
  const suppressClickRef = useRef(false);

  const items: MarqueeItem[] = [
    {
      key: "barber",
      title: t("house.barber.title"),
      category: t("house.signature"),
      image: PROJECT_SHOTS.barber,
      href: SERVICE_HREF.barber,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "barber-booking",
      title: language === "pt" ? "Agendamento BARBERNEGON" : "BARBERNEGON booking",
      category: t("house.signature"),
      image: SEGMENT_SHOTS.barber.src,
      href: SERVICE_HREF.barber,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "clinic",
      title: t("house.clinic.title"),
      category: t("house.signature"),
      image: PROJECT_SHOTS.clinic,
      href: SERVICE_HREF.clinic,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "pages",
      title: t("house.pages.title"),
      category: t("house.signature"),
      image: PROJECT_SHOTS.pages,
      href: SERVICE_HREF.pages,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "learn",
      title: t("house.learn.title"),
      category: t("house.signature"),
      image: PROJECT_SHOTS.learn,
      href: SERVICE_HREF.learn,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "enterprise",
      title: t("house.enterprise.title"),
      category: t("house.signature"),
      image: PROJECT_SHOTS.enterprise,
      href: SERVICE_HREF.enterprise,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "gringo",
      title: t("house.gringo.title"),
      category: t("house.signature"),
      image: PROJECT_SHOTS.gringo,
      href: SERVICE_HREF.gringo,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "custom",
      title: t("house.custom.title"),
      category: t("house.signature"),
      image: PROJECT_SHOTS.custom,
      href: SERVICE_HREF.custom,
      house: true,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "segment-clinic",
      title: t("segments.clinic.title"),
      category: t("segments.clinic.title"),
      image: SEGMENT_SHOTS.clinic.src,
      href: SEGMENT_HREF.clinic,
      house: false,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "segment-law",
      title: t("segments.law.title"),
      category: language === "pt" ? "Advogados" : "Lawyers",
      image: SEGMENT_SHOTS.law.src,
      href: SEGMENT_HREF.law,
      house: false,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "segment-shop",
      title: t("segments.shop.title"),
      category: language === "pt" ? "Lojas" : "Shops",
      image: SEGMENT_SHOTS.shop.src,
      href: SEGMENT_HREF.shop,
      house: false,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
    {
      key: "segment-provider",
      title: t("segments.provider.title"),
      category: language === "pt" ? "Serviços" : "Services",
      image: SEGMENT_SHOTS.provider.src,
      href: SEGMENT_HREF.provider,
      house: false,
      fit: "cover",
      ratio: "4 / 3",
      project: null,
    },
  ];

  useLayoutEffect(() => {
    if (document.documentElement.dataset.homeRestored !== "1") return;
    setEnhanced(true);
    setEntered(true);
    setSettled(true);
  }, []);

  useEffect(() => {
    const sources = [
      PROJECT_SHOTS.barber,
      SEGMENT_SHOTS.barber.src,
      PROJECT_SHOTS.clinic,
      PROJECT_SHOTS.pages,
      PROJECT_SHOTS.learn,
      PROJECT_SHOTS.custom,
      PROJECT_SHOTS.gringo,
      PROJECT_SHOTS.enterprise,
      SEGMENT_SHOTS.clinic.src,
      SEGMENT_SHOTS.law.src,
      SEGMENT_SHOTS.shop.src,
      SEGMENT_SHOTS.provider.src,
    ];
    sources.forEach((src) => {
      const image = new window.Image();
      image.src = src;
      if (image.decode) image.decode().catch(() => undefined);
    });
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    setEnhanced(true);
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = viewportRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setEntered(true);
      },
      { threshold: 0.28 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [items.length]);

  useEffect(() => {
    if (!entered) return;
    const wait = reduceMotion ? 0 : 700 + Math.max(0, items.length - 1) * 90;
    const timer = window.setTimeout(() => setSettled(true), wait);
    return () => window.clearTimeout(timer);
  }, [entered, items.length, reduceMotion]);

  useEffect(() => {
    const track = trackRef.current;
    const group = setRef.current;
    if (!track || !group || !enhanced || reduceMotion || !settled) return;

    const measure = () => {
      const styles = getComputedStyle(track);
      const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
      loopRef.current = group.offsetWidth + gap;
      offsetRef.current = wrapOffset(offsetRef.current, loopRef.current);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(group);

    let last = performance.now();
    let visible = false;
    let stopRaf: (() => void) | null = null;
    const tick = (now: number) => {
      if (!visible) return;
      const dt = Math.min(0.048, (now - last) / 1000);
      last = now;
      const mobile = window.innerWidth < 768;
      const speed = mobile ? 28 : 42;
      if (!pausedRef.current && !dragRef.current.active) {
        offsetRef.current = wrapOffset(offsetRef.current - speed * dt, loopRef.current);
      }
      track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    };
    const view = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      track.style.willChange = visible ? "transform" : "auto";
      if (visible && !stopRaf) {
        last = performance.now();
        stopRaf = subscribeRaf(tick);
      }
      if (!visible && stopRaf) {
        stopRaf();
        stopRaf = null;
      }
    }, { rootMargin: "80px" });
    if (viewportRef.current) view.observe(viewportRef.current);
    return () => {
      stopRaf?.();
      observer.disconnect();
      view.disconnect();
    };
  }, [enhanced, reduceMotion, settled, items.length]);

  const pause = () => {
    pausedRef.current = true;
  };
  const resume = () => {
    if (!dragRef.current.active) pausedRef.current = false;
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!enhanced || reduceMotion || event.button !== 0) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startOffset: offsetRef.current,
      pointerId: event.pointerId,
    };
    pausedRef.current = true;
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (Math.abs(dx) > 7 && !drag.moved) {
      drag.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!drag.moved) return;
    offsetRef.current = wrapOffset(drag.startOffset + dx, loopRef.current);
    if (trackRef.current) trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;
    suppressClickRef.current = drag.moved;
    drag.active = false;
    drag.pointerId = -1;
    const hovered = event.pointerType === "mouse" && viewportRef.current?.matches(":hover");
    pausedRef.current = Boolean(hovered);
    if (drag.moved) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
  };

  const looping = enhanced && !reduceMotion && items.length > 0;

  const renderCard = (item: MarqueeItem, index: number, clone: boolean) => {
    const body = (
      <>
        <span className="portfolio-card-media" style={{ ...(item.tone ? { background: item.tone } : {}), ...(item.ratio ? { aspectRatio: item.ratio } : {}) }}>
          <Image
            src={item.image}
            alt={item.title}
            fill
            draggable={false}
            className={item.fit === "contain" ? "object-contain object-center" : "object-cover object-center"}
            sizes="(min-width: 1024px) 33rem, (min-width: 768px) 46vw, 82vw"
          />
        </span>
          <span className="portfolio-card-copy">
          <span className="portfolio-card-title">{item.title}</span>
          {item.house ? <span className="portfolio-card-signature">{t("house.signature")}</span> : null}
        </span>
      </>
    );
    const className = "portfolio-card";
    const style = { "--i": index } as CSSProperties;
    const shared = {
      className,
      style,
      "aria-hidden": clone || undefined,
      tabIndex: clone ? -1 : undefined,
      onClick: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
        if (suppressClickRef.current) event.preventDefault();
      },
    };

    if (item.href) {
      const external = item.href.startsWith("http");
      return (
        <a
          key={`${clone ? "clone" : "card"}-${item.key}`}
          href={item.href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          {...shared}
        >
          {body}
        </a>
      );
    }

    return (
      <button key={`${clone ? "clone" : "card"}-${item.key}`} type="button" {...shared}>
        {body}
      </button>
    );
  };

  const renderSet = (clone: boolean) => (
    <div ref={clone ? undefined : setRef} className="portfolio-set" aria-hidden={clone || undefined}>
      {items.map((item, index) => renderCard(item, index, clone))}
    </div>
  );

  return (
    <SectionTransition variant="none">
      <SectionShell id="portfolio" tone="muted" labelledBy="portfolio-heading" className="pb-28 md:pb-16">
        <SectionHeader
          align="split"
          label={t("nav.portfolio")}
          title={
            <span id="portfolio-heading">
              <span className="title-split">
                <span>{t("portfolio.title.prefix")}</span>
                <span>{t("portfolio.title.highlight")}</span>
              </span>
            </span>
          }
          subtitle={t("portfolio.subtitle")}
          className="max-w-none"
        />

        <div
          ref={viewportRef}
          className={`portfolio-viewport${entered ? " is-in" : ""}${settled ? " is-settled" : ""}${looping ? " is-live" : " is-manual"}`}
          aria-label={`${t("portfolio.title.prefix")} ${t("portfolio.title.highlight")}`}
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") pause();
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse") resume();
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onFocusCapture={pause}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) resume();
          }}
        >
          <div ref={trackRef} className="portfolio-track">
            {renderSet(false)}
            {looping ? renderSet(true) : null}
          </div>
        </div>
      </SectionShell>

    </SectionTransition>
  );
}
