"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { subscribeScroll } from "@/lib/scroll-clock";

const SECTION_IDS = [
  "destaques",
  "produtos",
  "ecossistema-servicos",
  "sobre",
  "servicos",
  "resultados",
  "portfolio",
  "ecossistema",
  "processo",
  "prova-social",
  "faq",
  "fechamento",
  "contato",
];

interface Span {
  id: string;
  top: number;
  bottom: number;
  contentTop: number;
  contentBottom: number;
  contentLeft: number;
  contentRight: number;
}

interface GuideNode {
  id: string;
  x: number;
  y: number;
  enterY: number;
}

interface Obstacle {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function docTop(element: Element) {
  return element.getBoundingClientRect().top + window.scrollY;
}

function layoutBox(element: HTMLElement) {
  let top = 0;
  let left = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    left += node.offsetLeft;
    node = node.offsetParent as HTMLElement | null;
  }
  return { left, right: left + element.offsetWidth, top, bottom: top + element.offsetHeight };
}

function clipRect(element: Element, clipVertical = false) {
  const sticky = element.closest(".sticky");
  const laid = sticky && element instanceof HTMLElement ? layoutBox(element) : null;
  const rect = laid
    ? { left: laid.left, right: laid.right, top: laid.top - window.scrollY, bottom: laid.bottom - window.scrollY }
    : element.getBoundingClientRect();
  let left = rect.left;
  let right = rect.right;
  let top = rect.top;
  let bottom = rect.bottom;
  let parent = element.parentElement;

  while (parent) {
    const style = getComputedStyle(parent);
    const clipsX = /(hidden|clip|auto|scroll)/.test(`${style.overflow}${style.overflowX}`);
    const clipsY = clipVertical && /(hidden|clip|auto|scroll)/.test(`${style.overflow}${style.overflowY}`);
    if (clipsX || clipsY) {
      const box = parent.getBoundingClientRect();
      if (clipsX) {
        left = Math.max(left, box.left);
        right = Math.min(right, box.right);
      }
      if (clipsY) {
        top = Math.max(top, box.top);
        bottom = Math.min(bottom, box.bottom);
      }
    }
    parent = parent.parentElement;
  }

  if (right - left < 2 || bottom - top < 2) return null;
  return { left, right, top: top + window.scrollY, bottom: bottom + window.scrollY };
}

function inSiteChrome(node: Element) {
  if (node.closest("nav, footer")) return true;
  const header = node.closest("header");
  if (header && !header.closest("section")) return true;
  let current: Element | null = node;
  while (current) {
    if (getComputedStyle(current).position === "fixed") return true;
    current = current.parentElement;
  }
  return false;
}

function collectObstacles() {
  const boxes: Obstacle[] = [];
  const seen = new Set<Element>();
  document
    .querySelectorAll("section header, h1, h2, h3, p, li, img, button, a, figure, blockquote, .editorial-label, .rise")
    .forEach((node) => {
      if (inSiteChrome(node)) return;
      const target = node.matches("section header") ? node : (node.closest(".rise") ?? node);
      if (seen.has(target)) return;
      seen.add(target);
      const box = clipRect(target, false);
      if (box) boxes.push(box);
    });
  return boxes;
}

function boundsFromObstacles(section: Element, obstacles: Obstacle[]) {
  const top = docTop(section);
  const bottom = top + (section as HTMLElement).offsetHeight;
  const inside = obstacles.filter((box) => box.bottom > top + 4 && box.top < bottom - 4);
  if (inside.length === 0) {
    return {
      contentLeft: 48,
      contentRight: document.documentElement.clientWidth - 48,
      contentTop: top + 32,
      contentBottom: bottom - 32,
    };
  }
  return {
    contentLeft: Math.min(...inside.map((box) => box.left)),
    contentRight: Math.max(...inside.map((box) => box.right)),
    contentTop: Math.min(...inside.map((box) => box.top)),
    contentBottom: Math.max(...inside.map((box) => box.bottom)),
  };
}

function hitsObstacle(x: number, y: number, obstacles: Obstacle[], pad: number) {
  return obstacles.some(
    (box) => x >= box.left - pad && x <= box.right + pad && y >= box.top - pad && y <= box.bottom + pad
  );
}

