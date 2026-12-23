"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { getHeroProjectSlides, type HeroProject } from "@/lib/hero-projects";
import { cn } from "@/lib/utils";

const AUTO_PLAY_MS = 4500;

function SlideImage({ src, alt }: { src: string; alt: string }) {
  const isRemote = src.startsWith("http");

  if (isRemote) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover object-top"
        sizes="(max-width: 768px) 100vw, 980px"
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover object-top" />
  );
}

export function HeroProductMockup({
  projects,
}: {
  projects: HeroProject[];
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const slides = getHeroProjectSlides(projects);
  const [index, setIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const goToSlide = useCallback((i: number) => {
    setIndex(i);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, AUTO_PLAY_MS);
    return () => clearInterval(timer);
  }, [slides.length, prefersReducedMotion, index]);

  const active = slides[index];

  return (
    <div className="relative w-full max-w-4xl mx-auto min-w-0">
      <div className="relative overflow-hidden rounded-[28px] bg-canvas aspect-[16/10]">
        <AnimatePresence mode="wait">
          {active ? (
            <motion.div
              key={active.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <SlideImage src={active.imageUrl} alt={active.title} />
            </motion.div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-[17px] text-[var(--ink-soft)]">{t("hero.visual.label")}</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {slides.length > 1 && (
        <div
          className="mt-5 flex justify-center gap-[7px]"
          role="tablist"
          aria-label={t("hero.carousel.nav")}
        >
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              onClick={() => goToSlide(i)}
              className={cn(
                "h-2 w-2 rounded-full transition-colors",
                i === index ? "bg-[var(--ink)]" : "bg-[var(--ink)]/30 hover:bg-[var(--ink)]/50"
              )}
              aria-label={slide.title}
              aria-selected={i === index}
            />
          ))}
        </div>
      )}
    </div>
  );
}
