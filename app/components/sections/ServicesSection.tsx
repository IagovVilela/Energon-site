"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { HOUSE_SHOTS, SERVICE_LOGOS } from "@/lib/energon-shots";
import { HOUSE_SERVICES, SERVICE_HREF } from "@/lib/environments";

type NodeKey = (typeof HOUSE_SERVICES)[number]["key"];
type Slot = "left-top" | "left-mid" | "left-bottom" | "right-top" | "right-mid" | "right-bottom" | "bottom";
type Side = "right" | "left" | "below" | "above";

const NODE_PLACE: Record<NodeKey, { x: number; y: number; slot: Slot }> = {
  barber: { x: 30, y: 20, slot: "left-top" },
  pages: { x: 27, y: 46, slot: "left-mid" },
  enterprise: { x: 30, y: 70, slot: "left-bottom" },
  clinic: { x: 70, y: 20, slot: "right-top" },
  learn: { x: 73, y: 46, slot: "right-mid" },
  gringo: { x: 70, y: 70, slot: "right-bottom" },
  custom: { x: 50, y: 84, slot: "bottom" },
};

const NODES = HOUSE_SERVICES.map((item) => ({
  key: item.key,
  ...NODE_PLACE[item.key],
}));

function diagramLayout(width: number) {
  const wide = width >= 1400;
  const cardW = 240;
  const leftEdge = wide ? 380 : Math.max(28, Math.round((width - 340 - 28) / 2 - cardW));
  const rightEdge = width - leftEdge;
  return {
    cardW,
    left: ((leftEdge + cardW / 2) / width) * 100,
    leftMid: ((Math.max(24, leftEdge - (wide ? 0 : 8)) + cardW / 2) / width) * 100,
    right: ((rightEdge - cardW / 2) / width) * 100,
    rightMid: ((Math.min(width - 24, rightEdge + (wide ? 0 : 8)) - cardW / 2) / width) * 100,
  };
}

const PREVIEW_WIDTH = 340;
const GAP = 14;
const PAD = 14;
const CLOSE_MS = 150;

type Box = { left: number; top: number; right: number; bottom: number };
type Point = { x: number; y: number };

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

function preferredSides(slot: Slot): Side[] {
  switch (slot) {
    case "left-top":
    case "left-mid":
    case "left-bottom":
      return ["left", "above", "below", "right"];
    case "right-top":
    case "right-mid":
    case "right-bottom":
      return ["right", "above", "below", "left"];
    case "bottom":
      return ["right", "left", "above", "below"];
    default: {
      const exhaustive: never = slot;
      return exhaustive;
    }
  }
}

function elbowPath(points: Point[], radius = 16) {
  if (points.length < 2) return "";
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1];
    const cur = points[i];
    const next = points[i + 1];
    const inLen = Math.hypot(cur.x - prev.x, cur.y - prev.y) || 1;
    const outLen = Math.hypot(next.x - cur.x, next.y - cur.y) || 1;
    const r = Math.min(radius, inLen / 2, outLen / 2);
    const before = {
      x: cur.x - ((cur.x - prev.x) / inLen) * r,
      y: cur.y - ((cur.y - prev.y) / inLen) * r,
    };
    const after = {
      x: cur.x + ((next.x - cur.x) / outLen) * r,
      y: cur.y + ((next.y - cur.y) / outLen) * r,
    };
    d += ` L${before.x} ${before.y} Q${cur.x} ${cur.y} ${after.x} ${after.y}`;
  }
  const last = points[points.length - 1];
  d += ` L${last.x} ${last.y}`;
  return d;
}

