"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { HOUSE_SHOTS, SERVICE_LOGOS } from "@/lib/energon-shots";
import { HOUSE_SERVICES, SERVICE_HREF } from "@/lib/environments";

const NODE_PLACE = {
  barber: { x: 14, y: 22 },
  clinic: { x: 50, y: 12 },
  pages: { x: 12, y: 48 },
  learn: { x: 86, y: 22 },
  enterprise: { x: 14, y: 74 },
  gringo: { x: 86, y: 62 },
  custom: { x: 50, y: 88 },
} as const;

const MOBILE_PLACE = {
  barber: { x: 24, y: 18 },
  clinic: { x: 72, y: 16 },
  pages: { x: 16, y: 46 },
  learn: { x: 84, y: 44 },
  enterprise: { x: 22, y: 76 },
  gringo: { x: 78, y: 74 },
  custom: { x: 50, y: 92 },
} as const;

const NODES = HOUSE_SERVICES.map((item) => ({
  key: item.key,
  ...NODE_PLACE[item.key],
}));

type NodeKey = (typeof NODES)[number]["key"];

const PREVIEW_W = 372;
const PREVIEW_MIN_W = 312;
const PREVIEW_H = 392;
const GAP = 14;
const PAD = 16;

type Box = { left: number; top: number; right: number; bottom: number };

