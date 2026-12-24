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

function visualBox(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return {
    left: rect.left,
    right: rect.right,
    top: rect.top + window.scrollY,
    bottom: rect.bottom + window.scrollY,
  };
}

function ancestorTransformed(element: HTMLElement) {
  let node: HTMLElement | null = element;
  while (node && node !== document.body) {
    if (getComputedStyle(node).transform !== "none") return true;
    node = node.parentElement;
  }
  return false;
}

function textInkBox(element: HTMLElement) {
  const base = ancestorTransformed(element) ? visualBox(element) : layoutBox(element);
  if (!element.matches("h1, h2, h3, p, li, label, blockquote, .editorial-label")) return base;
  const style = getComputedStyle(element);
  if (style.backgroundImage !== "none" || !transparentFill(style)) return base;
  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 1 && rect.height > 1);
  if (rects.length === 0) return base;
  const left = Math.max(base.left, Math.min(...rects.map((rect) => rect.left)));
  const right = Math.min(base.right, Math.max(...rects.map((rect) => rect.right)));
  const top = Math.max(base.top, Math.min(...rects.map((rect) => rect.top)) + window.scrollY - 2);
  const bottom = Math.min(base.bottom, Math.max(...rects.map((rect) => rect.bottom)) + window.scrollY + 2);
  if (right - left < 2 || bottom - top < 2) return base;
  return { left, right, top, bottom };
}

function textInkLines(element: HTMLElement) {
  const base = ancestorTransformed(element) ? visualBox(element) : layoutBox(element);
  if (!element.matches("h1, h2, h3, p, li, label, blockquote, .editorial-label")) return [];
  const style = getComputedStyle(element);
  if (style.backgroundImage !== "none" || !transparentFill(style)) return [];
  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 1 && rect.height > 1);
  const lines: Obstacle[] = [];
  for (const rect of rects) {
    const left = Math.max(base.left, rect.left);
    const right = Math.min(base.right, rect.right);
    const top = Math.max(base.top, rect.top + window.scrollY - 1);
    const bottom = Math.min(base.bottom, rect.bottom + window.scrollY + 1);
    if (right - left < 2 || bottom - top < 2) continue;
    lines.push({ left, right, top, bottom });
  }
  return lines;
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

function clipRect(element: Element, clipVertical = false) {
  const laid = element instanceof HTMLElement
    ? (ancestorTransformed(element) ? visualBox(element) : layoutBox(element))
    : null;
  const rect = laid
    ? { left: laid.left, right: laid.right, top: laid.top, bottom: laid.bottom }
    : (() => {
        const box = element.getBoundingClientRect();
        return {
          left: box.left,
          right: box.right,
          top: box.top + window.scrollY,
          bottom: box.bottom + window.scrollY,
        };
      })();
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
      const box = ancestorTransformed(parent) ? visualBox(parent) : layoutBox(parent);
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
  return { left, right, top, bottom };
}

function inSiteChrome(node: Element) {
  if (node.closest("header nav")) return true;
  const header = node.closest("header");
  if (header && !header.closest("section")) return true;
  let current: Element | null = node;
  while (current) {
    if (getComputedStyle(current).position === "fixed") return true;
    current = current.parentElement;
  }
  return false;
}

function transparentFill(style: CSSStyleDeclaration) {
  const color = style.backgroundColor;
  return color === "transparent" || color === "rgba(0, 0, 0, 0)";
}

function obstacleBox(element: HTMLElement) {
  const clipped = clipRect(element, false);
  if (!clipped) return null;
  if (!element.matches("h1, h2, h3, p, li, label, blockquote, .editorial-label")) return clipped;
  const ink = textInkBox(element);
  return {
    left: Math.max(clipped.left, ink.left),
    right: Math.min(clipped.right, ink.right),
    top: Math.max(clipped.top, ink.top),
    bottom: Math.min(clipped.bottom, ink.bottom),
  };
}

function wrapperOnly(node: Element, style: CSSStyleDeclaration) {
  if (!node.matches("section header, section article, section form, .rise")) return false;
  return style.backgroundImage === "none" && transparentFill(style);
}

