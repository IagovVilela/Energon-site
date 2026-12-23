"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { TESTIMONIAL_AVATARS } from "@/lib/energon-shots";

const TESTIMONIAL_KEYS = ["hero.testimonial1", "hero.testimonial2", "hero.testimonial3"] as const;

export function HeroTrustBar() {
  const { t } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || paused) return;
    const timer = setInterval(() => {
      setDirection(1);
      setActiveIndex((current) => (current + 1) % TESTIMONIAL_KEYS.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const go = (nextDirection: number) => {
    setDirection(nextDirection);
    setActiveIndex((current) => (current + nextDirection + TESTIMONIAL_KEYS.length) % TESTIMONIAL_KEYS.length);
  };

  const testimonial = {
    quote: t(`${TESTIMONIAL_KEYS[activeIndex]}.quote`),
    author: t(`${TESTIMONIAL_KEYS[activeIndex]}.author`),
    role: t(`${TESTIMONIAL_KEYS[activeIndex]}.role`),
    company: t(`${TESTIMONIAL_KEYS[activeIndex]}.company`),
    avatar: TESTIMONIAL_AVATARS[activeIndex],
  };

  return (
    <div
      className="text-left"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative min-h-[18rem] overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={TESTIMONIAL_KEYS[activeIndex]}
            custom={direction}
            initial={prefersReducedMotion ? false : { opacity: 0, x: direction > 0 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: direction > 0 ? -24 : 24 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="relative mb-6 block h-12 w-12 overflow-hidden rounded-full">
              <Image src={testimonial.avatar} alt={testimonial.author} fill className="rounded-full object-cover" sizes="48px" />
            </span>
            <p className="relative text-[24px] font-normal leading-[1.3] text-[var(--ink)] sm:text-[32px] lg:text-[36px]">
              <span className="pointer-events-none absolute -left-2 -top-10 text-[96px] leading-none text-[#d6f3fb]" aria-hidden>
                “
              </span>
              {testimonial.quote}
            </p>
            <p className="mt-8 text-[16px] font-medium text-[var(--ink)]">{testimonial.author}</p>
            <p className="mt-1 text-[15px] text-[var(--ink-soft)]">
              {testimonial.role} · {testimonial.company}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-8 flex gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          className="grid h-11 w-11 place-items-center rounded-full border border-[var(--ink)]/15 text-[var(--ink)]"
          aria-label={`${t("hero.testimonial.nav")} ${((activeIndex + TESTIMONIAL_KEYS.length - 1) % TESTIMONIAL_KEYS.length) + 1}`}
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="grid h-11 w-11 place-items-center rounded-full bg-[var(--ink)] text-[#e8edf5]"
          aria-label={`${t("hero.testimonial.nav")} ${(activeIndex + 1) % TESTIMONIAL_KEYS.length + 1}`}
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