function routeFor(slot: Slot, card: Box, hub: Box): Point[] {
  const cardMidX = (card.left + card.right) / 2;
  const cardMidY = (card.top + card.bottom) / 2;
  const hubMidX = (hub.left + hub.right) / 2;
  const hubMidY = (hub.top + hub.bottom) / 2;
  switch (slot) {
    case "left-top": {
      const startX = card.right - 22;
      return [
        { x: startX, y: card.bottom },
        { x: startX, y: hubMidY },
        { x: hub.left, y: hubMidY },
      ];
    }
    case "left-bottom": {
      const startX = card.right - 22;
      return [
        { x: startX, y: card.top },
        { x: startX, y: hubMidY },
        { x: hub.left, y: hubMidY },
      ];
    }
    case "left-mid": {
      const channel = (card.right + hub.left) / 2;
      return [
        { x: card.right, y: cardMidY },
        { x: channel, y: cardMidY },
        { x: channel, y: hubMidY },
        { x: hub.left, y: hubMidY },
      ];
    }
    case "right-top": {
      const startX = card.left + 22;
      return [
        { x: startX, y: card.bottom },
        { x: startX, y: hubMidY },
        { x: hub.right, y: hubMidY },
      ];
    }
    case "right-bottom": {
      const startX = card.left + 22;
      return [
        { x: startX, y: card.top },
        { x: startX, y: hubMidY },
        { x: hub.right, y: hubMidY },
      ];
    }
    case "right-mid": {
      const channel = (card.left + hub.right) / 2;
      return [
        { x: card.left, y: cardMidY },
        { x: channel, y: cardMidY },
        { x: channel, y: hubMidY },
        { x: hub.right, y: hubMidY },
      ];
    }
    case "bottom":
      return [
        { x: hubMidX, y: hub.bottom },
        { x: hubMidX, y: card.top },
      ];
    default: {
      const exhaustive: never = slot;
      return exhaustive;
    }
  }
}

