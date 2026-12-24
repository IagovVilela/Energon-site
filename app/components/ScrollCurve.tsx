"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { subscribeScroll } from "@/lib/scroll-clock";

const BUILD_BUDGET_MS = 50;
const CROSS_HANDLE = 0.46;

type Side = "left" | "right";

interface Stop {
  id: string;
  side: Side;
  top: number;
  bottom: number;
  contentTop: number;
  contentBottom: number;
  contentLeft: number;
  contentRight: number;
  rail: number;
}

interface GuideNode {
  id: string;
  x: number;
  y: number;
  enterY: number;
}

type PathPoint = { x: number; y: number };
type PathSample = { len: number; x: number; y: number };

const STOP_PLAN: Array<{ id: string; side: Side }> = [
  { id: "hero", side: "left" },
  { id: "destaques", side: "right" },
  { id: "produtos", side: "right" },
  { id: "ecossistema-servicos", side: "left" },
  { id: "sobre", side: "left" },
  { id: "porque", side: "right" },
  { id: "servicos", side: "right" },
  { id: "resultados", side: "left" },
  { id: "portfolio", side: "left" },
  { id: "ecossistema", side: "right" },
  { id: "processo", side: "left" },
  { id: "faq", side: "left" },
  { id: "fechamento", side: "right" },
  { id: "contato", side: "right" },
];

function docBox(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top + window.scrollY,
    bottom: rect.bottom + window.scrollY,
    left: rect.left,
    right: rect.right,
  };
}

function withUnstuckSticky<T>(read: () => T): T {
  const sticky = Array.from(document.querySelectorAll<HTMLElement>(".sticky"));
  if (sticky.length === 0) return read();
  const saved = sticky.map((node) => ({
    node,
    position: node.style.position,
    top: node.style.top,
    bottom: node.style.bottom,
  }));
  for (const node of sticky) {
    node.style.position = "relative";
    node.style.top = "auto";
    node.style.bottom = "auto";
  }
  try {
    return read();
  } finally {
    for (const entry of saved) {
      entry.node.style.position = entry.position;
      entry.node.style.top = entry.top;
      entry.node.style.bottom = entry.bottom;
    }
  }
}

function pageMaxScroll() {
  const height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  return Math.max(1, height - window.innerHeight);
}

function contentBottomAbove(root: HTMLElement, limit: number, width: number) {
  const nodes = root.querySelectorAll<HTMLElement>("h1, h2, h3, h4, p, a, button, img, form, input, textarea, article, li, label");
  let bottom = Number.NEGATIVE_INFINITY;
  for (const node of nodes) {
    if (node.closest("svg[data-guide], .contact-rail, .guide-fallback")) continue;
    const rect = node.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) continue;
    if (rect.right < 0 || rect.left > width) continue;
    const nodeBottom = rect.bottom + window.scrollY;
    if (nodeBottom <= limit) bottom = Math.max(bottom, nodeBottom);
  }
  return Number.isFinite(bottom) ? bottom : limit - 48;
}

function contentBounds(root: HTMLElement, width: number) {
  const nodes = root.querySelectorAll<HTMLElement>("h1, h2, h3, h4, p, a, button, img, form, input, textarea, article, li, label");
  let left = width;
  let right = 0;
  let top = Number.POSITIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  let count = 0;
  for (const node of nodes) {
    if (node.closest("svg[data-guide], .contact-rail, .guide-fallback")) continue;
    const rect = node.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) continue;
    if (rect.right < 0 || rect.left > width) continue;
    left = Math.min(left, Math.max(0, rect.left));
    right = Math.max(right, Math.min(width, rect.right));
    top = Math.min(top, rect.top + window.scrollY);
    bottom = Math.max(bottom, rect.bottom + window.scrollY);
    count += 1;
  }
  const box = docBox(root);
  if (count === 0) {
    return {
      contentTop: box.top + 24,
      contentBottom: box.bottom - 24,
      contentLeft: Math.min(24, width * 0.06),
      contentRight: width - Math.min(24, width * 0.06),
    };
  }
  return { contentTop: top, contentBottom: bottom, contentLeft: left, contentRight: right };
}

function stopElement(id: string) {
  if (id === "hero") return document.querySelector<HTMLElement>(".hero-sides");
  if (id === "porque") {
    const heading = Array.from(document.querySelectorAll<HTMLElement>("#sobre h2, #sobre h3")).find((node) =>
      /por que escolher|why choose/i.test(node.textContent || ""),
    );
    return heading ?? document.getElementById("sobre");
  }
  return document.getElementById(id);
}