function railX(
  span: Span | undefined,
  side: "left" | "right",
  width: number,
  contactLeft: number,
  obstacles: Obstacle[]
) {
  if (!span) return null;
  const mobile = width < 1024;
  const pad = mobile ? 16 : 28;
  const inset = mobile ? 10 : 24;
  const x =
    side === "left"
      ? Math.max(mobile ? 8 : 14, span.contentLeft - pad)
      : Math.min(width - (mobile ? 8 : 16), contactLeft - 24, span.contentRight + pad);
  const clear = side === "left" ? x <= span.contentLeft - inset : x >= span.contentRight + inset;
  if (!clear) return null;
  const midY = (span.contentTop + span.contentBottom) / 2;
  if (hitsObstacle(x, midY, obstacles, width < 1024 ? 10 : 24)) return null;
  return x;
}

function curveClear(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  obstacles: Obstacle[],
  pad: number
) {
  const c1y = y0 + (y1 - y0) * 0.62;
  const c2y = y1 - (y1 - y0) * 0.62;
  for (let i = 0; i <= 32; i += 1) {
    const t = i / 32;
    const u = 1 - t;
    const x = u * u * u * x0 + 3 * u * u * t * x0 + 3 * u * t * t * x1 + t * t * t * x1;
    const y = u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1;
    if (hitsObstacle(x, y, obstacles, pad)) return false;
  }
  return true;
}

function buildPath(width: number, spans: Span[], start: number, end: number, obstacles: Obstacle[], contactLeft: number) {
  if (spans.length === 0) return "";
  const single = width < 1024;
  const pad = single ? 10 : 24;
  let side: "left" | "right" = single ? "left" : "right";
  const first = spans[0];
  let x = railX(first, side, width, contactLeft, obstacles) ?? railX(first, "left", width, contactLeft, obstacles) ?? (width < 1024 ? 8 : 28);
  if (railX(first, side, width, contactLeft, obstacles) == null) side = "left";
  const marginX = (nextSide: "left" | "right") =>
    nextSide === "left" ? (width < 1024 ? 8 : 16) : Math.min(width - 16, contactLeft - 22);
  let y = start;
  let d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;

  spans.forEach((span, index) => {
    const next = spans[index + 1];
    const breathTop = next ? span.contentBottom + pad : end;
    const breathBottom = next ? next.contentTop - pad : end;
    const breath = breathBottom - breathTop;

    let nextSide = side;
    let nextX = x;
    if (next && !single && breath >= 168) {
      const preferred: "left" | "right" = side === "left" ? "right" : "left";
      const preferredX = railX(next, preferred, width, contactLeft, obstacles);
      const sameX = railX(next, side, width, contactLeft, obstacles);
      if (preferredX != null && curveClear(x, breathTop, preferredX, breathBottom, obstacles, pad)) {
        nextSide = preferred;
        nextX = preferredX;
      } else if (sameX != null) {
        nextX = sameX;
      } else {
        nextX = marginX(side);
      }
    } else if (next) {
      const sameX = railX(next, side, width, contactLeft, obstacles);
      nextX = sameX ?? marginX(side);
      if (sameX == null) nextSide = side;
    }

    const midY = (span.contentTop + span.contentBottom) / 2;
    if (hitsObstacle(x, midY, obstacles, pad)) {
      const left = marginX("left");
      const right = marginX("right");
      x = !hitsObstacle(left, midY, obstacles, 8) ? left : right;
      side = x === left ? "left" : "right";
    }

    const wantsTurn = next != null && (nextSide !== side || Math.abs(nextX - x) > 2);
    const switching =
      wantsTurn && breath >= 96 && curveClear(x, breathTop, nextX, breathBottom, obstacles, pad);
    if (wantsTurn && !switching) {
      nextSide = side;
      nextX = x;
    }
    const railEnd = switching ? breathTop : next ? Math.max(y + 8, Math.min(breathBottom, next.contentTop - pad)) : end;
    if (railEnd > y + 1) {
      d += ` L ${x.toFixed(1)} ${railEnd.toFixed(1)}`;
      y = railEnd;
    }

    if (!switching || !next) {
      if (next && Math.abs(nextX - x) > 2) x = nextX;
      return;
    }

    const c1y = breathTop + breath * 0.62;
    const c2y = breathBottom - breath * 0.62;
    d += ` C ${x.toFixed(1)} ${c1y.toFixed(1)}, ${nextX.toFixed(1)} ${c2y.toFixed(1)}, ${nextX.toFixed(1)} ${breathBottom.toFixed(1)}`;
    x = nextX;
    side = nextSide;
    y = breathBottom;
  });

  if (end > y + 1) d += ` L ${x.toFixed(1)} ${end.toFixed(1)}`;
  return d;
}