export function ServicesSection() {
  const { t, language } = useLanguage();
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLAnchorElement>(null);
  const cardRefs = useRef<Partial<Record<NodeKey, HTMLSpanElement | null>>>({});
  const closeTimer = useRef<number | null>(null);
  const [active, setActive] = useState<NodeKey | null>(null);
  const [shown, setShown] = useState<NodeKey | null>(null);
  const [live, setLive] = useState(false);
  const [preview, setPreview] = useState({
    left: 0,
    top: 0,
    width: PREVIEW_WIDTH,
    origin: "left center",
    slideX: 10,
    slideY: 0,
    open: false,
  });
  const [links, setLinks] = useState<{
    width: number;
    height: number;
    hub: Box | null;
    cards: Partial<Record<NodeKey, Box>>;
  }>({
    width: 1440,
    height: 680,
    hub: null,
    cards: {},
  });

  const layout = diagramLayout(links.width || 1440);
  const services = NODES.map((node) => {
    const x =
      node.slot === "left-mid" ? layout.leftMid :
      node.slot === "right-mid" ? layout.rightMid :
      node.slot === "bottom" ? 50 :
      node.slot.startsWith("left") ? layout.left :
      layout.right;
    return {
      ...node,
      x,
      title: t(`house.${node.key}.title`),
      description: t(`house.${node.key}.short`),
      chips: t(`house.${node.key}.chips`).split("|"),
      shot: HOUSE_SHOTS[node.key],
    };
  });
  const previewService = services.find((service) => service.key === shown) ?? null;

  const clearClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const close = () => {
    clearClose();
    setActive(null);
    setPreview((currentPreview) => ({ ...currentPreview, open: false }));
    setShown(null);
  };

  const scheduleClose = () => {
    clearClose();
    closeTimer.current = window.setTimeout(() => {
      close();
      closeTimer.current = null;
    }, reduce ? 0 : CLOSE_MS);
  };

  const measureLinks = () => {
    const stage = stageRef.current;
    const hub = stage?.querySelector("[data-eco-hub]");
    if (!stage || !hub) return;
    const stageBox = stage.getBoundingClientRect();
    const hubBox = hub.getBoundingClientRect();
    const cards: Partial<Record<NodeKey, Box>> = {};
    NODES.forEach((node) => {
      const card = cardRefs.current[node.key];
      if (!card) return;
      const box = card.getBoundingClientRect();
      cards[node.key] = {
        left: box.left - stageBox.left,
        top: box.top - stageBox.top,
        right: box.right - stageBox.left,
        bottom: box.bottom - stageBox.top,
      };
    });
    const next = {
      width: stageBox.width,
      height: stageBox.height,
      hub: {
        left: hubBox.left - stageBox.left,
        top: hubBox.top - stageBox.top,
        right: hubBox.right - stageBox.left,
        bottom: hubBox.bottom - stageBox.top,
      },
      cards,
    };
    setLinks((current) => (JSON.stringify(current) === JSON.stringify(next) ? current : next));
  };

  const placePreview = (key: NodeKey) => {
    const stage = stageRef.current;
    const card = cardRefs.current[key];
    const previewCard = previewRef.current;
    if (!stage || !card) return;

    const stageBox = stage.getBoundingClientRect();
    const nodeBox = card.getBoundingClientRect();
    if (stageBox.width < 320 || nodeBox.width < 8) return;

    const heading = document.getElementById("ecossistema-heading");
    const subtitle = document.getElementById("ecossistema-desc");
    const rail = document.querySelector<HTMLElement>(".contact-rail");
    const hub = stage.querySelector("[data-eco-hub]");
    const width = 340;
    const measured = previewCard?.offsetHeight ?? 0;
    const height = measured > 80 ? measured : Math.round(width * 0.5 + 124);
    const slot = NODE_PLACE[key].slot;

    const nodeRel: Box = {
      left: nodeBox.left - stageBox.left,
      top: nodeBox.top - stageBox.top,
      right: nodeBox.right - stageBox.left,
      bottom: nodeBox.bottom - stageBox.top,
    };
    const midX = (nodeRel.left + nodeRel.right) / 2;
    const midY = (nodeRel.top + nodeRel.bottom) / 2;

    const minTop = PAD;
    const maxBottom = stageBox.height - PAD;
    const maxRight = stageBox.width - PAD;
    const minLeft = PAD;

    const extras: Box[] = [];
    const pushIfVisible = (element: HTMLElement | null) => {
      if (!element) return;
      const box = element.getBoundingClientRect();
      if (box.bottom > stageBox.top && box.top < stageBox.bottom && box.right > stageBox.left && box.left < stageBox.right) {
        extras.push({
          left: box.left - stageBox.left,
          top: box.top - stageBox.top,
          right: box.right - stageBox.left,
          bottom: box.bottom - stageBox.top,
        });
      }
    };
    pushIfVisible(heading);
    pushIfVisible(subtitle);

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
      const node = cardRefs.current[item.key];
      if (!node || item.key === key) return null;
      const box = node.getBoundingClientRect();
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
          left: hubBox.left - stageBox.left - 8,
          top: hubBox.top - stageBox.top - 8,
          right: hubBox.right - stageBox.left + 8,
          bottom: hubBox.bottom - stageBox.top + 8,
        }
      : null;

    const sides = preferredSides(slot);
    const anchors: Array<{ left: number; top: number; side: Side; origin: string; slideX: number; slideY: number }> = [];

    const pushAnchor = (side: Side, left: number, top: number, origin: string, slideX: number, slideY: number) => {
      anchors.push({
        side,
        left: clamp(left, minLeft, Math.max(minLeft, maxRight - width)),
        top: clamp(top, minTop, Math.max(minTop, maxBottom - height)),
        origin,
        slideX,
        slideY,
      });
    };

    const sideMotion = (side: Side) => {
      switch (side) {
        case "right":
          return { origin: "left center", slideX: -10, slideY: 0 };
        case "left":
          return { origin: "right center", slideX: 10, slideY: 0 };
        case "below":
          return { origin: "center top", slideX: 0, slideY: -10 };
        case "above":
          return { origin: "center bottom", slideX: 0, slideY: 10 };
        default: {
          const exhaustive: never = side;
          return exhaustive;
        }
      }
    };

    sides.forEach((side) => {
      const motion = sideMotion(side);
      if (side === "right" || side === "left") {
        const left = side === "right" ? nodeRel.right + GAP : nodeRel.left - GAP - width;
        const maxTop = Math.max(minTop, maxBottom - height);
        for (let top = minTop; top <= maxTop; top += 10) {
          pushAnchor(side, left, top, motion.origin, motion.slideX, motion.slideY);
        }
        pushAnchor(side, left, midY - height / 2, motion.origin, motion.slideX, motion.slideY);
      } else {
        const top = side === "below" ? nodeRel.bottom + GAP : nodeRel.top - GAP - height;
        const maxLeft = Math.max(minLeft, maxRight - width);
        for (let left = minLeft; left <= maxLeft; left += 10) {
          pushAnchor(side, left, top, motion.origin, motion.slideX, motion.slideY);
        }
        pushAnchor(side, midX - width / 2, top, motion.origin, motion.slideX, motion.slideY);
      }
    });

    if (hubRel) {
      const motionAbove = sideMotion("above");
      const motionBelow = sideMotion("below");
      const aboveTop = hubRel.top - GAP - height;
      const belowTop = hubRel.bottom + GAP;
      pushAnchor("right", nodeRel.right + GAP, aboveTop, "left center", -10, 0);
      pushAnchor("left", nodeRel.left - GAP - width, aboveTop, "right center", 10, 0);
      pushAnchor("right", nodeRel.right + GAP, belowTop, "left center", -10, 0);
      pushAnchor("left", nodeRel.left - GAP - width, belowTop, "right center", 10, 0);
      pushAnchor("above", nodeRel.right + GAP, aboveTop, motionAbove.origin, motionAbove.slideX, motionAbove.slideY);
      pushAnchor("above", nodeRel.left - GAP - width, aboveTop, motionAbove.origin, motionAbove.slideX, motionAbove.slideY);
      pushAnchor("below", nodeRel.right + GAP, belowTop, motionBelow.origin, motionBelow.slideX, motionBelow.slideY);
      pushAnchor("below", nodeRel.left - GAP - width, belowTop, motionBelow.origin, motionBelow.slideX, motionBelow.slideY);
      pushAnchor("right", nodeRel.right + GAP, midY - height / 2, "left center", -10, 0);
      pushAnchor("left", nodeRel.left - GAP - width, midY - height / 2, "right center", 10, 0);
    }

    let best: { left: number; top: number; origin: string; slideX: number; slideY: number; score: number } | null = null;

    for (let index = 0; index < anchors.length; index += 1) {
      const anchor = anchors[index];
      const cardBox: Box = {
        left: anchor.left,
        top: anchor.top,
        right: anchor.left + width,
        bottom: anchor.top + height,
      };
      const coversNode = overlaps(cardBox, nodeRel, 6);
      const nodeHits = blockers.reduce((sum, box) => sum + areaOverlap(cardBox, box), 0);
      const extraHits = extras.reduce((sum, box) => sum + areaOverlap(cardBox, box), 0);
      const hubHit = hubRel ? areaOverlap(cardBox, hubRel) : 0;
      const dist = Math.hypot((cardBox.left + cardBox.right) / 2 - midX, (cardBox.top + cardBox.bottom) / 2 - midY);
      const gapX = Math.max(0, nodeRel.left - cardBox.right, cardBox.left - nodeRel.right);
      const gapY = Math.max(0, nodeRel.top - cardBox.bottom, cardBox.top - nodeRel.bottom);
      const adjacent = !coversNode && (gapX <= 36 || gapY <= 36);
      const preferred = sides.indexOf(anchor.side) * 40 + index * 0.01;
      const clear = !coversNode && nodeHits === 0 && extraHits === 0 && hubHit === 0;
      const score =
        (clear ? 0 : 500000) +
        (adjacent ? 0 : 80000) +
        (coversNode ? 300000 : 0) +
        nodeHits * 80 +
        extraHits * 70 +
        hubHit * 90 +
        dist * 0.25 +
        preferred;

      if (!best || score < best.score) {
        best = { left: anchor.left, top: anchor.top, origin: anchor.origin, slideX: anchor.slideX, slideY: anchor.slideY, score };
      }
    }

    if (!best) return;
    const chosen = best;

    setPreview((currentPreview) => {
      if (
        currentPreview.open &&
        currentPreview.left === chosen.left &&
        currentPreview.top === chosen.top &&
        currentPreview.width === width &&
        currentPreview.origin === chosen.origin
      ) {
        return currentPreview;
      }
      return {
        left: chosen.left,
        top: chosen.top,
        width,
        origin: chosen.origin,
        slideX: chosen.slideX,
        slideY: chosen.slideY,
        open: true,
      };
    });
  };

  const open = (key: NodeKey) => {
    clearClose();
    setActive(key);
    setShown(key);
    if (window.matchMedia("(min-width: 1024px)").matches) placePreview(key);
  };

  useLayoutEffect(() => {
    if (shown && window.matchMedia("(min-width: 1024px)").matches) placePreview(shown);
    return undefined;
    // Placement follows the hovered card after the preview paints.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, language]);

  useLayoutEffect(() => {
    measureLinks();
    return undefined;
    // Card positions follow the measured stage width.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [links.width]);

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
  }, []);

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
      { rootMargin: "120px", threshold: 0.08 }
    );
    observer.observe(node);
    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) setLive(true);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      if (!desktop) return;
      const root = stageRef.current;
      if (!root) return;
      if (!root.contains(target)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
    // Close only uses stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const previewMotion = {
    opacity: preview.open && previewService ? 1 : 0,
    visibility: preview.open && previewService ? ("visible" as const) : ("hidden" as const),
    transform: preview.open && previewService ? "translate(0px, 0px)" : `translate(${preview.slideX}px, ${preview.slideY}px)`,
    pointerEvents: preview.open && previewService ? ("auto" as const) : ("none" as const),
    transition: reduce ? "none" : "opacity 0.16s cubic-bezier(0.22, 1, 0.36, 1), transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)",
  };

  const hub = links.hub;

  return (
    <section
      id="ecossistema"
      aria-labelledby="ecossistema-heading"
      className={`services-stage relative scroll-mt-28 overflow-visible px-0 pb-5 pt-24 text-[#e8edf5] lg:flex lg:min-h-[100svh] lg:flex-col lg:pb-6 lg:pt-[5.75rem] ${live ? "is-live" : ""}`}
    >
      <div className="container relative z-10 max-w-[1440px]">
        <div className="grid items-end gap-3 lg:grid-cols-12 lg:gap-8">
          <h2 id="ecossistema-heading" className="max-w-[16ch] font-display text-[clamp(1.8rem,3.1vw,2.85rem)] font-medium leading-[0.96] tracking-[-0.03em] text-[#e8edf5] lg:col-span-6 lg:max-w-none">
            {t("ecosystem.title")}
          </h2>
          <p id="ecossistema-desc" className="max-w-md text-[15px] font-light leading-[1.4] text-[#c5d2e6] lg:col-span-6 lg:justify-self-end lg:text-[16px] lg:leading-[1.45]">{t("ecosystem.subtitle")}</p>
        </div>
      </div>

      <div
        ref={stageRef}
        className="relative z-10 mx-auto mt-3 hidden w-full max-w-[1440px] lg:block lg:h-[46rem] lg:min-h-[44rem]"
        onMouseLeave={scheduleClose}
        onMouseEnter={clearClose}
      >
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${links.width} ${links.height}`} fill="none" aria-hidden>
          {hub ? (
            <>
              <circle cx={(hub.left + hub.right) / 2} cy={(hub.top + hub.bottom) / 2} r={Math.min(links.width, links.height) * 0.18} stroke="rgba(34,211,238,0.16)" strokeWidth="1.1" />
              <circle cx={(hub.left + hub.right) / 2} cy={(hub.top + hub.bottom) / 2} r={Math.min(links.width, links.height) * 0.28} stroke="rgba(148,180,220,0.12)" strokeWidth="1" />
              <circle cx={(hub.left + hub.right) / 2} cy={(hub.top + hub.bottom) / 2} r={Math.min(links.width, links.height) * 0.38} stroke="rgba(148,180,220,0.08)" strokeWidth="1" />
              <path
                className="eco-branch"
                d={`M${(hub.left + hub.right) / 2} ${Math.max(18, hub.top - 78)} L${(hub.left + hub.right) / 2} ${hub.top}`}
                pathLength={100}
                stroke="rgba(165,243,252,0.45)"
                strokeWidth="1.3"
              />
            </>
          ) : null}
          {NODES.map((node, index) => {
            const card = links.cards[node.key];
            if (!card || !hub) return null;
            const lit = active === node.key;
            const points = routeFor(node.slot, card, hub);
            const d = elbowPath(points);
            return (
              <g key={node.key} style={{ ["--eco-i" as string]: index }}>
                <path
                  className={`eco-branch${lit ? " is-lit" : ""}`}
                  d={d}
                  pathLength={100}
                  stroke={lit ? "#67e8f9" : "rgba(165,243,252,0.55)"}
                  strokeWidth={lit ? 2.1 : 1.45}
                />
                <path
                  className={`eco-flow${lit ? " is-lit" : ""}`}
                  d={d}
                  pathLength={100}
                  stroke={lit ? "#ecfeff" : "rgba(186,230,253,0.95)"}
                  strokeWidth={lit ? 2.4 : 1.8}
                  strokeLinecap="round"
                />
                {points.map((point, pointIndex) => (
                  <circle
                    key={`${node.key}-${pointIndex}`}
                    cx={point.x}
                    cy={point.y}
                    r={lit ? 3.4 : 2.6}
                    fill={lit ? "#67e8f9" : "rgba(186,230,253,0.9)"}
                  />
                ))}
              </g>
            );
          })}
        </svg>

        <div data-eco-hub className="absolute left-1/2 top-[58%] z-20 w-[10.5rem] -translate-x-1/2 -translate-y-1/2">
          <span className="eco-ripple absolute inset-[-22%] rounded-[2rem]" aria-hidden />
          <div className="relative overflow-hidden rounded-[1.6rem] border border-white/15 bg-[#0d1526]/95 px-4 py-4 text-center shadow-[0_18px_40px_-20px_rgba(34,211,238,0.55)]">
            <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(34,211,238,0.2),rgba(37,99,235,0.14)_52%,rgba(124,58,237,0.18))]" aria-hidden />
            <span className="relative mx-auto grid h-[4.6rem] w-[4.6rem] place-items-center overflow-hidden rounded-full bg-[#0b1220]/40">
              <Image src="/brand/energon-e-3d-hero.webp" alt="" width={160} height={160} className="h-[88%] w-[88%] object-contain" />
            </span>
            <span className="relative mt-2 block font-display text-[1.35rem] font-medium tracking-[0.08em] text-white">{t("ecosystem.hub")}</span>
            <span className="relative mt-1 block whitespace-nowrap text-[12px] font-light text-[#c5d2e6]">{t("ecosystem.hubLine")}</span>
          </div>
        </div>

        {services.map((service) => {
          const selected = active === service.key;
          const iconBelow = service.slot === "bottom";
          return (
            <button
              key={service.key}
              type="button"
              className="absolute z-30 -translate-x-1/2 -translate-y-1/2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22d3ee]"
              style={{ left: `${service.x}%`, top: `${service.y}%`, width: layout.cardW }}
              onMouseEnter={() => open(service.key)}
              onMouseLeave={scheduleClose}
              onFocus={() => open(service.key)}
              onBlur={(event) => {
                const next = event.relatedTarget as Node | null;
                if (next && (previewRef.current?.contains(next) || stageRef.current?.contains(next))) return;
                scheduleClose();
              }}
              onClick={() => {
                window.location.href = SERVICE_HREF[service.key];
              }}
              aria-pressed={selected}
            >
              <span
                className={`absolute left-1/2 z-10 grid h-12 w-12 -translate-x-1/2 place-items-center overflow-hidden rounded-full bg-white shadow-[0_10px_22px_-14px_rgba(0,0,0,0.7)] ${
                  iconBelow ? "top-[calc(100%+0.45rem)]" : "bottom-[calc(100%+0.45rem)]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={SERVICE_LOGOS[service.key]} alt="" className="h-full w-full object-contain p-1.5" />
              </span>
              <span
                ref={(node) => {
                  cardRefs.current[service.key] = node;
                }}
                data-eco-card={service.key}
                className={`eco-card flex min-h-[4.75rem] items-center justify-center rounded-2xl px-4 py-3 text-center text-[16px] font-medium leading-snug ${
                  selected ? "is-lit text-white" : "text-[#e8edf5]"
                }`}
              >
                {service.title}
              </span>
            </button>
          );
        })}

        <a
          ref={previewRef}
          href={previewService ? SERVICE_HREF[previewService.key] : "#ecossistema"}
          className="absolute z-40 rounded-2xl bg-white p-3 text-[#0b1220] shadow-[0_22px_44px_-22px_rgba(0,0,0,0.55)]"
          style={{
            left: preview.left,
            top: preview.top,
            width: preview.width,
            transformOrigin: preview.origin,
            ...previewMotion,
          }}
          onMouseEnter={clearClose}
          onMouseLeave={scheduleClose}
          aria-hidden={!preview.open}
        >
          {previewService ? (
            <span key={previewService.key} className="relative block">
              <span className="relative block aspect-[2/1] overflow-hidden rounded-xl bg-[#eef3fa]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewService.shot.desktop} alt={previewService.title} className="absolute inset-0 h-full w-full object-cover object-top" />
              </span>
              <span className="mt-2.5 block px-0.5 pb-0.5">
                <span className="block text-[18px] font-medium leading-tight">{previewService.title}</span>
                <span className="mt-1 block text-[15px] font-light leading-[1.4] text-[#3a4a63]">{previewService.description}</span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                  {previewService.chips.map((chip) => (
                    <span key={chip} className="rounded-full bg-[#eef3fa] px-2.5 py-1 text-[13px] text-[#0b1220]">
                      {chip}
                    </span>
                  ))}
                </span>
                <span className="mt-1.5 block text-[13px] text-[#2563eb]">{t("house.signature")}</span>
              </span>
            </span>
          ) : null}
        </a>
      </div>

      <div className="container relative z-10 mt-4 max-w-[1440px] px-4 pb-36 lg:hidden">
        <ul className="divide-y divide-white/10 overflow-hidden rounded-[20px] border border-white/10 bg-[#10182a]/80">
          {services.map((service) => {
            const expanded = (active ?? shown) === service.key;
            return (
              <li key={service.key}>
                <button
                  type="button"
                  data-mobile-service={service.key}
                  aria-expanded={expanded}
                  className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left"
                  onClick={() => {
                    if (expanded) close();
                    else {
                      open(service.key);
                      window.requestAnimationFrame(() => {
                        document.getElementById("eco-mobile-card")?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
                      });
                    }
                  }}
                >
                  <span className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={SERVICE_LOGOS[service.key]} alt="" className="h-full w-full object-contain p-0.5" />
                  </span>
                  <span className="min-w-0 flex-1 text-[16px] font-medium leading-tight text-[#e8edf5]">{service.title}</span>
                </button>
                {expanded ? (
                  <div className="px-3.5 pb-4">
                    <a id="eco-mobile-card" href={SERVICE_HREF[service.key]} className="block scroll-mb-32 overflow-hidden rounded-2xl bg-white p-3.5 text-[#0b1220]">
                      <span className="relative mb-3 block aspect-[16/10] overflow-hidden rounded-xl bg-[#eef3fa]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={service.shot.desktop} alt={service.title} className="absolute inset-0 h-full w-full object-cover object-top" />
                      </span>
                      <span className="block text-[20px] font-medium leading-tight">{service.title}</span>
                      <span className="mt-1.5 block text-[16px] font-light leading-[1.45] text-[#3a4a63]">{service.description}</span>
                      <span className="mt-2.5 flex flex-wrap gap-1.5">
                        {service.chips.map((chip) => (
                          <span key={chip} className="rounded-full bg-[#eef3fa] px-2.5 py-1 text-[13px] text-[#0b1220]">
                            {chip}
                          </span>
                        ))}
                      </span>
                      <span className="mt-2 block text-[14px] text-[#2563eb]">{t("house.signature")}</span>
                      <span className="mt-3 inline-flex h-11 items-center rounded-full bg-[#2563eb] px-4 text-[15px] text-white">{t("house.open")}</span>
                    </a>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