function collectObstacles() {
  const boxes: Obstacle[] = [];
  const seen = new Set<Element>();
  document
    .querySelectorAll("section header, section article, section form, section .sticky, h1, h2, h3, p, li, img, button, a, figure, blockquote, input, textarea, label, .editorial-label, .rise")
    .forEach((node) => {
      if (inSiteChrome(node)) return;
      const target = node;
      if (seen.has(target)) return;
      const style = getComputedStyle(target);
      if (style.visibility === "hidden" || style.display === "none") return;
      const portfolioCard = target instanceof HTMLElement && Boolean(target.closest(".portfolio-card"));
      if (target.getAttribute("aria-hidden") === "true" && !portfolioCard) return;
      if (target.matches(".cluster-stage, .orbit-stage")) return;
      if (target.closest(".cluster-node, .orbit-chip")) return;
      if (portfolioCard && target instanceof HTMLElement) {
        const visual = visualBox(target.closest(".portfolio-card") as HTMLElement);
        const viewWidth = document.documentElement.clientWidth;
        if (visual.right < -560 || visual.left > viewWidth + 560) return;
      }
      if (wrapperOnly(target, style)) return;
      if (portfolioCard && target instanceof HTMLElement) {
        const card = target.closest(".portfolio-card");
        if (!(card instanceof HTMLElement) || target !== card) return;
        seen.add(card);
        const visual = visualBox(card);
        boxes.push(visual);
        return;
      }
      const text = target.textContent?.trim() ?? "";
      const media = target.matches("img, svg, video, canvas, input, textarea, picture")
        || Boolean(target.querySelector("img, svg, video, canvas, input, textarea, picture"));
      if (!text && !media && style.backgroundImage === "none") return;
      seen.add(target);
      const solid = target.matches("img, button, a, figure, article, picture, video, canvas, input, textarea");
      if (!solid && target instanceof HTMLElement) {
        const lines = textInkLines(target);
        if (lines.length > 0) {
          const viewport = document.documentElement.clientWidth;
          const stickyShell = node.classList.contains("sticky") || target.classList.contains("sticky");
          for (const line of lines) {
            if (stickyShell && line.right - line.left >= viewport - 2) continue;
            boxes.push(line);
          }
          return;
        }
      }
      const box = target instanceof HTMLElement
        ? (solid ? visualBox(target) : obstacleBox(target))
        : clipRect(target, false);
      if (!box || box.right - box.left < 2 || box.bottom - box.top < 2) return;
      const viewport = document.documentElement.clientWidth;
      const stickyShell = node.classList.contains("sticky") || target.classList.contains("sticky");
      if (stickyShell && box.right - box.left >= viewport - 2) return;
      boxes.push(box);
    });
  document.querySelectorAll<HTMLElement>("#portfolio header div").forEach((node) => {
    const text = node.textContent?.trim() ?? "";
    if (!text || node.querySelector("h1, h2, h3")) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 1 && rect.height > 1);
    if (rects.length === 0) return;
    boxes.push({
      left: Math.min(...rects.map((rect) => rect.left)),
      right: Math.max(...rects.map((rect) => rect.right)),
      top: Math.min(...rects.map((rect) => rect.top)) + window.scrollY,
      bottom: Math.max(...rects.map((rect) => rect.bottom)) + window.scrollY,
    });
  });
  document.querySelectorAll<HTMLElement>(".portfolio-card").forEach((card) => {
    if (seen.has(card)) return;
    const visual = visualBox(card);
    const viewWidth = document.documentElement.clientWidth;
    if (visual.right < -560 || visual.left > viewWidth + 560) return;
    if (visual.right - visual.left < 2 || visual.bottom - visual.top < 2) return;
    seen.add(card);
    boxes.push(visual);
  });
  document.querySelectorAll<HTMLElement>(".sticky").forEach((node) => {
    const box = layoutBox(node);
    const parent = node.parentElement;
    const parentBottom = parent ? layoutBox(parent).bottom : box.bottom;
    boxes.push({
      left: box.left,
      right: box.right,
      top: box.top,
      bottom: Math.max(box.bottom, parentBottom),
    });
  });
  document.querySelectorAll<HTMLElement>(".cluster-node, .orbit-chip").forEach((node) => {
    const visual = visualBox(node);
    if (visual.right - visual.left < 8 || visual.bottom - visual.top < 8) return;
    if (visual.right < -40 || visual.left > document.documentElement.clientWidth + 40) return;
    boxes.push({
      left: visual.left - 8,
      right: visual.right + 8,
      top: visual.top - 8,
      bottom: visual.bottom + 8,
    });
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
  const width = document.documentElement.clientWidth;
  return box.left <= 2 && box.right >= width - 2;
}

interface HitIndex {
  cell: number;
  buckets: Map<number, Obstacle[]>;
}

function buildHitIndex(obstacles: Obstacle[], pad: number): HitIndex {
  const cell = 56;
  const buckets = new Map<number, Obstacle[]>();
  for (const box of obstacles) {
    if (bleedBand(box)) continue;
    const top = Math.floor((box.top - pad) / cell);
    const bottom = Math.floor((box.bottom + pad) / cell);
    for (let row = top; row <= bottom; row += 1) {
      const list = buckets.get(row);
      if (list) list.push(box);
      else buckets.set(row, [box]);
    }
  }
  return { cell, buckets };
}

function hitsIndexed(x: number, y: number, index: HitIndex, pad: number) {
  const list = index.buckets.get(Math.floor(y / index.cell));
  if (!list) return false;
  return list.some(
    (box) => x >= box.left - pad && x <= box.right + pad && y >= box.top - pad && y <= box.bottom + pad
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
  return width < 1024 ? 4 : 4;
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

let lastCardGap: number | null = null;

const CROSS_HANDLE = 0.42;
const MAX_LATERAL_SLOPE = 1.45;
const DODGE_HANDLES = [0.42, 0.34, 0.28, 0.22, 0.18, 0.16];
const DODGE_SLOPE = 1.5;

type PathPoint = { x: number; y: number };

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

function heightForHandle(dx: number, handle: number, limit: number) {
  const span = Math.abs(dx);
  let height = Math.max(64, span / limit);
  for (let step = 0; step < 32; step += 1) {
    if (peakSlope(0, 0, span, height, handle) <= limit) return Math.ceil(height);
    height += Math.max(8, span * 0.03);
  }
  return Math.ceil(height);
}

function curveHits(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  index: HitIndex,
  pad: number,
  handle = CROSS_HANDLE
) {
  let hits = 0;
  const steps = Math.max(48, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6));
  for (let step = 0; step <= steps; step += 1) {
    const point = cubicAt(x0, y0, x1, y1, handle, step / steps);
    if (hitsIndexed(point.x, point.y, index, pad)) {
      hits += 1;
      return hits;
    }
  }
  return hits;
}

function railHits(x: number, y0: number, y1: number, index: HitIndex, pad: number) {
  if (y1 <= y0) return 0;
  let hits = 0;
  for (let y = y0; y <= y1; y += 10) {
    if (hitsIndexed(x, y, index, pad)) hits += 1;
  }
  return hits;
}

function railFor(
  side: "left" | "right",
  span: Span | undefined,
  width: number,
  contactLeft: number,
  obstacles: Obstacle[]
) {
  const fitted = railX(span, side, width, contactLeft, obstacles);
  if (fitted != null) return fitted;
  const gutter = gutterX(side, width, contactLeft);
  if (width < 1024) return gutter;
  const pad = railPadFor(width);
  const direction = side === "left" ? 1 : -1;
  for (let step = 1; step <= 18; step += 1) {
    const candidate = gutter + direction * step * 4;
    if (candidate < 4 || candidate > width - 4) break;
    if (span && railFits(candidate, span, obstacles, pad)) return candidate;
  }
  return gutter;
}

function corridorOpen(
  x: number,
  y: number,
  y1: number,
  index: HitIndex,
  pad: number,
  width: number
) {
  for (let ahead = 24; ahead <= 180; ahead += 24) {
    const aheadY = y + ahead;
    if (aheadY > y1) break;
    if (!hitsIndexed(x, aheadY, index, pad)) continue;
    const maxShift = MAX_LATERAL_SLOPE * ahead;
    let escaped = false;
    for (let delta = 4; delta <= maxShift; delta += 4) {
      if (x - delta >= 4 && !hitsIndexed(x - delta, aheadY, index, pad)) {
        escaped = true;
        break;
      }
      if (x + delta <= width - 4 && !hitsIndexed(x + delta, aheadY, index, pad)) {
        escaped = true;
        break;
      }
    }
    if (!escaped) return false;
  }
  return true;
}

type Interval = { left: number; right: number };

function freeIntervals(y: number, index: HitIndex, pad: number, width: number): Interval[] {
  const blocked: Interval[] = [];
  const row = Math.floor(y / index.cell);
  const seen = new Set<Obstacle>();
  for (let band = row - 1; band <= row + 1; band += 1) {
    const list = index.buckets.get(band);
    if (!list) continue;
    for (const box of list) {
      if (seen.has(box)) continue;
      seen.add(box);
      if (y < box.top - pad || y > box.bottom + pad) continue;
      blocked.push({
        left: Math.max(4, box.left - pad),
        right: Math.min(width - 4, box.right + pad),
      });
    }
  }
  blocked.sort((a, b) => a.left - b.left);
  const merged: Interval[] = [];
  for (const box of blocked) {
    const last = merged[merged.length - 1];
    if (!last || box.left > last.right + 0.5) merged.push({ ...box });
    else last.right = Math.max(last.right, box.right);
  }
  const free: Interval[] = [];
  let cursor = 4;
  for (const box of merged) {
    if (box.left - cursor >= 2) free.push({ left: cursor, right: box.left });
    cursor = Math.max(cursor, box.right);
  }
  if (width - 4 - cursor >= 2) free.push({ left: cursor, right: width - 4 });
  return free
    .map((span) => ({ left: span.left + 1.25, right: span.right - 1.25 }))
    .filter((span) => span.right - span.left >= 1.5);
}

function clipIntervals(source: Interval[], mask: Interval[]) {
  const clipped: Interval[] = [];
  for (const span of source) {
    for (const gate of mask) {
      const left = Math.max(span.left, gate.left);
      const right = Math.min(span.right, gate.right);
      const point = span.right - span.left < 0.6 || gate.right - gate.left < 0.6;
      if (right - left >= 1.5 || (point && right >= left - 0.01)) clipped.push({ left, right: Math.max(left, right) });
    }
  }
  return clipped;
}

function expandIntervals(source: Interval[], pad: number, width: number) {
  return source.map((span) => ({
    left: Math.max(4, span.left - pad),
    right: Math.min(width - 4, span.right + pad),
  }));
}

function mergeIntervals(spans: Interval[]) {
  if (spans.length < 2) return spans;
  const sorted = [...spans].sort((a, b) => a.left - b.left);
  const merged: Interval[] = [{ ...sorted[0] }];
  for (let index = 1; index < sorted.length; index += 1) {
    const last = merged[merged.length - 1];
    const span = sorted[index];
    if (span.left > last.right + 0.5) merged.push({ ...span });
    else last.right = Math.max(last.right, span.right);
  }
  return merged;
}

function containsX(spans: Interval[], x: number) {
  return spans.some((span) => x >= span.left - 0.4 && x <= span.right + 0.4);
}

function nearestIn(spans: Interval[], preferred: number, lo: number, hi: number) {
  let best: number | null = null;
  let bestDist = Infinity;
  for (const span of spans) {
    const left = Math.max(span.left, lo);
    const right = Math.min(span.right, hi);
    if (right < left) continue;
    const candidate = Math.min(right, Math.max(left, preferred));
    const dist = Math.abs(candidate - preferred);
    if (dist < bestDist) {
      best = candidate;
      bestDist = dist;
    }
  }
  return best;
}

function routeCorridor(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  index: HitIndex,
  pad: number,
  width: number,
  freeAt: (y: number) => Interval[] = (y) => freeIntervals(y, index, pad, width)
) {
  const fail = (reason: string, extra: Record<string, unknown> = {}) => {
    try {
      sessionStorage.setItem("energon-guide-route", JSON.stringify({ reason, x0, x1, y0, y1, ...extra }));
      if (Math.abs(x1 - x0) > 800) {
        const prev = JSON.parse(sessionStorage.getItem("energon-guide-route-cross") || "[]");
        prev.push({ reason, y0, y1, x: extra.x, y: extra.y, step: extra.step });
        sessionStorage.setItem("energon-guide-route-cross", JSON.stringify(prev.slice(-8)));
      }
    } catch {}
    return null;
  };
  const rise = y1 - y0;
  if (rise < 80) return fail("short");
  if (hitsIndexed(x0, y0, index, pad) || hitsIndexed(x1, y1, index, pad)) {
    return fail("endpoint-hit", {
      startHit: hitsIndexed(x0, y0, index, pad),
      endHit: hitsIndexed(x1, y1, index, pad),
    });
  }
  const steps = Math.max(24, Math.ceil(rise / 6));
  const ys = Array.from({ length: steps + 1 }, (_, step) => y0 + (rise * step) / steps);
  const free = ys.map((y) => {
    const now = freeAt(y);
    const later = freeAt(Math.min(y1, y + 36));
    const surviving = clipIntervals(now, later);
    return surviving.length > 0 ? surviving : now;
  });
  if (!containsX(free[0], x0) || !containsX(free[steps], x1)) {
    return fail("endpoint-free", {
      startFree: free[0],
      endFree: free[steps],
      startContains: containsX(free[0], x0),
      endContains: containsX(free[steps], x1),
    });
  }

  const forward: Interval[][] = [[{ left: x0, right: x0 }]];
  for (let step = 1; step <= steps; step += 1) {
    const reach = MAX_LATERAL_SLOPE * (ys[step] - ys[step - 1]);
    const next = mergeIntervals(clipIntervals(free[step], expandIntervals(forward[step - 1], reach, width)));
    if (next.length === 0) {
      return fail("forward", { step, y: ys[step], free: free[step], prev: forward[step - 1] });
    }
    forward.push(next);
  }
  if (!containsX(forward[steps], x1)) {
    return fail("forward-end", { endReach: forward[steps] });
  }

  const backward: Interval[][] = Array.from({ length: steps + 1 }, () => []);
  backward[steps] = [{ left: x1, right: x1 }];
  for (let step = steps - 1; step >= 0; step -= 1) {
    const reach = MAX_LATERAL_SLOPE * (ys[step + 1] - ys[step]);
    const prev = mergeIntervals(clipIntervals(forward[step], expandIntervals(backward[step + 1], reach, width)));
    if (prev.length === 0) {
      return fail("backward", { step, y: ys[step], forward: forward[step], back: backward[step + 1] });
    }
    backward[step] = prev;
  }

  const points: PathPoint[] = [{ x: x0, y: y0 }];
  let x = x0;
  for (let step = 1; step <= steps; step += 1) {
    const dy = ys[step] - ys[step - 1];
    const maxDx = MAX_LATERAL_SLOPE * dy;
    const t = step / steps;
    const eased = t * t * (3 - 2 * t);
    const ideal = x0 + (x1 - x0) * eased;
    const remain = y1 - ys[step];
    const holdBudget = Math.abs(x1 - x) / MAX_LATERAL_SLOPE * 1.45;
    const raw = containsX(backward[step], x) && remain > holdBudget && !hitsIndexed(x, ys[step], index, pad)
      ? x
      : nearestIn(backward[step], ideal, x - maxDx, x + maxDx);
    const inset = raw == null ? null : nearestIn(
      backward[step].map((span) => ({
        left: span.right - span.left > 16 ? span.left + 8 : span.left,
        right: span.right - span.left > 16 ? span.right - 8 : span.right,
      })),
      raw,
      x - maxDx,
      x + maxDx
    );
    const chosen = inset ?? raw;
    if (chosen == null) {
      return fail("nearest", { step, y: ys[step], x, ideal, back: backward[step] });
    }
    x = chosen;
    points.push({ x, y: ys[step] });
  }
  points[points.length - 1] = { x: x1, y: y1 };
  for (let pointIndex = 1; pointIndex < points.length; pointIndex += 1) {
    const a = points[pointIndex - 1];
    const b = points[pointIndex];
    for (let sample = 1; sample <= 3; sample += 1) {
      const t = sample / 4;
      const sx = a.x + (b.x - a.x) * t;
      const sy = a.y + (b.y - a.y) * t;
      if (hitsIndexed(sx, sy, index, pad)) return fail("segment", { x: sx, y: sy });
    }
  }
  try {
    sessionStorage.setItem("energon-guide-route-pts", JSON.stringify(
      points.filter((point) => point.y >= 1860 && point.y <= 2040).map((point) => [Math.round(point.y), Math.round(point.x)])
    ));
  } catch {}
  return points;
}

function tangentAt(points: PathPoint[], index: number) {
  if (index <= 0 || index >= points.length - 1) return { x: 0, y: 1 };
  const dx = points[index + 1].x - points[index - 1].x;
  const dy = Math.max(0.001, points[index + 1].y - points[index - 1].y);
  let tx = dx / dy;
  if (Math.abs(tx) > MAX_LATERAL_SLOPE) tx = Math.sign(tx) * MAX_LATERAL_SLOPE;
  const length = Math.hypot(tx, 1);
  return { x: tx / length, y: 1 / length };
}

function splineCommands(points: PathPoint[], handleRatio = 0.42) {
  if (points.length < 2) return "";
  const knots: PathPoint[] = [points[0]];
  for (let index = 1; index < points.length - 1; index += 1) {
    const prev = knots[knots.length - 1];
    const point = points[index];
    if (point.y - prev.y >= 18 || Math.abs(point.x - prev.x) >= 8) knots.push(point);
  }
  knots.push(points[points.length - 1]);
  let d = "";
  for (let index = 0; index < knots.length - 1; index += 1) {
    const p0 = knots[index];
    const p3 = knots[index + 1];
    const rise = Math.max(0.001, p3.y - p0.y);
    const t0 = tangentAt(knots, index);
    const t1 = tangentAt(knots, index + 1);
    const handle = Math.min(rise * 0.46, Math.max(4, rise * handleRatio));
    d += ` C ${(p0.x + t0.x * handle).toFixed(1)} ${(p0.y + t0.y * handle).toFixed(1)}, ${(p3.x - t1.x * handle).toFixed(1)} ${(p3.y - t1.y * handle).toFixed(1)}, ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
  }
  return d;
}

function clearSpline(points: PathPoint[], index: HitIndex, pad: number) {
  for (const ratio of [0.42, 0.28, 0.16, 0.08]) {
    const commands = splineCommands(points, ratio);
    if (!splineHitsCommands(points[0], commands, index, pad)) return commands;
  }
  return null;
}

function splineHits(points: PathPoint[], index: HitIndex, pad: number) {
  if (points.length < 2) return true;
  return splineHitsCommands(points[0], splineCommands(points), index, pad);
}

function splineHitsCommands(start: PathPoint, commands: string, index: HitIndex, pad: number) {
  const tokens = commands.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
  let cursor = start;
  for (let indexToken = 0; indexToken + 5 < tokens.length; indexToken += 6) {
    const p1 = { x: tokens[indexToken], y: tokens[indexToken + 1] };
    const p2 = { x: tokens[indexToken + 2], y: tokens[indexToken + 3] };
    const p3 = { x: tokens[indexToken + 4], y: tokens[indexToken + 5] };
    const steps = Math.max(8, Math.ceil(Math.hypot(p3.x - cursor.x, p3.y - cursor.y) / 8));
    for (let step = 0; step <= steps; step += 1) {
      const point = cubicPoint(cursor, p1, p2, p3, step / steps);
      if (hitsIndexed(point.x, point.y, index, pad)) {
        try {
          sessionStorage.setItem("energon-guide-spline", JSON.stringify({
            x: point.x, y: point.y, t: step / steps,
          }));
        } catch {}
        return true;
      }
    }
    cursor = p3;
  }
  return false;
}

function firstRailHit(x: number, y0: number, y1: number, index: HitIndex, pad: number) {
  if (y1 <= y0) return null;
  for (let y = y0; y <= y1; y += 10) {
    if (hitsIndexed(x, y, index, pad)) return y;
  }
  return hitsIndexed(x, y1, index, pad) ? y1 : null;
}

function clearXAt(preferred: number, y: number, index: HitIndex, pad: number, width: number) {
  if (!hitsIndexed(preferred, y, index, pad)) return preferred;
  for (let delta = 2; delta <= width; delta += 2) {
    const left = preferred - delta;
    const right = preferred + delta;
    if (left >= 4 && !hitsIndexed(left, y, index, pad)) return left;
    if (right <= width - 4 && !hitsIndexed(right, y, index, pad)) return right;
  }
  return null;
}

function findCorridorCrossing(
  x0: number,
  x1: number,
  yMin: number,
  yMax: number,
  index: HitIndex,
  pad: number,
  width: number,
  freeAt: (y: number) => Interval[]
) {
  const minHeight = heightForSlope(x1 - x0);
  if (yMax - yMin < minHeight) return null;
  const generous = Math.max(minHeight, width < 1024 ? 920 : 1680);
  let reach: Interval[] = [{ left: x0, right: x0 }];
  let lastTry = yMin;
  let tries = 0;
  let maxRight = x0;
  let maxRightY = yMin;
  const attempts: unknown[] = [];
  for (let y = yMin + 8; y <= yMax; y += 8) {
    const free = freeAt(y);
    const next: Interval[] = [];
    for (const span of free) {
      for (const prev of reach) {
        const left = Math.max(span.left, prev.left - MAX_LATERAL_SLOPE * 8);
        const right = Math.min(span.right, prev.right + MAX_LATERAL_SLOPE * 8);
        if (right - left >= 1.5) next.push({ left, right });
      }
    }
    if (next.length === 0) break;
    reach = mergeIntervals(next);
    const edge = x1 >= x0 ? (reach[reach.length - 1]?.right ?? x0) : (reach[0]?.left ?? x0);
    if ((x1 >= x0 && edge > maxRight) || (x1 < x0 && edge < maxRight)) {
      maxRight = edge;
      maxRightY = y;
    }
    if (!containsX(reach, x1) || y - yMin < generous || y - lastTry < 160 || tries >= 4) continue;
    lastTry = y;
    tries += 1;
    const starts = [Math.max(yMin, y - generous), Math.max(yMin, y - Math.ceil(generous * 1.2)), yMin];
    for (const y0 of starts) {
      if (y - y0 < minHeight || y - y0 > 3200) continue;
      if (railHits(x0, yMin, y0, index, pad) > 0) continue;
      if (curveHits(x0, y0, x1, y, index, pad) === 0
        && peakSlope(x0, y0, x1, y, CROSS_HANDLE) <= MAX_LATERAL_SLOPE) {
        return { y0, y1: y, points: null as PathPoint[] | null, cubic: true };
      }
      const points = routeCorridor(x0, x1, y0, y, index, pad, width, freeAt);
      const fitted = points ? clearSpline(points, index, pad) : null;
      if (attempts.length < 8) attempts.push({ y0, y1: y, routed: Boolean(points), fitted: Boolean(fitted) });
      if (!points || !fitted) continue;
      return { y0, y1: y, points, cubic: false, commands: fitted };
    }
  }
  try {
    sessionStorage.setItem("energon-guide-cross", JSON.stringify({
      x0, x1, yMin, arrived: null, maxRight, maxRightY, tries, attempts,
    }));
  } catch {}
  return null;
}

function cubicClear(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  index: HitIndex,
  pad: number,
  handle = CROSS_HANDLE
) {
  if (y1 - y0 < 64) return false;
  if (peakSlope(x0, y0, x1, y1, handle) > MAX_LATERAL_SLOPE) return false;
  return curveHits(x0, y0, x1, y1, index, pad, handle) === 0;
}

function findReturn(
  x: number,
  y: number,
  rail: number,
  end: number,
  index: HitIndex,
  pad: number,
  width: number
) {
  const minHeight = heightForHandle(rail - x, CROSS_HANDLE, MAX_LATERAL_SLOPE);
  const step = width < 1024 ? 8 : 16;
  const handles = width < 1024 ? DODGE_HANDLES : [CROSS_HANDLE];
  let laneHit: number | null = null;
  let railBlock = 0;
  let curveBlock = 0;
  const horizon = width < 1024 ? 220 : 360;
  for (let backStart = y + 8; backStart + minHeight < end - 8 && backStart < y + 1100; backStart += step) {
    if (railHits(x, y, backStart, index, pad) > 0) {
      laneHit = backStart;
      break;
    }
    for (const handle of handles) {
      const height = heightForHandle(rail - x, handle, MAX_LATERAL_SLOPE);
      const extra = width < 1024 ? 96 : 0;
      for (let rise = height; rise <= height + extra; rise += 8) {
        const backEnd = backStart + rise;
        if (backEnd >= end - 8) break;
        if (peakSlope(x, backStart, rail, backEnd, handle) > MAX_LATERAL_SLOPE) continue;
        if (railHits(rail, backEnd, Math.min(end - 8, backEnd + horizon), index, pad) > 0) {
          railBlock += 1;
          continue;
        }
        if (!cubicClear(x, backStart, rail, backEnd, index, pad, handle)) {
          curveBlock += 1;
          continue;
        }
        return { backStart, backEnd, handle, laneHit, railBlock, curveBlock };
      }
    }
  }
  return { backStart: null, backEnd: null, handle: CROSS_HANDLE, laneHit, railBlock, curveBlock };
}

function clearHorizon(x: number, y: number, limit: number, index: HitIndex, pad: number) {
  let clear = 0;
  for (let yy = y; yy <= limit; yy += 8) {
    if (hitsIndexed(x, yy, index, pad)) break;
    clear = yy - y;
  }
  return clear;
}

function laneClearance(x: number, y0: number, y1: number, index: HitIndex, pad: number) {
  let clearance = 18;
  for (let y = y0; y <= y1; y += 10) {
    for (let delta = 2; delta <= clearance; delta += 2) {
      if (hitsIndexed(x - delta, y, index, pad) || hitsIndexed(x + delta, y, index, pad)) {
        clearance = delta - 2;
        break;
      }
    }
    if (clearance <= 0) return 0;
  }
  return clearance;
}

function findSmoothCrossing(
  x0: number,
  x1: number,
  yMin: number,
  yMax: number,
  index: HitIndex,
  pad: number,
  width: number,
  freeAt: (y: number) => Interval[]
) {
  const span = Math.abs(x1 - x0);
  const generous = Math.max(heightForSlope(span), width < 1024 ? 0 : 1480);
  for (let y0 = yMin; y0 + generous <= yMax; y0 += 28) {
    if (railHits(x0, yMin, y0, index, pad) > 0) break;
    if (cubicClear(x0, y0, x1, y0 + generous, index, pad) && firstRailHit(x1, y0 + generous + 4, y0 + generous + 320, index, pad) == null) {
      return { y0, y1: y0 + generous, lane: null as number | null, mid0: 0, mid1: 0 };
    }
  }

  const lanes = new Set<number>();
  for (let y = yMin; y <= Math.min(yMax, yMin + 3600); y += 70) {
    for (const gap of freeAt(y)) {
      if (gap.right - gap.left < 18) continue;
      const mid = (gap.left + gap.right) / 2;
      if (Math.abs(mid - x0) > 36 && Math.abs(mid - x1) > 36) lanes.add(Math.round(mid));
    }
  }
  const notes: unknown[] = [];
  const ordered = [...lanes]
    .filter((lane) => {
      let clear = 0;
      for (let y = yMin; y <= Math.min(yMax, yMin + 3600); y += 40) {
        if (!hitsIndexed(lane, y, index, pad)) clear += 40;
      }
      return clear >= 480;
    })
    .sort((a, b) => {
      const clearA = (() => {
        let clear = 0;
        for (let y = yMin; y <= Math.min(yMax, yMin + 3600); y += 40) {
          if (!hitsIndexed(a, y, index, pad)) clear += 40;
        }
        return clear;
      })();
      const clearB = (() => {
        let clear = 0;
        for (let y = yMin; y <= Math.min(yMax, yMin + 3600); y += 40) {
          if (!hitsIndexed(b, y, index, pad)) clear += 40;
        }
        return clear;
      })();
      return clearB - clearA || Math.abs(a - x0) - Math.abs(b - x0);
    })
    .slice(0, 18);
  for (const lane of ordered) {
    const first = Math.max(heightForSlope(lane - x0), width < 1024 ? 420 : 760);
    const second = Math.max(heightForSlope(x1 - lane), width < 1024 ? 420 : 760);
    const hold = width < 1024 ? 160 : 280;
    let reason = "no-window";
    const firstSpans = [first, first + 180, first + 360, first + 540];
    const secondSpans = [second, second + 180, second + 360];
    for (const firstSpan of firstSpans) {
    for (let y0 = yMin; y0 + firstSpan + hold + second <= yMax; y0 += 36) {
      if (railHits(x0, yMin, y0, index, pad) > 0) {
        if (reason === "no-window") reason = "rail";
        break;
      }
      const yA = y0 + firstSpan;
      if (!cubicClear(x0, y0, lane, yA, index, pad)) {
        if (reason === "no-window" || reason === "rail") reason = "first";
        continue;
      }
      for (const secondSpan of secondSpans) {
      const yBMax = Math.min(yMax - secondSpan, yA + 2800);
      let held = false;
      for (let yB = yA + hold; yB <= yBMax; yB += 36) {
        if (railHits(lane, yA, yB, index, pad) > 0) {
          reason = "lane";
          break;
        }
        held = true;
        const yC = yB + secondSpan;
        if (!cubicClear(lane, yB, x1, yC, index, pad)) {
          reason = "second";
          continue;
        }
        if (firstRailHit(x1, yC + 4, yC + 320, index, pad) != null) {
          reason = "second";
          continue;
        }
        return { y0, y1: yC, lane, mid0: yA, mid1: yB };
      }
      if (!held && reason !== "second" && reason !== "lane") reason = "hold";
      }
    }
    }
    if (notes.length < 18) notes.push({ lane, first, second, reason });
  }
  try {
    sessionStorage.setItem("energon-guide-smooth", JSON.stringify({ x0, x1, lanes: ordered, notes }));
  } catch {}
  return null;
}

function findCrossing(
  x0: number,
  x1: number,
  yMin: number,
  yMax: number,
  index: HitIndex,
  pad: number,
  width: number
) {
  const height = Math.max(heightForSlope(x1 - x0), width < 1024 ? 0 : 1680);
  if (yMax - yMin < height) return null;
  if (peakSlope(x0, yMin, x1, yMin + height, CROSS_HANDLE) > MAX_LATERAL_SLOPE) return null;
  let railLead = railHits(x0, yMin, yMin, index, pad);
  let leadY = yMin;
  let best: { y0: number; hits: number; x: number; y: number } | null = null;
  for (let y0 = yMin; y0 + height <= yMax; y0 += 18) {
    if (y0 > leadY) {
      railLead += railHits(x0, leadY, y0, index, pad);
      leadY = y0;
    }
    if (railLead > 0) continue;
    const hits = curveHits(x0, y0, x1, y0 + height, index, pad);
    if (hits === 0 && firstRailHit(x1, y0 + height + 4, y0 + height + 320, index, pad) == null) {
      return { y0, y1: y0 + height, hits: 0 };
    }
    if (!best || hits < best.hits) {
      let hx = x0;
      let hy = y0;
      const steps = Math.max(36, Math.ceil(Math.hypot(x1 - x0, height) / 10));
      for (let step = 0; step <= steps; step += 1) {
        const point = cubicAt(x0, y0, x1, y0 + height, CROSS_HANDLE, step / steps);
        if (hitsIndexed(point.x, point.y, index, pad)) {
          hx = point.x;
          hy = point.y;
          break;
        }
      }
      best = { y0, hits, x: hx, y: hy };
    }
  }
  try {
    sessionStorage.setItem("energon-guide-cubic", JSON.stringify({ x0, x1, yMin, yMax, height, best, railLead }));
  } catch {}
  return null;
}

function buildPath(width: number, spans: Span[], start: number, end: number, obstacles: Obstacle[], contactLeft: number, allowTurns = true) {
  if (spans.length === 0) return "";
  const curvePad = curvePadFor(width);
  const index = buildHitIndex(obstacles, Math.max(curvePad, railPadFor(width), 6));
  const freeCache = new Map<number, Interval[]>();
  const freeAt = (y: number) => {
    const key = Math.round(y);
    const cached = freeCache.get(key);
    if (cached) return cached;
    const spans = freeIntervals(y, index, curvePad, width);
    freeCache.set(key, spans);
    return spans;
  };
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

  const onGutter = () =>
    Math.abs(x - gutterX("left", width, contactLeft)) < 8
    || Math.abs(x - gutterX("right", width, contactLeft)) < 8;

  const resumeGutter = () => {
    if (onGutter()) {
      side = x < width / 2 ? "left" : "right";
      return true;
    }
    const rails = [gutterX(x < width / 2 ? "left" : "right", width, contactLeft), gutterX(x < width / 2 ? "right" : "left", width, contactLeft)];
    const notes: unknown[] = [];
    for (const rail of rails) {
      const backHeight = heightForHandle(rail - x, CROSS_HANDLE, MAX_LATERAL_SLOPE);
      const found = findReturn(x, y, rail, end, index, curvePad, width);
      if (found.backStart != null && found.backEnd != null) {
        appendRail(found.backStart);
        d += cubicCommand(x, found.backStart, rail, found.backEnd, found.handle);
        x = rail;
        y = found.backEnd;
        side = rail < width / 2 ? "left" : "right";
        return true;
      }
      notes.push({
        rail,
        backHeight,
        laneHit: found.laneHit,
        railBlock: found.railBlock,
        curveBlock: found.curveBlock,
        railHit: firstRailHit(rail, y, Math.min(end, y + 1100), index, curvePad),
      });
    }
    try {
      sessionStorage.setItem("energon-guide-resume", JSON.stringify({ x, y, notes }));
    } catch {}
    return false;
  };

  const tryCross = () => {
    const nextSide: "left" | "right" = side === "left" ? "right" : "left";
    const nextSpan = spans.find((span) => span.bottom > y + 8) ?? spans[spans.length - 1];
    const nextX = railFor(nextSide, nextSpan, width, contactLeft, obstacles);
    if (Math.abs(nextX - x) < 8) return false;
    const found = findCrossing(x, nextX, y + 8, end - 8, index, curvePad, width);
    const landHorizon = width < 1024 ? 980 : 320;
    try {
      if (y < 700) sessionStorage.setItem("energon-guide-first", JSON.stringify({
        scrollY: window.scrollY,
        x,
        nextX,
        y,
        found,
        land: found ? firstRailHit(nextX, found.y1 + 4, Math.min(end, found.y1 + landHorizon), index, curvePad) : null,
      }));
    } catch {}
    if (found && firstRailHit(nextX, found.y1 + 4, Math.min(end, found.y1 + landHorizon), index, curvePad) == null) {
      appendRail(found.y0);
      d += cubicCommand(x, found.y0, nextX, found.y1, CROSS_HANDLE);
      x = nextX;
      side = nextSide;
      y = found.y1;
      crossings += 1;
      return true;
    }
    const smooth = findSmoothCrossing(x, nextX, y + 8, end - 8, index, curvePad, width, freeAt);
    if (!smooth || firstRailHit(nextX, smooth.y1 + 4, Math.min(end, smooth.y1 + landHorizon), index, curvePad) != null) {
      try {
        sessionStorage.setItem("energon-guide-cross", JSON.stringify({ miss: true, x, nextX, y }));
      } catch {}
      return false;
    }
    appendRail(smooth.y0);
    if (smooth.lane == null) {
      d += cubicCommand(x, smooth.y0, nextX, smooth.y1, CROSS_HANDLE);
    } else {
      d += cubicCommand(x, smooth.y0, smooth.lane, smooth.mid0, CROSS_HANDLE);
      d += cubicCommand(smooth.lane, smooth.mid0, smooth.lane, smooth.mid1, 1 / 3);
      d += cubicCommand(smooth.lane, smooth.mid1, nextX, smooth.y1, CROSS_HANDLE);
    }
    x = nextX;
    side = nextSide;
    y = smooth.y1;
    crossings += 1;
    return true;
  };

  const dodgeBlocked = () => {
    const hitY = firstRailHit(x, y + 8, end, index, curvePad);
    if (hitY == null) return false;
    let blockTop = hitY;
    while (blockTop > y + 16 && hitsIndexed(x, blockTop - 8, index, curvePad)) blockTop -= 8;
    let clearY = hitY;
    while (clearY < end && hitsIndexed(x, clearY, index, curvePad)) clearY += 12;
    const blockEnd = blockTop - 4;
    let target: number | null = null;
    let targetScore = -Infinity;
    let chosen: { y0: number; y1: number; handle: number } | null = null;
    const dodgeNotes: unknown[] = [];
    for (let candidate = 8; candidate <= width - 8; candidate += 4) {
      if (railHits(candidate, blockEnd, clearY, index, curvePad) > 0) continue;
      const dist = Math.abs(candidate - x);
      if (dist < 8) continue;
      const minRise = Math.max(88, Math.ceil(dist / DODGE_SLOPE));
      let clearFrom = blockEnd;
      while (clearFrom > y + 24 && blockEnd - clearFrom < 900 && !hitsIndexed(candidate, clearFrom - 8, index, curvePad)) {
        clearFrom -= 8;
      }
      let choice: { y0: number; y1: number; handle: number } | null = null;
      const arriveLimit = Math.min(clearY - 4, blockEnd + 240);
      for (let yArrive = arriveLimit; yArrive >= clearFrom; yArrive -= 8) {
        if (yArrive < y + minRise) break;
        if (railHits(candidate, yArrive, clearY, index, curvePad) > 0) continue;
        for (const handle of DODGE_HANDLES) {
          for (let y0 = Math.max(y + 8, yArrive - 920); y0 <= yArrive - minRise; y0 += 8) {
            if (railHits(x, y, y0, index, curvePad) > 0) break;
            if (peakSlope(x, y0, candidate, yArrive, handle) > DODGE_SLOPE) continue;
            if (curveHits(x, y0, candidate, yArrive, index, curvePad, handle) > 0) continue;
            choice = { y0, y1: yArrive, handle };
            break;
          }
          if (choice) break;
        }
        if (choice) break;
      }
      if (!choice) {
        if (dodgeNotes.length < 8) dodgeNotes.push({ candidate, clearFrom, dist, minRise });
        continue;
      }
      const clearance = laneClearance(candidate, blockEnd, clearY, index, curvePad);
      if (clearance < 4) {
        if (dodgeNotes.length < 8) dodgeNotes.push({ candidate, clearance, clearFrom });
        continue;
      }
      const horizon = clearHorizon(candidate, clearY + 16, Math.min(end, clearY + 1400), index, curvePad);
      const score = width < 1024
        ? clearance * 24 + horizon * 2 - dist * 3
        : clearance * 80 + horizon * 4 - dist;
      if (score <= targetScore) continue;
      target = candidate;
      targetScore = score;
      chosen = choice;
    }
    const y0 = chosen?.y0 ?? blockEnd;
    const y1 = chosen?.y1 ?? blockEnd;
    const dodgeFail = (reason: string) => {
      try { sessionStorage.setItem("energon-guide-dodge", JSON.stringify({ reason, x, target, hitY, clearY, y0, y1, dodgeNotes })); } catch {}
      return false;
    };
    if (!chosen || target == null || blockEnd >= clearY - 8) return dodgeFail("window");
    if (railHits(x, y, y0, index, curvePad) > 0) return dodgeFail("rail");
    if (railHits(target, y1, clearY, index, curvePad) > 0) return dodgeFail("gap");
    const saved = { d, x, y, side };
    appendRail(y0);
    d += cubicCommand(x, y0, target, y1, chosen.handle);
    x = target;
    y = y1;
    if (width >= 1024) appendRail(Math.min(end - 8, clearY + 4));
    if (width < 1024 && !resumeGutter() && firstRailHit(x, y + 8, end, index, curvePad) != null) {
      d = saved.d;
      x = saved.x;
      y = saved.y;
      side = saved.side;
      return dodgeFail("resume");
    }
    if (width >= 1024) resumeGutter();
    return true;
  };

  const shiftAhead = () => {
    const nextHit = firstRailHit(x, y + 8, end, index, curvePad);
    if (nextHit == null || nextHit - y > 560) return false;
    let nextTop = nextHit;
    while (nextTop > y + 16 && hitsIndexed(x, nextTop - 8, index, curvePad)) nextTop -= 8;
    let nextClear = nextHit;
    while (nextClear < end && hitsIndexed(x, nextClear, index, curvePad)) nextClear += 12;
    const laneEnd = nextTop - 4;
    let lane: number | null = null;
    let laneChoice: { y0: number; handle: number } | null = null;
    let laneScore = -Infinity;
    for (let candidate = 8; candidate <= width - 8; candidate += 4) {
      if (railHits(candidate, nextTop - 4, nextClear + 8, index, curvePad) > 0) continue;
      if (hitsIndexed(candidate - 12, nextTop + 8, index, curvePad) || hitsIndexed(candidate + 12, nextTop + 8, index, curvePad)) continue;
      const dist = Math.abs(candidate - x);
      if (dist < 20) continue;
      let choice: { y0: number; handle: number } | null = null;
      for (const handle of DODGE_HANDLES) {
        for (let y0 = y + 8; y0 <= laneEnd - 140; y0 += 8) {
          if (railHits(x, y, y0, index, curvePad) > 0) break;
          if (peakSlope(x, y0, candidate, laneEnd, handle) > DODGE_SLOPE) continue;
          if (curveHits(x, y0, candidate, laneEnd, index, curvePad, handle) > 0) continue;
          choice = { y0, handle };
          break;
        }
        if (choice) break;
      }
      if (!choice) continue;
      const clearance = laneClearance(candidate, nextTop - 4, nextClear, index, curvePad);
      if (clearance < 4) continue;
      const horizon = clearHorizon(candidate, laneEnd, Math.min(end, laneEnd + 1400), index, curvePad);
      const score = clearance * 80 + horizon * 4 - dist;
      if (score <= laneScore) continue;
      lane = candidate;
      laneChoice = choice;
      laneScore = score;
    }
    if (lane == null || !laneChoice) return false;
    const saved = { d, x, y, side };
    appendRail(laneChoice.y0);
    d += cubicCommand(x, laneChoice.y0, lane, laneEnd, laneChoice.handle);
    x = lane;
    y = laneEnd;
    side = x < width / 2 ? "left" : "right";
    if (width < 1024 && firstRailHit(x, y + 8, end, index, curvePad) != null && !resumeGutter()) {
      d = saved.d;
      x = saved.x;
      y = saved.y;
      side = saved.side;
      return false;
    }
    return true;
  };

  const rideCardGap = () => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>(".portfolio-card"))
      .map((card) => {
        const visual = visualBox(card);
        return { left: visual.left, right: visual.right, top: visual.top, bottom: visual.bottom };
      })
      .filter((card) => card.right > -560 && card.left < width + 560 && card.bottom - card.top > 40)
      .sort((a, b) => a.left - b.left);
    if (cards.length < 2) return false;
    const bandTop = Math.min(...cards.map((card) => card.top));
    const bandBottom = Math.max(...cards.map((card) => card.bottom));
    const hitY = firstRailHit(x, y + 8, end, index, curvePad);
    const approaching = bandTop - y < 980 && bandTop > y + 48;
    if (hitY == null || hitY > bandBottom + 24) return false;
    if (!approaching && (hitY < bandTop - 24 || hitY > bandBottom + 24)) return false;
    if (hitY < bandTop - 24 && railHits(x, bandTop + 8, bandBottom - 8, index, curvePad) === 0) return false;
    const gaps: number[] = [];
    for (let indexCard = 0; indexCard < cards.length - 1; indexCard += 1) {
      const gapLeft = cards[indexCard].right;
      const gapRight = cards[indexCard + 1].left;
      if (gapRight - gapLeft < 18) continue;
      if (gapRight < 12 || gapLeft > width - 12) continue;
      const mid = Math.min(width - 12, Math.max(12, (gapLeft + gapRight) / 2));
      if (mid < gapLeft + 8 || mid > gapRight - 8) continue;
      if (railHits(mid, bandTop + 8, bandBottom - 8, index, curvePad) > 0) continue;
      gaps.push(mid);
    }
    let best: { gap: number; y0: number; y1: number; handle: number; score: number } | null = null;
    for (const gap of gaps) {
      let clearFrom = bandTop - 4;
      while (clearFrom > y + 16 && !hitsIndexed(gap, clearFrom - 8, index, curvePad)) clearFrom -= 8;
      const dist = Math.abs(gap - x);
      if (dist < 8) {
        best = { gap, y0: y, y1: Math.min(bandTop - 4, y), handle: CROSS_HANDLE, score: 1000 };
        break;
      }
      for (const handle of DODGE_HANDLES) {
        const height = heightForHandle(dist, handle, DODGE_SLOPE);
        const y1 = bandTop - 6;
        const y0 = Math.max(clearFrom, y1 - height);
        if (y0 < y + 8 || y1 <= y0 + 48) continue;
        if (railHits(x, y, y0, index, curvePad) > 0) continue;
        if (peakSlope(x, y0, gap, y1, handle) > DODGE_SLOPE) continue;
        if (curveHits(x, y0, gap, y1, index, curvePad, handle) > 0) continue;
        const rail = gutterX(gap < width / 2 ? "left" : "right", width, contactLeft);
        const exitStart = bandBottom + 8;
        const exitHeight = heightForHandle(rail - gap, CROSS_HANDLE, MAX_LATERAL_SLOPE);
        const exitEnd = exitStart + exitHeight;
        const holdClear = railHits(gap, bandBottom + 8, Math.min(end - 8, bandBottom + 760), index, curvePad) === 0;
        const exitClear = Math.abs(rail - gap) < 8
          || holdClear
          || (exitEnd < end - 8
            && railHits(gap, exitStart, exitStart + 8, index, curvePad) === 0
            && railHits(rail, exitEnd, Math.min(end - 8, exitEnd + 280), index, curvePad) === 0
            && cubicClear(gap, exitStart, rail, exitEnd, index, curvePad));
        if (!exitClear) {
          try {
            sessionStorage.setItem("energon-guide-exit", JSON.stringify({
              gap,
              rail,
              exitStart,
              exitEnd,
              gapHits: railHits(gap, exitStart, exitStart + 8, index, curvePad),
              railHits: railHits(rail, exitEnd, Math.min(end - 8, exitEnd + 280), index, curvePad),
              curve: cubicClear(gap, exitStart, rail, exitEnd, index, curvePad),
              end,
            }));
          } catch {}
          continue;
        }
        const continuity = lastCardGap == null ? 0 : Math.abs(gap - lastCardGap) * 6;
        const score = 400 - dist * 0.15 - Math.abs(rail - gap) * 0.2 - continuity - (handle < 0.28 ? 20 : 0);
        if (!best || score > best.score) best = { gap, y0, y1, handle, score };
        break;
      }
    }
    if (best) lastCardGap = best.gap;
    if (!best) {
      const why = gaps.map((gap) => {
        let clearFrom = bandTop - 4;
        while (clearFrom > y + 16 && !hitsIndexed(gap, clearFrom - 8, index, curvePad)) clearFrom -= 8;
        const dist = Math.abs(gap - x);
        const handle = 0.16;
        const height = heightForHandle(dist, handle, DODGE_SLOPE);
        const y1 = bandTop - 6;
        const y0 = y1 - height;
        return {
          gap: Math.round(gap),
          dist: Math.round(dist),
          clearFrom: Math.round(clearFrom),
          height,
          y0: Math.round(y0),
          y1: Math.round(y1),
          rail: railHits(x, y, y0, index, curvePad),
          curve: curveHits(x, y0, gap, y1, index, curvePad, handle),
          slope: Number(peakSlope(x, y0, gap, y1, handle).toFixed(3)),
        };
      });
      try {
        sessionStorage.setItem("energon-guide-gap", JSON.stringify({ miss: true, x, y, width, bandTop, bandBottom, gaps, why }));
      } catch {}
      return false;
    }
    const saved = { d, x, y, side };
    if (best.y0 > y + 1) appendRail(best.y0);
    if (Math.abs(best.gap - x) >= 8) {
      d += cubicCommand(x, best.y0, best.gap, best.y1, best.handle);
      x = best.gap;
      y = best.y1;
    }
    appendRail(Math.min(end - 8, bandBottom + 8));
    const resume = [gutterX(x < width / 2 ? "left" : "right", width, contactLeft), gutterX(x < width / 2 ? "right" : "left", width, contactLeft)];
    for (const rail of resume) {
      const backHeight = heightForHandle(rail - x, CROSS_HANDLE, MAX_LATERAL_SLOPE);
      for (let backStart = y + 8; backStart + backHeight < end - 8 && backStart < y + 1400; backStart += 20) {
        if (railHits(x, y, backStart, index, curvePad) > 0) break;
        const backEnd = backStart + backHeight;
        if (railHits(rail, backEnd, Math.min(end - 8, backEnd + 280), index, curvePad) > 0) continue;
        if (!cubicClear(x, backStart, rail, backEnd, index, curvePad)) continue;
        appendRail(backStart);
        d += cubicCommand(x, backStart, rail, backEnd, CROSS_HANDLE);
        x = rail;
        y = backEnd;
        side = rail < width / 2 ? "left" : "right";
        break;
      }
      if (Math.abs(x - rail) < 8) break;
    }
    const resumed = Math.abs(x - gutterX("left", width, contactLeft)) < 8
      || Math.abs(x - gutterX("right", width, contactLeft)) < 8;
    if (!resumed) {
      d = saved.d;
      x = saved.x;
      y = saved.y;
      side = saved.side;
      return false;
    }
    try {
      sessionStorage.setItem("energon-guide-gap", JSON.stringify({ miss: false, gap: best.gap, y0: best.y0, y1: best.y1, handle: best.handle, gaps }));
    } catch {}
    return true;
  };

  const rideOrbit = () => {
    if (width >= 1024) return false;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".cluster-node"))
      .map((node) => visualBox(node))
      .filter((box) => box.right - box.left > 20 && box.bottom - box.top > 20 && box.right > 0 && box.left < width);
    if (nodes.length < 3) return false;
    const bandTop = Math.min(...nodes.map((node) => node.top));
    const bandBottom = Math.max(...nodes.map((node) => node.bottom));
    if (bandTop > y + 1100 || bandBottom < y + 24) return false;
    if (firstRailHit(x, y + 8, Math.min(end, bandBottom + 28), index, curvePad) == null) return false;

    let lane: number | null = null;
    let laneScore = -Infinity;
    for (let candidate = 16; candidate <= width - 16; candidate += 3) {
      if (railHits(candidate, bandTop + 2, bandBottom - 2, index, curvePad) > 0) continue;
      const clearance = laneClearance(candidate, bandTop, bandBottom, index, curvePad);
      if (clearance < 5) continue;
      const score = clearance * 36 - Math.abs(candidate - x);
      if (score <= laneScore) continue;
      lane = candidate;
      laneScore = score;
    }
    if (lane == null || Math.abs(lane - x) < 8) return false;

    const enterHeight = Math.max(heightForHandle(lane - x, CROSS_HANDLE, MAX_LATERAL_SLOPE), 160);
    const enterEnd = bandTop - 8;
    const enterStart = enterEnd - enterHeight;
    if (enterStart < y + 8 || enterEnd <= enterStart + 80) return false;
    if (peakSlope(x, enterStart, lane, enterEnd, CROSS_HANDLE) > MAX_LATERAL_SLOPE) return false;
    if (railHits(x, y, enterStart, index, curvePad) > 0) return false;
    if (!cubicClear(x, enterStart, lane, enterEnd, index, curvePad)) return false;

    const holdUntil = Math.min(end - 8, bandBottom + 16);
    if (holdUntil < bandBottom - 8) return false;
    if (railHits(lane, enterEnd, holdUntil, index, curvePad) > 0) return false;

    const saved = { d, x, y, side };
    appendRail(enterStart);
    d += cubicCommand(x, enterStart, lane, enterEnd, CROSS_HANDLE);
    x = lane;
    y = enterEnd;
    appendRail(holdUntil);
    if (!resumeGutter()) {
      d = saved.d;
      x = saved.x;
      y = saved.y;
      side = saved.side;
      return false;
    }
    return true;
  };

  if (allowTurns) {
    while (y < end - 120) {
      if (rideCardGap()) continue;
      if (rideOrbit()) continue;
      if (shiftAhead()) continue;
      if (tryCross()) {
        if (crossings >= 6) break;
        continue;
      }
      if (dodgeBlocked()) continue;
      break;
    }
  }

  while (y < end - 24 && (rideCardGap() || rideOrbit() || shiftAhead() || dodgeBlocked())) {
    if (crossings > 8) break;
  }

  appendRail(end);
  return publishPath(d, index, curvePad);
}

function publishPath(d: string, index: HitIndex, curvePad: number) {
  try {
    const tokens = d.match(/[MLC]|-?\d+(?:\.\d+)?/g) ?? [];
    let cursor = { x: 0, y: 0 };
    let hits = 0;
    let first: { x: number; y: number } | null = null;
    let token = 0;
    while (token < tokens.length) {
      const command = tokens[token];
      token += 1;
      if (command === "M") {
        cursor = { x: Number(tokens[token]), y: Number(tokens[token + 1]) };
        token += 2;
        continue;
      }
      if (command !== "C") break;
      const p1 = { x: Number(tokens[token]), y: Number(tokens[token + 1]) };
      const p2 = { x: Number(tokens[token + 2]), y: Number(tokens[token + 3]) };
      const p3 = { x: Number(tokens[token + 4]), y: Number(tokens[token + 5]) };
      token += 6;
      const span = Math.hypot(p3.x - cursor.x, p3.y - cursor.y);
      const steps = Math.max(12, Math.ceil(span / 8));
      for (let step = 1; step <= steps; step += 1) {
        const point = cubicPoint(cursor, p1, p2, p3, step / steps);
        if (hitsIndexed(point.x, point.y, index, curvePad)) {
          hits += 1;
          if (!first) first = { x: Math.round(point.x), y: Math.round(point.y) };
        }
      }
      cursor = p3;
    }
    sessionStorage.setItem("energon-guide-hits", JSON.stringify({ hits, first, d }));
  } catch {}
  return d;
}

type PathSample = { len: number; x: number; y: number };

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
    let pathRetries = 0;
    let hitRetry = 0;
    const pendingImages: HTMLImageElement[] = [];
    const layout = () => {
      if (!alive || building) return;
      building = true;
      try {
      const width = document.documentElement.clientWidth;
      try {
        sessionStorage.removeItem("energon-guide-route-cross");
        sessionStorage.removeItem("energon-guide-route");
        sessionStorage.removeItem("energon-guide-route-pts");
        sessionStorage.removeItem("energon-guide-spline");
      } catch {}
      const measured = withUnstuckSticky(() => {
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

        if (spans.length === 0) return null;

        const mark = document.querySelector(".footer-wordmark");
        const mask = document.querySelector(".footer-mark-mask");
        const markAnchor = mask instanceof HTMLElement ? mask : mark instanceof HTMLElement ? mark : null;
        const end = markAnchor
          ? Math.min(layoutTop(markAnchor), markAnchor.getBoundingClientRect().top + window.scrollY) - 18
          : footer
            ? docTop(footer) + 24
            : height - 48;
        const start = Math.max(8, end - pageMaxScroll());
        if (end > height + 240) return null;
        const pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
        if (end > pageHeight + 160 || height > pageHeight + 480) return null;
        const d = buildPath(width, spans, start, end, obstacles, contactLeft);
        return { height, d };
      });
      if (!measured?.d) return;
      const { height, d } = measured;
      if (!d) return;
      const footer = document.querySelector("footer");
      const markerBottom = footer instanceof HTMLElement
        ? footer.getBoundingClientRect().bottom + window.scrollY
        : height;
      const pathNumbers = d.match(/-?\d+(?:\.\d+)?/g) ?? [];
      const pathEnd = Number(pathNumbers[pathNumbers.length - 1]);
      if (!Number.isFinite(pathEnd) || pathEnd > markerBottom + 80) {
        if (pathRetries < 4) {
          pathRetries += 1;
          window.setTimeout(schedule, 160);
        }
        return;
      }
      pathRetries = 0;
      let storedHits = 0;
      try {
        storedHits = Number(JSON.parse(sessionStorage.getItem("energon-guide-hits") || "{}").hits || 0);
      } catch {}
      if (storedHits > 0) {
        hitRetry += 1;
        window.setTimeout(schedule, Math.min(1200, 400 + hitRetry * 60));
        return;
      }
      hitRetry = 0;
      const view = window.innerHeight;
      try {
        sessionStorage.setItem("energon-guide-path", JSON.stringify({ d, width, height, view }));
      } catch {}
      setBox((current) => (
        current.width === width && current.height === height && current.view === view && current.d === d
          ? current
          : { width, height, view, d }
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
    const settled = window.setTimeout(schedule, 3200);
    window.addEventListener("resize", scheduleSoon);
    window.visualViewport?.addEventListener("resize", scheduleSoon);
    window.addEventListener("load", schedule);
    document.fonts?.ready.then(schedule).catch(() => undefined);
    document.querySelectorAll("img").forEach((image) => {
      if (image.complete) return;
      pendingImages.push(image);
      image.addEventListener("load", scheduleSoon, { once: true });
    });
    const observer = new ResizeObserver(scheduleSoon);
    observer.observe(document.body);
    const onToggle = () => scheduleSoon();
    document.addEventListener("toggle", onToggle, true);
    const follow = window.setInterval(() => {
      if (!alive || building) return;
      const width = document.documentElement.clientWidth;
      const svg = document.querySelector("svg[data-guide]");
      if (!svg || svg.getAttribute("width") !== String(width)) {
        schedule();
        return;
      }
      const path = svg.querySelector("path[stroke='url(#energon-guide)']");
      if (!(path instanceof SVGPathElement)) {
        schedule();
        return;
      }
      const movers = Array.from(document.querySelectorAll<HTMLElement>(".cluster-node, .orbit-chip, .portfolio-card"));
      const scroll = window.scrollY;
      const view = window.innerHeight;
      const pointAtY = (targetY: number) => {
        const length = path.getTotalLength();
        let low = 0;
        let high = length;
        for (let step = 0; step < 18; step += 1) {
          const mid = (low + high) / 2;
          if (path.getPointAtLength(mid).y < targetY) low = mid;
          else high = mid;
        }
        return path.getPointAtLength((low + high) / 2);
      };
      const hit = movers.some((node) => {
        const rect = node.getBoundingClientRect();
        if (rect.bottom < -20 || rect.top > view + 20 || rect.width < 8) return false;
        try {
          const pad = 10;
          for (const viewY of [rect.top + 4, rect.top + rect.height / 2, rect.bottom - 4]) {
            const point = pointAtY(viewY + scroll);
            if (
              point.x >= rect.left - pad
              && point.x <= rect.right + pad
              && point.y >= rect.top + scroll - pad
              && point.y <= rect.bottom + scroll + pad
            ) return true;
          }
        } catch {}
        return false;
      });
      if (hit) schedule();
    }, 280);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.clearInterval(follow);
      window.clearTimeout(late);
      window.clearTimeout(later);
      window.clearTimeout(settled);
      window.clearTimeout(settle);
      window.removeEventListener("resize", scheduleSoon);
      window.visualViewport?.removeEventListener("resize", scheduleSoon);
      window.removeEventListener("load", schedule);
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
          strokeWidth={box.width < 1024 ? 1.6 : 1.85}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.72}
        />
        <path
          ref={drawnRef}
          d={box.d}
          fill="none"
          stroke="url(#energon-guide)"
          strokeWidth={box.width < 1024 ? 1.6 : 1.85}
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
