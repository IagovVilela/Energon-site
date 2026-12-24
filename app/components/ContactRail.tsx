"use client";

import { useEffect, useRef, useState } from "react";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, Phone, TrendingUp } from "lucide-react";
import { siteConfig } from "@/app/config/site";
import { whatsappHref as buildWhatsappHref } from "@/lib/contact-links";
import { useLanguage } from "@/app/contexts/LanguageContext";

function overlapsRail(box: DOMRect, other: DOMRect) {
  return box.left < other.right - 6 && box.right > other.left + 6 && box.top < other.bottom - 6 && box.bottom > other.top + 6;
}

function railHitsContent(rail: HTMLElement) {
  const width = rail.offsetWidth;
  const height = rail.offsetHeight;
  const right = window.innerWidth - 16;
  const box = new DOMRect(right - width, window.innerHeight - 24 - height, width, height);
  const media = document.querySelectorAll("img, figure, article, video, .portfolio-card");
  for (const node of media) {
    if (rail.contains(node) || node.closest("header, footer, nav")) continue;
    const style = getComputedStyle(node);
    if (style.visibility === "hidden" || style.display === "none") continue;
    const other = node.getBoundingClientRect();
    if (other.width < 8 || other.height < 8) continue;
    if (other.bottom < 0 || other.top > window.innerHeight) continue;
    if (overlapsRail(box, other)) return true;
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let current = walker.nextNode();
  while (current) {
    const text = current.textContent?.trim() ?? "";
    const parent = current.parentElement;
    if (text.length > 1 && parent && !rail.contains(parent) && !parent.closest("header, footer, nav, script, style")) {
      const style = getComputedStyle(parent);
      if (style.visibility !== "hidden" && style.display !== "none") {
        const range = document.createRange();
        range.selectNodeContents(current);
        for (const rect of range.getClientRects()) {
          if (rect.width < 2 || rect.height < 2) continue;
          if (rect.bottom < 0 || rect.top > window.innerHeight) continue;
          if (overlapsRail(box, rect)) return true;
        }
      }
    }
    current = walker.nextNode();
  }
  return false;
}

export function ContactRail() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const railRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [tucked, setTucked] = useState(false);
  const phoneHref = `tel:${siteConfig.personal.phone.replace(/\D/g, "")}`;
  const whatsappHref = buildWhatsappHref();

  useScrollClock((frame) => {
    setVisible((current) => {
      const next = frame.scroll > window.innerHeight * 0.72;
      return current === next ? current : next;
    });
  });

  useEffect(() => {
    if (!visible) {
      setTucked(false);
      return;
    }
    const check = () => {
      const rail = railRef.current;
      if (!rail) return;
      const hits = railHitsContent(rail);
      setTucked((current) => (current === hits ? current : hits));
    };
    check();
    const timer = window.setInterval(check, 180);
    return () => window.clearInterval(timer);
  }, [visible]);

  const items = [
    { href: phoneHref, label: t("nav.call"), icon: Phone, tone: "plain" as const },
    { href: "#contato", label: t("hero.cta"), icon: TrendingUp, tone: "brand" as const },
    { href: whatsappHref, label: "WhatsApp", icon: MessageCircle, tone: "halo" as const, external: true },
  ];

  return (
    <motion.div
      ref={railRef}
      initial={false}
      animate={visible ? { opacity: tucked ? 0.28 : 1, y: 0, x: tucked ? 28 : 0 } : { opacity: 0, y: 16, x: 0 }}
      transition={{ duration: reduce ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed bottom-6 right-4 z-40 hidden flex-col gap-2 rounded-full border border-white/80 bg-white/85 p-2 shadow-[0_16px_36px_-22px_rgba(37,99,235,0.4)] backdrop-blur-md lg:flex ${
        visible && !tucked ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.label}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noopener noreferrer" : undefined}
            aria-label={item.label}
            className="group relative grid h-12 w-12 place-items-center rounded-full transition-transform duration-[250ms] hover:scale-95"
          >
            {item.tone === "halo" ? <span className="dock-halo absolute inset-0 rounded-full" aria-hidden /> : null}
            <span
              className={`relative grid h-12 w-12 place-items-center rounded-full ${
                item.tone === "brand"
                  ? "bg-[linear-gradient(135deg,#22d3ee,#2563eb_52%,#7c3aed)] text-white"
                  : item.tone === "halo"
                    ? "bg-[#128C7E] text-white"
                    : "text-[var(--ink)]"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <span className="pointer-events-none absolute right-[calc(100%+0.55rem)] top-1/2 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-full bg-[#0b1220] px-3 py-1.5 text-[12px] text-white opacity-0 transition-[opacity,transform] duration-[250ms] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
              {item.label}
            </span>
          </a>
        );
      })}
    </motion.div>
  );
}