function measureStops(width: number): Stop[] {
  const stops: Stop[] = [];
  for (const plan of STOP_PLAN) {
    const element = stopElement(plan.id);
    if (!element) continue;
    const box = docBox(element);
    const section = plan.id === "porque" ? document.getElementById("sobre") ?? element : element;
    const bounds = contentBounds(section, width);
    const why = plan.id === "sobre" || plan.id === "porque" ? stopElement("porque") : null;
    const whyTop = why ? docBox(why).top : null;
    const top = box.top;
    const bottom = plan.id === "porque"
      ? (document.getElementById("servicos") ? docBox(document.getElementById("servicos") as HTMLElement).top : box.bottom)
      : plan.id === "sobre" && whyTop
        ? whyTop
        : box.bottom;
    stops.push({
      id: plan.id,
      side: plan.side,
      top,
      bottom,
      contentTop: plan.id === "porque" ? box.top : bounds.contentTop,
      contentBottom: plan.id === "sobre" && whyTop
        ? contentBottomAbove(section, whyTop - 12, width)
        : plan.id === "porque"
          ? Math.min(bounds.contentBottom, bottom - 12)
          : bounds.contentBottom,
      contentLeft: bounds.contentLeft,
      contentRight: bounds.contentRight,
      rail: 0,
    });
  }
  return stops;
}

function railX(side: Side, width: number, stop: Pick<Stop, "contentLeft" | "contentRight">) {
  const mobile = width < 1024;
  const pad = mobile ? 8 : 10;
  const preferMin = mobile ? 8 : 24;
  const preferMax = mobile ? 16 : 56;
  if (side === "left") {
    const outside = stop.contentLeft - pad;
    let x = Math.min(preferMax, Math.max(preferMin, outside));
    if (x > outside) x = outside;
    return Math.max(4, x);
  }
  const outside = stop.contentRight + pad;
  let x = Math.max(width - preferMax, Math.min(width - preferMin, outside));
  if (x < outside) x = outside;
  return Math.min(width - 4, Math.max(4, x));
}

