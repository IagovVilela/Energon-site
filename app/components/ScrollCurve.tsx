"use client";

import { useLayoutEffect, useRef, useState } from "react";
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

function layoutTop(element: HTMLElement) {
  return layoutBox(element).top;
}

function pageMaxScroll() {
  const height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  return Math.max(1, height - window.innerHeight);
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
    .querySelectorAll("section header, section article, section form, section .sticky, h1, h2, h3, p, li, img, button, a, figure, blockquote, input, textarea, label, .editorial-label, .rise")
    .forEach((node) => {
      if (inSiteChrome(node)) return;
      const target = node.matches("section header") ? node : (node.closest(".rise") ?? node);
      if (seen.has(target)) return;
      const style = getComputedStyle(target);
      if (style.visibility === "hidden" || style.display === "none") return;
      if (target.getAttribute("aria-hidden") === "true") return;
      seen.add(target);
      const box = clipRect(target, false);
      if (!box) return;
      const viewport = document.documentElement.clientWidth;
      const stickyShell = node.classList.contains("sticky") || target.classList.contains("sticky");
      if (stickyShell && box.right - box.left >= viewport - 2) return;
      boxes.push(box);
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

function bleedBand(box: Obstacle) {
  return box.right - box.left >= document.documentElement.clientWidth - 28;
}

function hitsContent(x: number, y: number, obstacles: Obstacle[], pad: number) {
  return obstacles.some(
    (box) =>
      !bleedBand(box) &&
      x >= box.left - pad &&
      x <= box.right + pad &&
      y >= box.top - pad &&
      y <= box.bottom + pad
  );
}

function gutterX(side: "left" | "right", width: number, contactLeft: number) {
  if (width < 1024) return side === "left" ? 6 : width - 6;
  if (side === "left") return 10;
  const outer = width - 10;
  // The contact rail is fixed on the right. Stay in the outer strip when it clears the buttons.
  if (outer >= contactLeft + 44) return outer;
  return Math.max(10, Math.min(outer, contactLeft - 18));
}

function railFits(x: number, span: Span, obstacles: Obstacle[], pad: number) {
  const top = Math.min(span.top, span.contentTop);
  const bottom = Math.max(span.bottom, span.contentBottom);
  for (let y = top; y <= bottom; y += 14) {
    if (hitsObstacle(x, y, obstacles, pad)) return false;
  }
  return !hitsObstacle(x, bottom, obstacles, pad);
}

function railPadFor(width: number) {
  return width < 1024 ? 3 : 4;
}

function curvePadFor(width: number) {
  return width < 1024 ? 4 : 6;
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
  const pad = railPadFor(width);
  const gutter = gutterX(side, width, contactLeft);
  if (railFits(gutter, span, obstacles, pad)) return gutter;
  const inset = mobile ? 6 : 18;
  const near =
    side === "left"
      ? Math.max(gutter, Math.min(span.contentLeft - inset, width * 0.22))
      : Math.min(width - (mobile ? 8 : 12), Math.max(span.contentRight + inset, gutter));
  const outside = side === "left" ? near <= span.contentLeft - pad : near >= span.contentRight + pad;
  if (outside && Math.abs(near - gutter) > 1 && railFits(near, span, obstacles, pad)) return near;
  return null;
}

const CROSS_HANDLE = 0.42;
const MAX_LATERAL_SLOPE = 1.45;

function cubicAt(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  handle: number,
  t: number
) {
  const rise = y1 - y0;
  const c1y = y0 + rise * handle;
  const c2y = y1 - rise * handle;
  const u = 1 - t;
  return {
    x: u * u * u * x0 + 3 * u * u * t * x0 + 3 * u * t * t * x1 + t * t * t * x1,
    y: u * u * u * y0 + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * y1,
  };
}

function cubicCommand(x0: number, y0: number, x1: number, y1: number, handle: number) {
  const rise = y1 - y0;
  const c1y = y0 + rise * handle;
  const c2y = y1 - rise * handle;
  return ` C ${x0.toFixed(1)} ${c1y.toFixed(1)}, ${x1.toFixed(1)} ${c2y.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}

function peakSlope(x0: number, y0: number, x1: number, y1: number, handle: number) {
  let previous = { x: x0, y: y0 };
  let peak = 0;
  for (let step = 1; step <= 64; step += 1) {
    const point = cubicAt(x0, y0, x1, y1, handle, step / 64);
    const dy = point.y - previous.y;
    if (dy > 0.001) peak = Math.max(peak, Math.abs(point.x - previous.x) / dy);
    previous = point;
  }
  return peak;
}

function heightForSlope(dx: number) {
  const span = Math.abs(dx);
  let height = Math.max(96, span / MAX_LATERAL_SLOPE);
  for (let step = 0; step < 24; step += 1) {
    if (peakSlope(0, 0, span, height, CROSS_HANDLE) <= MAX_LATERAL_SLOPE) return Math.ceil(height);
    height += Math.max(16, span * 0.04);
  }
  return Math.ceil(height);
}

function curveHits(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  obstacles: Obstacle[],
  pad: number
) {
  let hits = 0;
  const steps = Math.max(48, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
  for (let step = 0; step <= steps; step += 1) {
    const point = cubicAt(x0, y0, x1, y1, CROSS_HANDLE, step / steps);
    if (hitsContent(point.x, point.y, obstacles, pad)) hits += 1;
  }
  return hits;
}

function railHits(x: number, y0: number, y1: number, obstacles: Obstacle[], pad: number) {
  if (y1 <= y0) return 0;
  let hits = 0;
  for (let y = y0; y <= y1; y += 8) {
    if (hitsContent(x, y, obstacles, pad)) hits += 1;
  }
  return hits;
}

function pathHits(d: string, obstacles: Obstacle[], pad: number) {
  return samplePath(d).some((point) => hitsContent(point.x, point.y, obstacles, pad));
}

function railFor(
  side: "left" | "right",
  span: Span | undefined,
  width: number,
  contactLeft: number,
  obstacles: Obstacle[]
) {
  return railX(span, side, width, contactLeft, obstacles) ?? gutterX(side, width, contactLeft);
}

function findCrossing(
  x0: number,
  x1: number,
  yMin: number,
  yMax: number,
  obstacles: Obstacle[],
  pad: number,
  allowCovered: boolean
) {
  const height = heightForSlope(x1 - x0);
  if (yMax - yMin < height) return null;
  let best: { y0: number; y1: number; hits: number } | null = null;
  for (let y0 = yMin; y0 + height <= yMax; y0 += 14) {
    if (peakSlope(x0, y0, x1, y0 + height, CROSS_HANDLE) > MAX_LATERAL_SLOPE) continue;
    const hits = curveHits(x0, y0, x1, y0 + height, obstacles, pad);
    if (!allowCovered && hits > 0) continue;
    const railLead = railHits(x0, yMin, y0, obstacles, pad);
    if (!allowCovered && railLead > 0) continue;
    if (!best || hits < best.hits || (hits === best.hits && railLead === 0 && y0 < best.y0)) {
      best = { y0, y1: y0 + height, hits };
    }
    if (!allowCovered && best && best.hits === 0) return best;
  }
  return best;
}

function buildPath(width: number, spans: Span[], start: number, end: number, obstacles: Obstacle[], contactLeft: number, allowTurns = true) {
  if (spans.length === 0) return "";
  const curvePad = curvePadFor(width);
  const first = spans[0];
  const leftStart = railX(first, "left", width, contactLeft, obstacles);
  const rightStart = railX(first, "right", width, contactLeft, obstacles);
  let side: "left" | "right" = leftStart == null && rightStart != null ? "right" : "left";
  let x = side === "left" ? (leftStart ?? gutterX("left", width, contactLeft)) : (rightStart ?? gutterX("right", width, contactLeft));
  let y = start;
  let d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
  let crossings = 0;

  const appendRail = (until: number) => {
    if (until > y + 1) {
      d += cubicCommand(x, y, x, until, 1 / 3);
      y = until;
    }
  };

  const tryCross = (allowCovered: boolean) => {
    const nextSide: "left" | "right" = side === "left" ? "right" : "left";
    const nextSpan = spans.find((span) => span.bottom > y + 8) ?? spans[spans.length - 1];
    const nextX = railFor(nextSide, nextSpan, width, contactLeft, obstacles);
    if (Math.abs(nextX - x) < 8) return false;
    const found = findCrossing(x, nextX, y + 8, end - 8, obstacles, curvePad, allowCovered);
    if (!found) return false;
    if (allowCovered && found.hits > 18 && crossings > 0) return false;
    appendRail(found.y0);
    d += cubicCommand(x, found.y0, nextX, found.y1, CROSS_HANDLE);
    x = nextX;
    side = nextSide;
    y = found.y1;
    crossings += 1;
    return true;
  };

  if (allowTurns) {
    while (y < end - 120 && tryCross(false)) {
      if (crossings >= 6) break;
    }
    if (crossings < 2) {
      while (crossings < 2 && y < end - 120 && tryCross(true)) {
        /* second pass keeps a slow crossing when the clear corridor is shorter than the slope needs */
      }
    }
  }

  const last = spans[spans.length - 1];
  if (width < 1024 && last?.id === "contato") {
    const endX = x < width / 2 ? width - 6 : 6;
    const height = heightForSlope(endX - x);
    const y0 = Math.max(y + 8, end - height);
    if (end - y0 >= height * 0.92 && peakSlope(x, y0, endX, end, CROSS_HANDLE) <= MAX_LATERAL_SLOPE) {
      appendRail(y0);
      d += cubicCommand(x, y0, endX, end, CROSS_HANDLE);
      return d;
    }
  }

  appendRail(end);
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
  for (let index = 1; index < samples.length; index += 1) {
    if (samples[index].y <= samples[index - 1].y) samples[index].y = samples[index - 1].y + 0.01;
  }
  return samples;
}

function sampleAtY(samples: PathSample[], targetY: number): PathSample {
  if (samples.length === 0) return { len: 0, x: 0, y: 0 };
  if (targetY <= samples[0].y) return samples[0];
  const last = samples[samples.length - 1];
  if (targetY >= last.y) return last;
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
  if (Math.abs(span) < 0.001) return next;
  const t = Math.min(1, Math.max(0, (targetY - prev.y) / span));
  return {
    len: prev.len + (next.len - prev.len) * t,
    x: prev.x + (next.x - prev.x) * t,
    y: prev.y + (next.y - prev.y) * t,
  };
}

function lengthAtY(path: SVGPathElement, targetY: number, total: number) {
  if (total <= 0) return 0;
  const start = path.getPointAtLength(0);
  const finish = path.getPointAtLength(total);
  if (targetY <= start.y) return 0;
  if (targetY >= finish.y) return total;
  let low = 0;
  let high = total;
  for (let step = 0; step < 28; step += 1) {
    const mid = (low + high) / 2;
    if (path.getPointAtLength(mid).y < targetY) low = mid;
    else high = mid;
  }
  return high;
}

export function ScrollCurve() {
  const reduce = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const sceneRef = useRef<SVGGElement>(null);
  const baseRef = useRef<SVGPathElement>(null);
  const drawnRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const nodeGroupRef = useRef<SVGGElement>(null);
  const nodesRef = useRef<GuideNode[]>([]);
  const pathLenRef = useRef(0);
  const samplesRef = useRef<PathSample[]>([]);
  const [box, setBox] = useState({ width: 0, height: 0, view: 0, d: "" });

  useLayoutEffect(() => {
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

      const mark = document.querySelector(".footer-wordmark");
      const end = mark instanceof HTMLElement
        ? layoutTop(mark) + mark.offsetHeight * 0.42
        : footer
          ? docTop(footer) + 24
          : height - 48;
      const start = Math.max(8, end - pageMaxScroll());
      let d = buildPath(width, spans, start, end, obstacles, contactLeft);
      const contato = spans.find((span) => span.id === "contato");
      const beforeContact = contato ? obstacles.filter((box) => box.bottom < contato.top - 2) : obstacles;
      if (d && pathHits(d, beforeContact, 3)) {
        const straight = buildPath(width, spans, start, end, obstacles, contactLeft, false);
        if (straight && !pathHits(straight, beforeContact, 3)) d = straight;
      }
      if (!d) return;
      const view = window.innerHeight;
      try {
        sessionStorage.setItem("energon-guide-path", JSON.stringify({ d, width, height, view }));
      } catch {}
      setBox((current) => (
        current.width === width && current.height === height && current.view === view && current.d === d
          ? current
          : { width, height, view, d }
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

    layout();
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

  useLayoutEffect(() => {
    const path = drawnRef.current;
    const base = baseRef.current;
    const group = nodeGroupRef.current;
    if (!path || !base || !group || !box.d) return;

    const samples = samplePath(box.d);
    samplesRef.current = samples;
    path.setAttribute("d", box.d);
    const length = path.getTotalLength() || samples[samples.length - 1]?.len || 0;
    pathLenRef.current = length;
    base.style.strokeDasharray = "";
    path.style.transition = "none";
    path.style.strokeDasharray = "";
    path.style.strokeDashoffset = "";
    path.removeAttribute("stroke-dasharray");
    path.removeAttribute("stroke-dashoffset");

    const showFull = () => {
      path.setAttribute("d", box.d);
      path.style.strokeDasharray = "";
      if (tipRef.current) tipRef.current.style.opacity = "0";
    };

    const nodes: GuideNode[] = [];
    for (const id of SECTION_IDS) {
      const section = document.getElementById(id);
      if (!section) continue;
      const enterY = docTop(section);
      const point = sampleAtY(samples, enterY);
      nodes.push({ id, x: point.x, y: point.y, enterY });
    }
    nodesRef.current = nodes;
    group.replaceChildren();
    for (const node of nodes) {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("class", "guide-node");
      circle.dataset.node = node.id;
      circle.setAttribute("cx", node.x.toFixed(1));
      circle.setAttribute("cy", node.y.toFixed(1));
      circle.setAttribute("r", box.width < 1024 ? "3.4" : "4.4");
      group.appendChild(circle);
    }

    const paint = (scroll: number, max: number) => {
      let tipY = 0;
      try {
        const liveLength = pathLenRef.current || length;
        const liveSamples = samplesRef.current;
        if (!liveLength || liveSamples.length === 0) {
          showFull();
          return;
        }
        const startY = liveSamples[0].y;
        const endY = liveSamples[liveSamples.length - 1].y;
        const limit = Math.max(1, max);
        let targetY = scroll + startY;
        if (scroll <= 0.5) targetY = startY;
        else if (scroll >= limit - 0.5) targetY = endY;
        else targetY = Math.min(endY, Math.max(startY, targetY));
        const hit = sampleAtY(liveSamples, targetY);
        const point = reduce ? sampleAtY(liveSamples, endY) : hit;
        tipY = point.y;
        const scene = sceneRef.current;
        if (scene) scene.setAttribute("transform", `translate(0 ${-scroll})`);
        path.setAttribute("d", box.d);
        const drawn = reduce || scroll >= limit - 0.5 ? liveLength : lengthAtY(path, point.y, liveLength);
        path.style.strokeDasharray = `${drawn} ${liveLength}`;
        path.style.strokeDashoffset = "0";

        const tip = tipRef.current;
        if (tip) {
          tip.style.transition = "none";
          tip.setAttribute("transform", `translate(${point.x} ${point.y})`);
          tip.style.opacity = reduce ? "0" : "1";
        }
      } catch {
        showFull();
        return;
      }

      group.querySelectorAll<SVGCircleElement>(".guide-node").forEach((circle) => {
        const node = nodesRef.current.find((item) => item.id === circle.dataset.node);
        if (!node) return;
        const lit = reduce || tipY + 0.5 >= node.enterY;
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

    document.getElementById("energon-guide-boot")?.remove();
    const unsubscribe = subscribeScroll((frame) => {
      paint(frame.scroll, frame.max);
    });
    return unsubscribe;
  }, [box.d, box.width, reduce]);

  if (!box.d) return null;

  return (
    <svg
      ref={svgRef}
      data-guide=""
      className="pointer-events-none fixed left-0 top-0 z-[1] overflow-visible"
      width={box.width}
      height={box.view || box.height}
      viewBox={`0 0 ${box.width} ${box.view || box.height}`}
      aria-hidden
    >
      <g ref={sceneRef}>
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
          stroke="#d7e6f7"
          strokeWidth={box.width < 1024 ? 1.75 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.72}
        />
        <path
          ref={drawnRef}
          d={box.d}
          fill="none"
          stroke="url(#energon-guide)"
          strokeWidth={box.width < 1024 ? 1.5 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={nodeGroupRef} />
        <g ref={tipRef} style={{ opacity: 0 }}>
          <circle r={box.width < 1024 ? 5.5 : 7} fill="url(#energon-guide-glow)" />
          <circle r={box.width < 1024 ? 2.4 : 3.2} fill="#22D3EE" />
          <circle r={box.width < 1024 ? 1.1 : 1.5} fill="#ffffff" />
        </g>
      </g>
    </svg>
  );
}
