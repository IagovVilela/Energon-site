export type ScrollFrame = {
  scroll: number;
  max: number;
  progress: number;
  direction: number;
};

type Listener = (frame: ScrollFrame) => void;

const listeners = new Set<Listener>();

let scroll = 0;
let direction = 0;
let started = false;

function readMax() {
  const height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  return Math.max(1, height - window.innerHeight);
}

export function readScrollFrame(): ScrollFrame {
  const max = typeof window === "undefined" ? 1 : readMax();
  const current = typeof window === "undefined" ? 0 : scroll;
  return {
    scroll: current,
    max,
    progress: Math.min(1, Math.max(0, current / max)),
    direction,
  };
}

function emit() {
  const frame = readScrollFrame();
  listeners.forEach((listener) => listener(frame));
}

type PageScroller = { scrollTo: (value: number, options?: { immediate?: boolean }) => void };

let pageScroller: PageScroller | null = null;

export function setPageScroller(next: PageScroller | null) {
  pageScroller = next;
}

export function scrollPageTo(y: number) {
  if (typeof window === "undefined") return;
  if (pageScroller) pageScroller.scrollTo(y, { immediate: true });
  else window.scrollTo(0, y);
  publishScroll(y);
}

export function publishScroll(next: number, nextDirection = 0) {
  scroll = next;
  direction = nextDirection;
  emit();
}

export function subscribeScroll(listener: Listener) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    if (!started) scroll = window.scrollY;
    listener(readScrollFrame());
  }
  return () => {
    listeners.delete(listener);
  };
}

export function startScrollClock() {
  if (started || typeof window === "undefined") return () => undefined;
  started = true;
  scroll = window.scrollY;

  const onLenis = (event: Event) => {
    const detail = (event as CustomEvent<{ scroll: number; direction: number }>).detail;
    publishScroll(detail?.scroll ?? window.scrollY, detail?.direction ?? 0);
  };
  const onNative = () => {
    if (document.documentElement.classList.contains("lenis")) return;
    publishScroll(window.scrollY, window.scrollY >= scroll ? 1 : -1);
  };
  const onEnergon = (event: Event) => {
    if (document.documentElement.classList.contains("lenis")) return;
    onLenis(event);
  };
  const remeasure = () => emit();

  window.addEventListener("energon-scroll", onEnergon);
  window.addEventListener("scroll", onNative, { passive: true });
  window.addEventListener("resize", remeasure);
  window.addEventListener("load", remeasure);
  window.addEventListener("pageshow", remeasure);
  document.fonts?.ready.then(remeasure).catch(() => undefined);
  const observer = new ResizeObserver(remeasure);
  observer.observe(document.body);
  emit();

  return () => {
    started = false;
    window.removeEventListener("energon-scroll", onEnergon);
    window.removeEventListener("scroll", onNative);
    window.removeEventListener("resize", remeasure);
    window.removeEventListener("load", remeasure);
    window.removeEventListener("pageshow", remeasure);
    observer.disconnect();
  };
}