type PathSample = { len: number; x: number; y: number };
type PathPoint = { x: number; y: number };

function cubicPoint(p0: PathPoint, p1: PathPoint, p2: PathPoint, p3: PathPoint, t: number): PathPoint {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return {
    x: uu * u * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + tt * t * p3.x,
    y: uu * u * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + tt * t * p3.y,
  };
}

function flattenPath(d: string) {
  const tokens = d.match(/[MLC]|-?\d+(?:\.\d+)?/g) ?? [];
  const points: PathPoint[] = [];
  let index = 0;
  let cursor: PathPoint = { x: 0, y: 0 };

  const pushPoint = (point: PathPoint) => {
    const last = points[points.length - 1];
    if (!last || Math.hypot(point.x - last.x, point.y - last.y) > 0.04) points.push(point);
    cursor = point;
  };

  while (index < tokens.length) {
    const command = tokens[index];
    index += 1;
    if (command === "M") {
      cursor = { x: Number(tokens[index]), y: Number(tokens[index + 1]) };
      index += 2;
      points.push(cursor);
      continue;
    }
    if (command === "L") {
      const end = { x: Number(tokens[index]), y: Number(tokens[index + 1]) };
      index += 2;
      const start = cursor;
      const dist = Math.hypot(end.x - start.x, end.y - start.y);
      const steps = Math.max(1, Math.ceil(dist / 2));
      for (let step = 1; step <= steps; step += 1) {
        const t = step / steps;
        pushPoint({ x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t });
      }
      continue;
    }
    if (command === "C") {
      const p1 = { x: Number(tokens[index]), y: Number(tokens[index + 1]) };
      const p2 = { x: Number(tokens[index + 2]), y: Number(tokens[index + 3]) };
      const p3 = { x: Number(tokens[index + 4]), y: Number(tokens[index + 5]) };
      index += 6;
      const p0 = cursor;
      let rough = 0;
      let previous = p0;
      for (let step = 1; step <= 24; step += 1) {
        const point = cubicPoint(p0, p1, p2, p3, step / 24);
        rough += Math.hypot(point.x - previous.x, point.y - previous.y);
        previous = point;
      }
      const steps = Math.max(12, Math.ceil(rough));
      for (let step = 1; step <= steps; step += 1) {
        pushPoint(cubicPoint(p0, p1, p2, p3, step / steps));
      }
      continue;
    }
    break;
  }

  return points;
}

function samplePath(d: string) {
  const points = flattenPath(d);
  if (points.length === 0) return [];

  const lengths = [0];
  for (let index = 1; index < points.length; index += 1) {
    lengths.push(lengths[index - 1] + Math.hypot(points[index].x - points[index - 1].x, points[index].y - points[index - 1].y));
  }

  const total = lengths[lengths.length - 1];
  const step = Math.max(6, total / 1200);
  const samples: PathSample[] = [];
  let cursor = 0;

  const pointAt = (length: number) => {
    while (cursor < lengths.length - 2 && lengths[cursor + 1] < length) cursor += 1;
    const startLen = lengths[cursor];
    const endLen = lengths[Math.min(cursor + 1, lengths.length - 1)];
    const span = endLen - startLen;
    const start = points[cursor];
    const end = points[Math.min(cursor + 1, points.length - 1)];
    const t = span < 0.001 ? 0 : Math.min(1, Math.max(0, (length - startLen) / span));
    return { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t };
  };

  for (let len = 0; len < total; len += step) {
    const point = pointAt(len);
    samples.push({ len, x: point.x, y: point.y });
  }
  const end = points[points.length - 1];
  samples.push({ len: total, x: end.x, y: end.y });
  return samples;
}