function overlaps(a: Box, b: Box, pad = 8) {
  return a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function areaOverlap(a: Box, b: Box) {
  const width = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const height = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return width * height;
}

export function ServicesSection() {
  const { t, language } = useLanguage();
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLAnchorElement>(null);
  const nodeRefs = useRef<Partial<Record<NodeKey, HTMLButtonElement | null>>>({});
  const closeTimer = useRef<number | null>(null);
  const glideRef = useRef(false);
  const [active, setActive] = useState<NodeKey | null>(null);
  const [shown, setShown] = useState<NodeKey | null>(null);
  const [glide, setGlide] = useState(false);
  const [live, setLive] = useState(false);
  const [preview, setPreview] = useState({
    left: 0,
    top: 0,
    width: PREVIEW_W,
    origin: "left center",
    slideX: 10,
    slideY: 0,
    open: false,
  });
  const [links, setLinks] = useState<{
    width: number;
    height: number;
    hubX: number;
    hubY: number;
    nodes: Partial<Record<NodeKey, { x: number; y: number }>>;
  }>({
    width: 1000,
    height: 1088,
    hubX: 500,
    hubY: 522,
    nodes: {},
  });

  const services = NODES.map((node) => ({
    ...node,
    title: t(`house.${node.key}.title`),
    description: t(`house.${node.key}.short`),
    chips: t(`house.${node.key}.chips`).split("|"),
    shot: HOUSE_SHOTS[node.key],
  }));
  const current = services.find((service) => service.key === (active ?? shown)) ?? null;

  const measureLinks = () => {
    const stage = stageRef.current;
    const hub = stage?.querySelector("[data-eco-hub]");
    if (!stage || !hub) return;
    const stageBox = stage.getBoundingClientRect();
    const hubBox = hub.getBoundingClientRect();
    const nodes: Partial<Record<NodeKey, { x: number; y: number }>> = {};
    NODES.forEach((node) => {
      const button = nodeRefs.current[node.key];
      if (!button) return;
      const box = button.getBoundingClientRect();
      nodes[node.key] = {
        x: box.left + box.width / 2 - stageBox.left,
        y: box.top + box.height / 2 - stageBox.top,
      };
    });
    setLinks({
      width: stageBox.width,
      height: stageBox.height,
      hubX: hubBox.left + hubBox.width / 2 - stageBox.left,
      hubY: hubBox.top + hubBox.height / 2 - stageBox.top,
      nodes,
    });
  };

  const placePreview = (key: NodeKey) => {
    const stage = stageRef.current;
    const node = nodeRefs.current[key];
    const card = previewRef.current;
    if (!stage || !node) return;

    const stageBox = stage.getBoundingClientRect();
    const nodeBox = node.getBoundingClientRect();
    if (stageBox.width < 320 || nodeBox.width < 8) return;
    const heading = document.getElementById("ecossistema-heading");
    const rail = document.querySelector<HTMLElement>(".fixed.bottom-6.right-4");
    const hub = stage.querySelector("[data-eco-hub]");

    const nodeRel: Box = {
      left: nodeBox.left - stageBox.left,
      top: nodeBox.top - stageBox.top,
      right: nodeBox.right - stageBox.left,
      bottom: nodeBox.bottom - stageBox.top,
    };
    const midX = (nodeRel.left + nodeRel.right) / 2;
    const midY = (nodeRel.top + nodeRel.bottom) / 2;
    const height = card?.offsetHeight || PREVIEW_H;

    const minTop = PAD;
    const maxBottom = stageBox.height - PAD;
    const maxRight = stageBox.width - PAD;
    const minLeft = PAD;

    const extras: Box[] = [];
    if (heading) {
      const headingBox = heading.getBoundingClientRect();
      if (headingBox.bottom > stageBox.top && headingBox.top < stageBox.bottom) {
        extras.push({
          left: headingBox.left - stageBox.left,
          top: headingBox.top - stageBox.top,
          right: headingBox.right - stageBox.left,
          bottom: headingBox.bottom - stageBox.top,
        });
      }
    }

    if (rail) {
      const railBox = rail.getBoundingClientRect();
      const railVisible = getComputedStyle(rail).opacity !== "0" && railBox.width > 8;
      if (railVisible && railBox.left < stageBox.right && railBox.right > stageBox.left && railBox.top < stageBox.bottom && railBox.bottom > stageBox.top) {
        extras.push({
          left: railBox.left - stageBox.left,
          top: railBox.top - stageBox.top,
          right: railBox.right - stageBox.left,
          bottom: railBox.bottom - stageBox.top,
        });
      }
    }

    const blockers: Box[] = NODES.map((item) => {
      const button = nodeRefs.current[item.key];
      if (!button) return null;
      const box = button.getBoundingClientRect();
      return {
        left: box.left - stageBox.left,
        top: box.top - stageBox.top,
        right: box.right - stageBox.left,
        bottom: box.bottom - stageBox.top,
      };
    }).filter((box): box is Box => Boolean(box));

    const hubBox = hub?.getBoundingClientRect();
    const hubRel = hubBox
      ? {
          left: hubBox.left - stageBox.left,
          top: hubBox.top - stageBox.top,
          right: hubBox.right - stageBox.left,
          bottom: hubBox.bottom - stageBox.top,
        }
      : null;

    const preferRight = midX < stageBox.width / 2;
    const nearCenterX = Math.abs(midX - stageBox.width / 2) < stageBox.width * 0.18;
    const topBand = nearCenterX && midY < stageBox.height * 0.2;
    const bottomBand = nearCenterX && midY > stageBox.height * 0.8;
    const sides = (
      topBand
        ? ["below", "right", "left", "above"]
        : bottomBand
          ? ["above", "right", "left", "below"]
          : preferRight
            ? ["right", "left", "below", "above"]
            : ["left", "right", "below", "above"]
    ) as Array<"right" | "left" | "below" | "above">;

    const widthChoices = [PREVIEW_W, 344, PREVIEW_MIN_W];
    let best: { left: number; top: number; width: number; origin: string; slideX: number; slideY: number; score: number } | null = null;

    for (const width of widthChoices) {
      for (const side of sides) {
        let left = nodeRel.right + GAP;
        let top = midY - height / 2;
        let origin = "left center";
        let slideX = -10;
        let slideY = 0;

        if (side === "left") {
          left = nodeRel.left - GAP - width;
          origin = "right center";
          slideX = 10;
        } else if (side === "below") {
          left = midX - width / 2;
          top = nodeRel.bottom + GAP;
          origin = "center top";
          slideX = 0;
          slideY = -10;
        } else if (side === "above") {
          left = midX - width / 2;
          top = nodeRel.top - GAP - height;
          origin = "center bottom";
          slideX = 0;
          slideY = 10;
        }

        left = clamp(left, minLeft, Math.max(minLeft, maxRight - width));
        top = clamp(top, minTop, Math.max(minTop, maxBottom - height));

        extras.forEach((box) => {
          const cardBox = { left, top, right: left + width, bottom: top + height };
          if (!overlaps(cardBox, box, 8)) return;
          if (box.left > stageBox.width * 0.6) left = clamp(box.left - 12 - width, minLeft, Math.max(minLeft, maxRight - width));
          if (box.top > stageBox.height * 0.55) top = clamp(box.top - 12 - height, minTop, Math.max(minTop, maxBottom - height));
          if (box.bottom < stageBox.height * 0.35) top = clamp(box.bottom + 10, minTop, Math.max(minTop, maxBottom - height));
        });

        const separate = () => {
          for (let step = 0; step < 8; step += 1) {
            let moved = false;
            blockers.forEach((box) => {
              if (box.left === nodeRel.left && box.top === nodeRel.top && box.right === nodeRel.right && box.bottom === nodeRel.bottom) return;
              const currentBox = { left, top, right: left + width, bottom: top + height };
              if (!overlaps(currentBox, box, 6)) return;
              const cardMidX = left + width / 2;
              const cardMidY = top + height / 2;
              const nodeMidX = (box.left + box.right) / 2;
              const nodeMidY = (box.top + box.bottom) / 2;
              const verticalFirst = Math.abs(cardMidY - nodeMidY) > Math.abs(cardMidX - nodeMidX);
              const candidates = verticalFirst
                ? [
                    { left, top: cardMidY < nodeMidY ? box.top - 8 - height : box.bottom + 8 },
                    { left: cardMidX < nodeMidX ? box.left - 8 - width : box.right + 8, top },
                  ]
                : [
                    { left: cardMidX < nodeMidX ? box.left - 8 - width : box.right + 8, top },
                    { left, top: cardMidY < nodeMidY ? box.top - 8 - height : box.bottom + 8 },
                  ];
              const next = candidates
                .map((candidate) => ({
                  left: clamp(candidate.left, minLeft, Math.max(minLeft, maxRight - width)),
                  top: clamp(candidate.top, minTop, Math.max(minTop, maxBottom - height)),
                }))
                .find((candidate) => !overlaps({ left: candidate.left, top: candidate.top, right: candidate.left + width, bottom: candidate.top + height }, nodeRel, 4));
              if (!next) return;
              left = next.left;
              top = next.top;
              moved = true;
            });
            if (!moved) break;
          }
        };

        separate();

        if (overlaps({ left, top, right: left + width, bottom: top + height }, nodeRel, 4)) {
          if (side === "right") left = clamp(nodeRel.right + GAP, minLeft, Math.max(minLeft, maxRight - width));
          if (side === "left") left = clamp(nodeRel.left - GAP - width, minLeft, Math.max(minLeft, maxRight - width));
          if (side === "below") top = clamp(nodeRel.bottom + GAP, minTop, Math.max(minTop, maxBottom - height));
          if (side === "above") top = clamp(nodeRel.top - GAP - height, minTop, Math.max(minTop, maxBottom - height));
          if (overlaps({ left, top, right: left + width, bottom: top + height }, nodeRel, 4)) {
            if (nodeRel.right + GAP + width <= maxRight) left = nodeRel.right + GAP;
            else if (nodeRel.left - GAP - width >= minLeft) left = nodeRel.left - GAP - width;
            else if (nodeRel.top - GAP - height >= minTop) top = nodeRel.top - GAP - height;
            else top = clamp(nodeRel.bottom + GAP, minTop, Math.max(minTop, maxBottom - height));
          }
        }

        separate();

        const cardBox: Box = { left, top, right: left + width, bottom: top + height };
        const coversNode = overlaps(cardBox, nodeRel, 4);
        const nodeHits = blockers.reduce((sum, box) => sum + areaOverlap(cardBox, box), 0);
        const extraHits = extras.reduce((sum, box) => sum + areaOverlap(cardBox, box), 0);
        const hubHit = hubRel ? areaOverlap(cardBox, hubRel) : 0;
        const dist = Math.hypot((cardBox.left + cardBox.right) / 2 - midX, (cardBox.top + cardBox.bottom) / 2 - midY);
        const gapX = Math.max(0, nodeRel.left - cardBox.right, cardBox.left - nodeRel.right);
        const gapY = Math.max(0, nodeRel.top - cardBox.bottom, cardBox.top - nodeRel.bottom);
        const detached = gapX > 28 && gapY > 28 ? 600 : 0;
        const preferred = side === sides[0] ? 0 : side === sides[1] ? 40 : 80;
        const shrunk = PREVIEW_W - width;
        const score = (coversNode ? 50000 : 0) + nodeHits * 40 + extraHits * 30 + hubHit * 0.2 + dist * 0.35 + detached + preferred + shrunk * 8;

        if (!best || score < best.score) {
          best = { left, top, width, origin, slideX, slideY, score };
        }
        if (!coversNode && nodeHits === 0 && width === PREVIEW_W && side === sides[0]) break;
      }
        if (best && best.score < 200 && best.width === width) break;
    }

    if (!best) return;

    setPreview((currentPreview) => {
      if (
        currentPreview.open &&
        currentPreview.left === best.left &&
        currentPreview.top === best.top &&
        currentPreview.width === best.width &&
        currentPreview.origin === best.origin
      ) {
        return currentPreview;
      }
      return {
        left: best.left,
        top: best.top,
        width: best.width,
        origin: best.origin,
        slideX: best.slideX,
        slideY: best.slideY,
        open: true,
      };
    });
  };

  const open = (key: NodeKey) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    if (!preview.open) {
      glideRef.current = false;
      setGlide(false);
    }
    setActive(key);
    setShown(key);
    if (window.matchMedia("(min-width: 1024px)").matches) placePreview(key);
  };

  const close = () => {
    setActive(null);
    glideRef.current = false;
    setGlide(false);
    setPreview((currentPreview) => ({ ...currentPreview, open: false }));
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setShown(null);
      closeTimer.current = null;
    }, reduce ? 0 : 180);
  };

  useLayoutEffect(() => {
    if (shown && preview.open) placePreview(shown);
    if (shown && preview.open && !glideRef.current) {
      const frame = window.requestAnimationFrame(() => {
        glideRef.current = true;
        setGlide(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
    // Placement follows the hovered node after the card content paints.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, preview.open, language]);

  useEffect(() => {
    measureLinks();
    const onResize = () => {
      measureLinks();
      if (shown) placePreview(shown);
    };
    window.addEventListener("resize", onResize);
    const observer = new ResizeObserver(onResize);
    if (stageRef.current) observer.observe(stageRef.current);
    const frame = window.requestAnimationFrame(measureLinks);
    return () => {
      window.removeEventListener("resize", onResize);
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
    // Links follow the stage after fonts and images settle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  useEffect(() => {
    Object.values(HOUSE_SHOTS).forEach((shot) => {
      const image = new window.Image();
      image.src = shot.desktop;
      if (image.decode) image.decode().catch(() => undefined);
    });
  }, []);

  useEffect(() => {
    const node = document.getElementById("ecossistema");
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setLive(Boolean(entry?.isIntersecting)),
      { rootMargin: "80px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      if (!desktop) return;
      const root = stageRef.current;
      if (!root) return;
      if (!root.contains(target)) close();
    };
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
    // Close only uses stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const previewMotion = {
    opacity: preview.open && current ? 1 : 0,
    visibility: preview.open && current ? ("visible" as const) : ("hidden" as const),
    transform: preview.open && current ? "translate(0px, 0px)" : `translate(${preview.slideX}px, ${preview.slideY}px)`,
    pointerEvents: preview.open && current ? ("auto" as const) : ("none" as const),
    transition: reduce
      ? "none"
      : glide
        ? "opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1), transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), left 0.22s cubic-bezier(0.22, 1, 0.36, 1), top 0.22s cubic-bezier(0.22, 1, 0.36, 1), width 0.18s cubic-bezier(0.22, 1, 0.36, 1)"
        : "opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1), transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <section id="ecossistema" aria-labelledby="ecossistema-heading" className={`services-stage relative scroll-mt-32 overflow-visible py-16 text-[#e8edf5] md:py-20 lg:pr-24 ${live ? "is-live" : ""}`}>
      <div className="container relative z-10 max-w-[1440px]">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <h2 id="ecossistema-heading" className="max-w-[12ch] font-display text-[clamp(2.6rem,5vw,4.6rem)] font-medium leading-[0.95] tracking-[-0.03em] text-[#e8edf5] lg:col-span-7">
            {t("ecosystem.title")}
          </h2>
          <p className="max-w-md text-[18px] font-light leading-[1.5] text-[#c5d2e6] lg:col-span-5 lg:justify-self-end">{t("ecosystem.subtitle")}</p>
        </div>
      </div>

      <div
        ref={stageRef}
        className="relative z-10 mt-8 hidden h-[46rem] w-full lg:block"
        onMouseLeave={close}
      >
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${links.width} ${links.height}`} fill="none" aria-hidden>
          <circle cx={links.hubX} cy={links.hubY} r="196" stroke="rgba(34,211,238,0.18)" strokeWidth="1.2" />
          {NODES.map((node) => {
            const point = links.nodes[node.key];
            if (!point) return null;
            const lit = active === node.key;
            return (
              <path
                key={node.key}
                d={`M${links.hubX} ${links.hubY} L${point.x} ${point.y}`}
                stroke={lit ? "#22d3ee" : "rgba(197,210,230,0.38)"}
                strokeWidth={lit ? 2 : 1.2}
              />
            );
          })}
        </svg>

        <div data-eco-hub className="absolute left-1/2 top-[48%] z-20 -translate-x-1/2 -translate-y-1/2">
          <span className="eco-ripple absolute inset-[-28%] rounded-full" aria-hidden />
          <div className="relative grid h-[7.5rem] w-[7.5rem] place-items-center rounded-full bg-white text-center shadow-[0_18px_40px_-24px_rgba(37,99,235,0.45)]">
            <p className="text-[26px] font-medium leading-none tracking-tight text-[#0b1220]">Energon</p>
          </div>
        </div>

        {services.map((service) => {
          const selected = active === service.key;
          return (
            <button
              key={service.key}
              type="button"
              ref={(node) => {
                nodeRefs.current[service.key] = node;
              }}
              className={`absolute z-30 flex max-w-[17.5rem] -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full px-3 py-2 text-left text-[15px] leading-snug transition-[box-shadow,background-color,color] duration-300 ${
                selected
                  ? "bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-white shadow-[0_0_28px_rgba(34,211,238,0.35)]"
                  : "bg-[#121a2e] text-[#e8edf5] shadow-[inset_0_0_0_1px_rgba(232,237,245,0.28)]"
              }`}
              style={{ left: `${service.x}%`, top: `${service.y}%` }}
              onMouseEnter={() => open(service.key)}
              onFocus={() => open(service.key)}
              onClick={() => {
                window.location.href = SERVICE_HREF[service.key];
              }}
              aria-pressed={selected}
            >
              <span className="relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SERVICE_LOGOS[service.key]} alt="" className="h-full w-full object-contain p-0.5" />
              </span>
              {service.title}
            </button>
          );
        })}

        <a
          ref={previewRef}
          href={current ? SERVICE_HREF[current.key] : "#ecossistema"}
          className="absolute z-40 rounded-2xl bg-white p-4 text-[#0b1220] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.45)]"
          style={{
            left: preview.left,
            top: preview.top,
            width: preview.width,
            transformOrigin: preview.origin,
            ...previewMotion,
          }}
          onMouseEnter={() => {
            if (shown) open(shown);
          }}
          aria-hidden={!preview.open}
        >
          {current ? (
            <>
              <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-[#eef3fa]">
                {services.map((service) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={service.key}
                    src={service.shot.desktop}
                    alt={service.key === current.key ? current.title : ""}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                    style={{
                      opacity: service.key === current.key ? 1 : 0,
                      transition: reduce ? "none" : "opacity 0.16s linear",
                    }}
                  />
                ))}
              </span>
              <span className="mt-3 block px-1 pb-1">
                <span className="block text-[24px] font-medium leading-tight">{current.title}</span>
                <span className="mt-1 block text-[15px] font-light leading-[1.45] text-[#3a4a63]">{current.description}</span>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  {current.chips.map((chip) => (
                    <span key={chip} className="rounded-full bg-[#eef3fa] px-2.5 py-1 text-[12px] text-[#0b1220]">
                      {chip}
                    </span>
                  ))}
                </span>
                <span className="mt-2 block text-[13px] text-[#2563eb]">{t("house.signature")}</span>
              </span>
            </>
          ) : null}
        </a>
      </div>

      <div className="container relative z-10 max-w-[1440px] pb-40 lg:hidden">
        <div className="relative mx-auto mt-8 h-[24rem] w-full max-w-md">
          <div className="absolute left-1/2 top-[42%] z-10 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white">
            <p className="text-[18px] font-medium text-[#0b1220]">Energon</p>
          </div>
          {services.map((service) => {
            const selected = (active ?? shown) === service.key;
            const place = MOBILE_PLACE[service.key];
            return (
              <button
                key={service.key}
                type="button"
                data-mobile-service={service.key}
                onClick={() => {
                  if ((active ?? shown) === service.key) {
                    window.location.href = SERVICE_HREF[service.key];
                    return;
                  }
                  open(service.key);
                }}
                className={`absolute z-20 flex max-w-[10.5rem] -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full px-2.5 py-2 text-left text-[12px] leading-snug ${
                  selected ? "bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-white" : "bg-[#121a2e] text-[#e8edf5]"
                }`}
                style={{ left: `${place.x}%`, top: `${place.y}%` }}
                aria-pressed={selected}
              >
                <span className="relative grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={SERVICE_LOGOS[service.key]} alt="" className="h-full w-full object-contain p-0.5" />
                </span>
                {service.title}
              </button>
            );
          })}
        </div>
        {current ? (
          <a href={SERVICE_HREF[current.key]} className="mt-4 block rounded-[18px] bg-white p-4 text-[#0b1220]">
            <span className="relative mb-3 block aspect-[4/3] overflow-hidden rounded-xl bg-[#eef3fa]">
              {services.map((service) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={service.key}
                  src={service.shot.desktop}
                  alt={service.key === current.key ? current.title : ""}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  style={{ opacity: service.key === current.key ? 1 : 0 }}
                />
              ))}
            </span>
            <span className="block text-[20px] font-medium">{current.title}</span>
            <span className="mt-1 block text-[15px] font-light leading-[1.5] text-[#3a4a63]">{current.description}</span>
            <span className="mt-2 flex flex-wrap gap-1.5">
              {current.chips.map((chip) => (
                <span key={chip} className="rounded-full bg-[#eef3fa] px-2.5 py-1 text-[12px] text-[#0b1220]">
                  {chip}
                </span>
              ))}
            </span>
            <span className="mt-2 block text-[13px] text-[#2563eb]">{t("house.signature")}</span>
            <span className="mt-4 inline-flex h-11 items-center rounded-full bg-[#2563eb] px-4 text-[15px] text-white">{t("house.open")}</span>
          </a>
        ) : (
          <p className="mt-4 text-center text-[15px] font-light text-[#c5d2e6]">{t("cluster.hintMobile")}</p>
        )}
      </div>
    </section>
  );
}
