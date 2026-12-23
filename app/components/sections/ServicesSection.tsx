"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SwapFrame } from "@/app/components/SwapFrame";
import { HOUSE_SHOTS } from "@/lib/energon-shots";
import { SERVICE_HREF } from "@/lib/environments";

const NODES = [
  { key: "barber", x: 34, y: 12 },
  { key: "clinic", x: 54, y: 10 },
  { key: "pages", x: 33, y: 44 },
  { key: "learn", x: 56, y: 42 },
  { key: "custom", x: 43, y: 68 },
] as const;

type NodeKey = (typeof NODES)[number]["key"];

const PREVIEW_W = 400;
const PREVIEW_H = 492;

export function ServicesSection() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLAnchorElement>(null);
  const mobilePreviewRef = useRef<HTMLAnchorElement>(null);
  const mobileListRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Partial<Record<NodeKey, HTMLButtonElement | null>>>({});
  const [active, setActive] = useState<NodeKey | null>(null);
  const [shown, setShown] = useState<NodeKey | null>(null);
  const [preview, setPreview] = useState({ left: 0, top: 0, width: PREVIEW_W, origin: "center center", open: false });
  const [links, setLinks] = useState<{ width: number; height: number; hubX: number; hubY: number; nodes: Partial<Record<NodeKey, { x: number; y: number }>> }>({
    width: 1000,
    height: 736,
    hubX: 500,
    hubY: 236,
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
    if (!stage || !node) return;
    const stageBox = stage.getBoundingClientRect();
    const nodeBox = node.getBoundingClientRect();
    const nodeTop = nodeBox.top - stageBox.top;
    const boxes = NODES.map((item) => nodeRefs.current[item.key]?.getBoundingClientRect()).filter((box): box is DOMRect => Boolean(box));
    const leftEdge = Math.min(...boxes.map((box) => box.left - stageBox.left));
    const rightEdge = Math.max(...boxes.map((box) => box.right - stageBox.left));
    const leftLane = leftEdge - 24;
    const rightLane = stageBox.width - rightEdge - 24;
    const midX = nodeBox.left + nodeBox.width / 2 - stageBox.left;
    const preferLeft = key === "custom" ? leftLane >= rightLane : midX < stageBox.width / 2;
    const lane = preferLeft ? (leftLane >= 240 || leftLane >= rightLane ? "left" : "right") : rightLane >= 240 || rightLane >= leftLane ? "right" : "left";
    const laneWidth = lane === "left" ? leftLane : rightLane;
    const width = Math.min(PREVIEW_W, Math.max(180, laneWidth));
    const height = previewRef.current?.offsetHeight || PREVIEW_H;
    const left = lane === "left" ? 12 : stageBox.width - width - 12;
    const top = Math.min(Math.max(8, nodeTop - 18), Math.max(8, stageBox.height - height - 12));
    setPreview({
      left,
      top,
      width,
      origin: lane === "left" ? "right center" : "left center",
      open: true,
    });
  };

  const open = (key: NodeKey) => {
    setActive(key);
    setShown(key);
    placePreview(key);
  };

  const close = () => {
    setActive(null);
    setShown(null);
    setPreview((currentPreview) => ({ ...currentPreview, open: false }));
  };

  useEffect(() => {
    if (!active || window.matchMedia("(min-width: 1024px)").matches) return;
    mobilePreviewRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [active, reduce]);

  useEffect(() => {
    if (shown && preview.open) placePreview(shown);
    // placePreview reads the latest layout; shown is the trigger after the card content changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown]);

  useEffect(() => {
    measureLinks();
    const onResize = () => {
      measureLinks();
      if (shown) placePreview(shown);
    };
    window.addEventListener("resize", onResize);
    const frame = window.requestAnimationFrame(measureLinks);
    return () => {
      window.removeEventListener("resize", onResize);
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
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      const root = desktop ? stageRef.current : mobileListRef.current;
      if (!root) return;
      if (!root.contains(target)) close();
    };
    window.addEventListener("pointerdown", onPointer);
    return () => window.removeEventListener("pointerdown", onPointer);
  }, []);

  return (
    <section id="ecossistema" aria-labelledby="ecossistema-heading" className="services-stage relative overflow-hidden py-16 text-[#e8edf5] md:py-24">
      <div className="container relative z-10 max-w-[1200px]">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <h2 id="ecossistema-heading" className="max-w-[12ch] font-display text-[clamp(2.6rem,5vw,4.6rem)] font-medium leading-[0.95] tracking-[-0.03em] text-[#e8edf5] lg:col-span-7">
            {t("ecosystem.title")}
          </h2>
          <p className="max-w-md text-[18px] font-light leading-[1.5] text-[#c5d2e6] lg:col-span-5 lg:justify-self-end">{t("ecosystem.subtitle")}</p>
        </div>
      </div>

        <div
          ref={stageRef}
          className="relative z-10 mt-8 hidden h-[46rem] w-full overflow-hidden lg:block"
          onMouseLeave={close}
        >
          <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${links.width} ${links.height}`} fill="none" aria-hidden>
            <circle cx={links.hubX} cy={links.hubY} r="156" stroke="rgba(34,211,238,0.18)" strokeWidth="1.2" />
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

          <div data-eco-hub className="absolute left-1/2 top-[32%] z-20 -translate-x-1/2 -translate-y-1/2">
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
                className={`absolute z-30 max-w-[15rem] rounded-full px-4 py-3 text-left text-[16px] leading-snug transition-[box-shadow,background-color,color] duration-300 ${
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
                {service.title}
              </button>
            );
          })}

          <a
            ref={previewRef}
            href={current ? SERVICE_HREF[current.key] : "#ecossistema"}
            className="absolute z-40 max-h-[calc(100%-1.5rem)] overflow-hidden rounded-2xl bg-white p-4 text-[#0b1220] shadow-[0_24px_48px_-24px_rgba(0,0,0,0.45)]"
            style={{
              left: preview.left,
              top: preview.top,
              width: preview.width,
              transformOrigin: preview.origin,
              opacity: preview.open && current ? 1 : 0,
              transform: preview.open && current ? "scale(1)" : "scale(0.86)",
              pointerEvents: preview.open && current ? "auto" : "none",
              transition: reduce
                ? "none"
                : "left 0.45s cubic-bezier(0.16, 1, 0.3, 1), top 0.45s cubic-bezier(0.16, 1, 0.3, 1), width 0.45s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1), transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
            onMouseEnter={() => {
              if (shown) open(shown);
            }}
            aria-hidden={!preview.open}
          >
            {current ? (
              <SwapFrame
                activeKey={current.key}
                reduce={reduce}
                mode="media"
                items={services.map((service) => ({
                  key: service.key,
                  node: (
                    <>
                      <span className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-[#eef3fa]">
                        {"composed" in service.shot && service.shot.composed ? null : "illustration" in service.shot && service.shot.illustration ? (
                          <span className="absolute left-2 top-2 z-10 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#2563eb]">
                            {t("shot.illustration")}
                          </span>
                        ) : "example" in service.shot && service.shot.example ? (
                          <span className="absolute left-2 top-2 z-10 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-medium text-[#2563eb]">
                            {t("shot.example")}
                          </span>
                        ) : null}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={service.shot.desktop} alt={service.title} className={`h-full w-full ${"composed" in service.shot && service.shot.composed ? "object-contain object-center" : "object-cover object-top"}`} />
                      </span>
                      <span className="block px-1 pb-1 pt-3">
                        <span className="block text-[24px] font-medium leading-tight">{service.title}</span>
                        <span className="mt-1 block text-[15px] font-light leading-[1.45] text-[#3a4a63]">{service.description}</span>
                        <span className="mt-3 flex flex-wrap gap-1.5">
                          {service.chips.map((chip) => (
                            <span key={chip} className="rounded-full bg-[#eef3fa] px-2.5 py-1 text-[12px] text-[#0b1220]">
                              {chip}
                            </span>
                          ))}
                        </span>
                        <span className="mt-2 block text-[13px] text-[#2563eb]">{t("house.signature")}</span>
                      </span>
                    </>
                  ),
                }))}
              />
            ) : null}
          </a>
        </div>

        <div className="container relative z-10 max-w-[1200px] lg:hidden">
        <div ref={mobileListRef} className="mt-10 grid gap-3">
          <div className="relative mx-auto mb-4 grid h-24 w-24 place-items-center rounded-full bg-white">
            <p className="text-[22px] font-medium text-[#0b1220]">Energon</p>
          </div>
          {services.map((service) => {
            const selected = active === service.key;
            return (
              <button
                key={service.key}
                type="button"
                onClick={() => {
                  window.location.href = SERVICE_HREF[service.key];
                }}
                className={`rounded-[18px] px-4 py-4 text-left ${
                  selected ? "bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-white" : "bg-[#121a2e] text-[#e8edf5]"
                }`}
                aria-pressed={selected}
              >
                <span className="block text-[20px] font-medium">{service.title}</span>
              </button>
            );
          })}
          {active ? (
            <a ref={mobilePreviewRef} href={current ? SERVICE_HREF[current.key] : "#ecossistema"} className="rounded-[18px] bg-white p-4 text-[#0b1220]">
              {current ? (
                <>
                  <span className="relative mb-3 block aspect-[16/10] overflow-hidden rounded-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={current.shot.desktop} alt={current.title} className={`h-full w-full ${"composed" in current.shot && current.shot.composed ? "object-contain object-center" : "object-cover object-top"}`} />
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
                </>
              ) : null}
            </a>
          ) : null}
        </div>
        </div>
    </section>
  );
}