function lengthAtY(samples: PathSample[], targetY: number) {
  if (samples.length === 0) return 0;
  let low = 0;
  let high = samples.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (samples[mid].y < targetY) low = mid + 1;
    else high = mid;
  }
  const next = samples[low];
  const prev = samples[Math.max(0, low - 1)];
  const span = next.y - prev.y;
  if (Math.abs(span) < 0.001) return next.len;
  const t = Math.min(1, Math.max(0, (targetY - prev.y) / span));
  return prev.len + (next.len - prev.len) * t;
}

function pointAtLength(samples: PathSample[], length: number) {
  if (samples.length === 0) return { x: 0, y: 0 };
  let low = 0;
  let high = samples.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (samples[mid].len < length) low = mid + 1;
    else high = mid;
  }
  const next = samples[low];
  const prev = samples[Math.max(0, low - 1)];
  const span = next.len - prev.len;
  if (span < 0.001) return { x: next.x, y: next.y };
  const t = Math.min(1, Math.max(0, (length - prev.len) / span));
  return { x: prev.x + (next.x - prev.x) * t, y: prev.y + (next.y - prev.y) * t };
}

export function ScrollCurve() {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const baseRef = useRef<SVGPathElement>(null);
  const drawnRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const nodeGroupRef = useRef<SVGGElement>(null);
  const nodesRef = useRef<GuideNode[]>([]);
  const pathLenRef = useRef(0);
  const samplesRef = useRef<PathSample[]>([]);
  const [box, setBox] = useState({ width: 0, height: 0, d: "" });

  useEffect(() => {
    let frame = 0;
    let alive = true;
    const pendingImages: HTMLImageElement[] = [];
    const layout = () => {
      if (!alive) return;
      const width = document.documentElement.clientWidth;
      const footer = document.querySelector("footer");
      const contentBottom = footer ? docTop(footer) + (footer as HTMLElement).offsetHeight : document.body.offsetHeight;
      const height = Math.max(contentBottom, window.innerHeight);
      const spans: Span[] = [];
      const obstacles = collectObstacles();
      const contact = document.querySelector(".fixed.bottom-6.right-4");
      const contactBox = contact?.getBoundingClientRect();
      const contactLeft = contactBox && contactBox.width > 8 ? contactBox.left : width;

      const hero = document.querySelector(".hero-sides");
      if (hero) {
        spans.push({
          id: "hero",
          top: docTop(hero),
          bottom: docTop(hero) + (hero as HTMLElement).offsetHeight,
          ...boundsFromObstacles(hero, obstacles),
        });
      }

      for (const id of SECTION_IDS) {
        const section = document.getElementById(id);
        if (!section) continue;
        spans.push({
          id,
          top: docTop(section),
          bottom: docTop(section) + section.offsetHeight,
          ...boundsFromObstacles(section, obstacles),
        });
      }

      if (spans.length === 0) return;

      const start = width < 1024 ? 88 : 112;
      const end = footer ? docTop(footer) - 18 : height - 48;
      const d = buildPath(width, spans, start, end, obstacles, contactLeft);
      if (!d) return;
      setBox((current) => (
        current.width === width && current.height === height && current.d === d
          ? current
          : { width, height, d }
      ));
    };

    const schedule = () => {
      if (!alive) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    };

    let settle = 0;
    const scheduleSoon = () => {
      if (!alive) return;
      window.clearTimeout(settle);
      settle = window.setTimeout(schedule, 80);
    };

    schedule();
    const late = window.setTimeout(schedule, 700);
    const later = window.setTimeout(schedule, 1800);
    window.addEventListener("resize", scheduleSoon);
    window.addEventListener("load", schedule);
    document.fonts?.ready.then(schedule).catch(() => undefined);
    document.querySelectorAll("img").forEach((image) => {
      if (image.complete) return;
      pendingImages.push(image);
      image.addEventListener("load", scheduleSoon, { once: true });
    });
    const observer = new ResizeObserver(scheduleSoon);
    observer.observe(document.body);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      window.clearTimeout(later);
      window.clearTimeout(settle);
      window.removeEventListener("resize", scheduleSoon);
      window.removeEventListener("load", schedule);
      pendingImages.forEach((image) => image.removeEventListener("load", scheduleSoon));
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const path = drawnRef.current;
    const base = baseRef.current;
    const group = nodeGroupRef.current;
    if (!path || !base || !group || !box.d) return;

    const samples = samplePath(box.d);
    samplesRef.current = samples;
    const length = samples[samples.length - 1]?.len ?? 0;
    pathLenRef.current = length;
    base.style.strokeDasharray = "";
    path.style.strokeDasharray = `${length} ${length}`;

    const nodes: GuideNode[] = [];
    for (const id of SECTION_IDS) {
      const section = document.getElementById(id);
      if (!section) continue;
      const enterY = docTop(section) + 36;
      const at = lengthAtY(samples, enterY);
      const point = pointAtLength(samples, at);
      nodes.push({ id, x: point.x, y: point.y, enterY });
    }
    const footer = document.querySelector("footer");
    if (footer) {
      const point = pointAtLength(samples, length);
      nodes.push({ id: "footer", x: point.x, y: point.y, enterY: docTop(footer) });
    }
    nodesRef.current = nodes;

    const radius = box.width < 1024 ? 3 : 5.5;
    group.replaceChildren(
      ...nodes.map((node) => {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        circle.setAttribute("cx", node.x.toFixed(1));
        circle.setAttribute("cy", node.y.toFixed(1));
        circle.setAttribute("r", String(radius));
        circle.setAttribute("class", "guide-node");
        circle.dataset.node = node.id;
        return circle;
      })
    );

    const startY = samples[0]?.y ?? 0;
    const endY = samples[samples.length - 1]?.y ?? 0;

    const paint = (scroll: number, max: number) => {
      const progress = Math.min(1, Math.max(0, scroll / Math.max(1, max)));
      const followY = scroll + window.innerHeight * 0.62;
      const mappedY = startY + (endY - startY) * progress;
      const targetY = progress >= 0.995 ? endY : Math.min(endY, Math.max(startY, Math.min(mappedY, followY)));
      const drawn = reduce ? length : Math.max(lengthAtY(samplesRef.current, targetY), progress > 0 ? 0 : Math.min(36, length));
      path.style.strokeDashoffset = String(length - drawn);

      const tip = tipRef.current;
      if (tip) {
        const point = pointAtLength(samplesRef.current, drawn);
        tip.setAttribute("transform", `translate(${point.x} ${point.y})`);
        tip.style.opacity = reduce || progress >= 0.995 ? "0" : "1";
      }

      const line = window.innerHeight * 0.85;
      group.querySelectorAll<SVGCircleElement>(".guide-node").forEach((circle) => {
        const node = nodesRef.current.find((item) => item.id === circle.dataset.node);
        if (!node) return;
        const section = node.id === "footer" ? document.querySelector("footer") : document.getElementById(node.id);
        const lit = reduce || (section ? section.getBoundingClientRect().top <= line : false);
        const wasLit = circle.classList.contains("is-lit");
        circle.classList.toggle("is-lit", lit);
        if (lit && !wasLit && !reduce) {
          circle.classList.remove("is-pulse");
          void circle.getBoundingClientRect();
          circle.classList.add("is-pulse");
        }
        if (!lit) circle.classList.remove("is-pulse");
      });
    };

    const unsubscribe = subscribeScroll((frame) => {
      paint(frame.scroll, frame.max);
    });
    return unsubscribe;
  }, [box.d, box.width, reduce]);

  if (!box.d) return null;

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible"
      width={box.width}
      height={box.height}
      viewBox={`0 0 ${box.width} ${box.height}`}
      aria-hidden
    >
      <defs>
        <linearGradient id="energon-guide" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={box.height}>
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="52%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id="guide-node-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
        <radialGradient id="energon-guide-glow">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        ref={baseRef}
        d={box.d}
        fill="none"
        stroke="#7aa0c4"
        strokeWidth={box.width < 1024 ? 1.5 : 1.75}
        strokeLinecap="round"
        opacity={0.16}
      />
      <path
        ref={drawnRef}
        d={box.d}
        fill="none"
        stroke="url(#energon-guide)"
        strokeWidth={box.width < 1024 ? 1.5 : 1.75}
        strokeLinecap="round"
      />
      <g ref={nodeGroupRef} />
      <g ref={tipRef} style={{ opacity: 0 }}>
        <circle r={box.width < 1024 ? 6 : 12} fill="url(#energon-guide-glow)" />
        <circle r={box.width < 1024 ? 2.6 : 4} fill="#22D3EE" />
        <circle r={box.width < 1024 ? 1.2 : 1.7} fill="#ffffff" />
      </g>
    </svg>
  );
}
