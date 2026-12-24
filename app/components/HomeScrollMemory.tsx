"use client";

import { useLayoutEffect } from "react";
import { publishScroll } from "@/lib/scroll-clock";

export const HOME_SCROLL_KEY = "energon-home-scroll";

type SavedPlace = { y: number; id: string; top: number };

function readSavedPlace(): SavedPlace | null {
  const raw = sessionStorage.getItem(HOME_SCROLL_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SavedPlace;
    if (parsed && Number.isFinite(parsed.y) && parsed.y > 0) return parsed;
  } catch {
    const y = Number(raw);
    if (Number.isFinite(y) && y > 0) return { y, id: "", top: 0 };
  }
  return null;
}

function anchorPlace(): SavedPlace {
  const y = Math.round(window.scrollY);
  const sections = [...document.querySelectorAll<HTMLElement>("section[id], footer")];
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 140) current = section;
  }
  return {
    y,
    id: current?.id || (current?.tagName === "FOOTER" ? "footer" : ""),
    top: current ? Math.round(current.getBoundingClientRect().top) : 0,
  };
}

function navClearance() {
  const header = document.querySelector("header");
  const bottom = header?.getBoundingClientRect().bottom ?? 96;
  return Math.max(104, Math.round(bottom + 18));
}

function applyPlace(place: SavedPlace) {
  const section = place.id === "footer" ? document.querySelector("footer") : place.id ? document.getElementById(place.id) : null;
  if (section) {
    const delta = section.getBoundingClientRect().top - place.top;
    window.scrollTo(0, Math.max(0, window.scrollY + delta));
    const heading = section.querySelector("h1, h2");
    const headingTop = heading ? heading.getBoundingClientRect().top : section.getBoundingClientRect().top;
    const clear = navClearance();
    if (headingTop < clear) window.scrollTo(0, Math.max(0, window.scrollY + headingTop - clear));
    publishScroll(window.scrollY);
    return;
  }
  window.scrollTo(0, place.y);
  publishScroll(window.scrollY);
}

function linkFromEvent(event: Event) {
  const target = event.target;
  if (!(target instanceof Element)) return null;
  return target.closest("a");
}

function isEnvironmentHref(href: string) {
  return href.startsWith("/servicos/") || href.startsWith("/segmentos/");
}

export function HomeScrollMemory() {
  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    const place = readSavedPlace();
    let frame = 0;
    let started = 0;
    const keep = () => {
      if (place) applyPlace(place);
      if (performance.now() - started < 1400) frame = window.requestAnimationFrame(keep);
    };
    let settle = 0;
    if (place) {
      document.documentElement.dataset.homeRestored = "1";
      started = performance.now();
      applyPlace(place);
      frame = window.requestAnimationFrame(keep);
      settle = window.setTimeout(() => {
        applyPlace(place);
        sessionStorage.removeItem(HOME_SCROLL_KEY);
      }, 1500);
    }

    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      const restored = readSavedPlace();
      if (!restored) return;
      document.documentElement.dataset.homeRestored = "1";
      applyPlace(restored);
    };
    window.addEventListener("pageshow", onPageShow);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = linkFromEvent(event);
      const href = link?.getAttribute("href") ?? "";
      if (!link || !isEnvironmentHref(href) || link.target === "_blank") return;
      sessionStorage.setItem(HOME_SCROLL_KEY, JSON.stringify(anchorPlace()));
      event.preventDefault();
      window.location.assign(href);
    };

    document.addEventListener("click", onClick, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