function cubic(x0: number, y0: number, x1: number, y1: number) {
  const rise = Math.max(1, y1 - y0);
  const pull = rise * CROSS_HANDLE;
  return ` C ${x0.toFixed(1)} ${(y0 + pull).toFixed(1)}, ${x1.toFixed(1)} ${(y1 - pull).toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
}

function buildAnchoredPath(
  width: number,
  stops: Stop[],
  start: number,
  end: number,
) {
  if (stops.length === 0) return "";
  let side: Side = stops[0].side;
  let x = railX(side, width, stops[0]);
  let y = start;
  let d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;

  const rideTo = (nextY: number) => {
    const target = Math.max(y + 1, nextY);
    if (target - y < 1.5) return;
    d += cubic(x, y, x, target);
    y = target;
  };

  const curveTo = (nextX: number, nextY: number) => {
    const targetY = Math.max(y + 1, nextY);
    if (Math.abs(nextX - x) < 0.6) {
      rideTo(targetY);
      return;
    }
    d += cubic(x, y, nextX, targetY);
    x = nextX;
    y = targetY;
  };

  for (let index = 0; index < stops.length; index += 1) {
    const stop = stops[index];
    const next = stops[index + 1];
    const rail = railX(stop.side, width, stop);
    stop.rail = rail;
    side = stop.side;

    if (Math.abs(rail - x) >= 0.6) curveTo(rail, Math.max(y + 12, Math.min(stop.contentTop - 8, y + 48)));
    else if (stop.contentTop - 8 > y + 4) rideTo(stop.contentTop - 8);
    rideTo(Math.max(y + 8, stop.contentBottom + 10));

    if (!next) break;

    const gapTop = stop.contentBottom + 20;
    const gapBottom = next.contentTop - 16;
    const nextRail = railX(next.side, width, next);
    rideTo(Math.max(y + 4, gapTop));
    curveTo(nextRail, Math.max(gapTop + 36, gapBottom));
  }

  rideTo(Math.max(y + 16, end));
  return d;
}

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
    if (command === "C") {
      const p1 = { x: Number(tokens[index]), y: Number(tokens[index + 1]) };
      const p2 = { x: Number(tokens[index + 2]), y: Number(tokens[index + 3]) };
      const p3 = { x: Number(tokens[index + 4]), y: Number(tokens[index + 5]) };
      index += 6;
      const p0 = cursor;
      let rough = 0;
      let previous = p0;
      for (let step = 1; step <= 16; step += 1) {
        const point = cubicPoint(p0, p1, p2, p3, step / 16);
        rough += Math.hypot(point.x - previous.x, point.y - previous.y);
        previous = point;
      }
      const steps = Math.max(8, Math.ceil(rough / 3));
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
  const step = Math.max(6, total / 900);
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

function geometryKey(width: number, height: number) {
  const tops = STOP_PLAN.map((plan) => {
    const element = stopElement(plan.id);
    if (!element) return "0";
    const box = docBox(element);
    return `${Math.round(box.top)}:${Math.round(box.bottom)}`;
  }).join(",");
  const footer = document.querySelector("footer");
  const footerTop = footer ? Math.round(docBox(footer).top) : 0;
  return `${width}x${Math.round(height)}:${tops}:${footerTop}`;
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
    let building = false;
    let published = "";
    let cacheKey = "";
    let settle = 0;
    const pendingImages: HTMLImageElement[] = [];

    const layout = () => {
      if (!alive || building) return;
      const width = document.documentElement.clientWidth;
      const pageH = document.documentElement.scrollHeight;

      building = true;
      const started = performance.now();
      try {
        const measured = withUnstuckSticky(() => {
          const stops = measureStops(width);
          const key = `${geometryKey(width, pageH)}:${stops.map((stop) => `${Math.round(stop.contentTop)}-${Math.round(stop.contentBottom)}`).join(",")}`;
          if (published && key === cacheKey) return { cached: true as const };
          if (stops.length === 0) return null;
          const footer = document.querySelector("footer");
          const end = footer ? docBox(footer).top - 18 : pageH - 48;
          const viewStart = Math.round(window.innerHeight * 0.46);
          const reachStart = end - pageMaxScroll();
          const start = Math.max(72, Math.min(window.innerHeight - 80, Math.max(viewStart, reachStart)));
          const d = buildAnchoredPath(width, stops, start, end);
          const height = footer
            ? docBox(footer).bottom
            : Math.max(pageH, window.innerHeight);
          return { d, height, stops, key };
        });
        const elapsed = performance.now() - started;
        if (!measured || "cached" in measured || !measured.d) return;
        if (elapsed > BUILD_BUDGET_MS && published) {
          console.warn(`energon-guide: geração ${elapsed.toFixed(1)}ms acima do orçamento; caminho anterior mantido`);
          return;
        }
        const view = window.innerHeight;
        try {
          sessionStorage.setItem("energon-guide-path", JSON.stringify({ d: measured.d, width, height: measured.height, view }));
          sessionStorage.removeItem("energon-guide-hits");
        } catch {}
        published = measured.d;
        cacheKey = measured.key;
        setBox((current) => (
          current.width === width && current.height === measured.height && current.view === view && current.d === measured.d
            ? current
            : { width, height: measured.height, view, d: measured.d }
        ));
      } finally {
        building = false;
      }
    };

    const schedule = () => {
      if (!alive) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    };

    const scheduleSoon = () => {
      if (!alive) return;
      window.clearTimeout(settle);
      settle = window.setTimeout(schedule, 160);
    };

    schedule();
    const late = window.setTimeout(schedule, 640);
    window.addEventListener("resize", scheduleSoon);
    window.visualViewport?.addEventListener("resize", scheduleSoon);
    window.addEventListener("load", scheduleSoon);
    document.fonts?.ready.then(scheduleSoon).catch(() => undefined);
    document.querySelectorAll("img").forEach((image) => {
      if (image.complete) return;
      pendingImages.push(image);
      image.addEventListener("load", scheduleSoon, { once: true });
    });
    const observer = new ResizeObserver(scheduleSoon);
    observer.observe(document.body);
    const onToggle = () => scheduleSoon();
    document.addEventListener("toggle", onToggle, true);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      window.clearTimeout(settle);
      window.removeEventListener("resize", scheduleSoon);
      window.visualViewport?.removeEventListener("resize", scheduleSoon);
      window.removeEventListener("load", scheduleSoon);
      document.removeEventListener("toggle", onToggle, true);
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
    for (const plan of STOP_PLAN) {
      const element = stopElement(plan.id);
      if (!element) continue;
      const enterY = docBox(element).top;
      const point = sampleAtY(samples, enterY);
      nodes.push({ id: plan.id, x: point.x, y: point.y, enterY });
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
        const sampleTotal = liveSamples[liveSamples.length - 1]?.len || liveLength;
        const drawn = reduce || scroll >= limit - 0.5
          ? liveLength
          : Math.max(0, Math.min(liveLength, (point.len / Math.max(sampleTotal, 0.001)) * liveLength));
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
          requestAnimationFrame(() => circle.classList.add("is-pulse"));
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
          strokeWidth={box.width < 1024 ? 1.05 : 1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.55}
        />
        <path
          ref={drawnRef}
          d={box.d}
          fill="none"
          stroke="url(#energon-guide)"
          strokeWidth={box.width < 1024 ? 1.05 : 1.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.78}
        />
        <g ref={nodeGroupRef} />
        <g ref={tipRef} style={{ opacity: 0 }}>
          <circle r={box.width < 1024 ? 3.4 : 5} fill="url(#energon-guide-glow)" />
          <circle r={box.width < 1024 ? 2 : 2.8} fill="#22D3EE" />
          <circle r={box.width < 1024 ? 0.9 : 1.3} fill="#ffffff" />
        </g>
      </g>
    </svg>
  );
}
