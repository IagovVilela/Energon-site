"use client";

import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionTransition } from "@/app/components/animations/SectionTransition";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { Brush } from "@/app/components/Brush";
import { Check } from "lucide-react";
import { WhyServicesSection } from "@/app/components/sections/WhyServicesSection";

interface AboutConfig {
  aboutTitle?: string;
  aboutDescription?: string;
}

export function AboutSection({ config }: { config?: AboutConfig | null }) {
  const { t, language } = useLanguage();
  const reduce = useReducedMotion();

  const whatYouGet = [
    t("about.whatYouGet.item1"),
    t("about.whatYouGet.item2"),
    t("about.whatYouGet.item3"),
    t("about.whatYouGet.item4"),
    t("about.whatYouGet.item5"),
    t("about.whatYouGet.item6"),
  ];

  return (
    <SectionTransition variant="none">
      <SectionShell id="sobre" tone="default" labelledBy="sobre-heading">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.figure
            className="relative z-0 min-w-0 overflow-hidden lg:col-span-5"
            initial={false}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-[40px] shadow-[0_24px_50px_-32px_rgba(37,99,235,0.35)]">
              <Image
                src="/images/energon/fotos/iago.jpg"
                alt="Iago Vilela"
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 32vw, 90vw"
              />
            </div>
            <figcaption className="mt-4 text-[14px] text-[var(--ink-soft)]">{t("about.brand.tagline")}</figcaption>
          </motion.figure>
          <div className="relative z-10 min-w-0 lg:col-span-7">
            <h2 id="sobre-heading" className="headline-lg max-w-[16ch] sm:max-w-none">
              {language !== "en" && config?.aboutTitle ? (
                config.aboutTitle
              ) : (
                <>
                  {t("about.header.title")}{" "}
                  <Brush>{t("about.header.highlight")}</Brush>
                </>
              )}
            </h2>
            <p className="mt-6 max-w-xl text-[18px] font-light leading-[1.5] text-[var(--copy)]">
              {language === "en" ? t("about.header.subtitle") : (config?.aboutDescription || t("about.header.subtitle"))}
            </p>
          </div>
        </div>

        <div className="mt-20 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Image
              src="/brand/energon-e-halftone.webp"
              alt={t("brand.markHalftoneAlt")}
              width={1600}
              height={1600}
              className="h-auto w-full max-w-[22rem] object-contain"
            />
            <p className="mt-4 text-[14px] text-[var(--ink-soft)]">{t("about.brand.since")}</p>
          </div>
          <div className="space-y-16 lg:col-span-7">
            <div>
              <h3 className="mb-6 text-[28px] font-normal text-[var(--ink)] lg:text-[32px]">{t("about.whatYouGet.title")}</h3>
              <ul className="divide-y divide-[var(--ink)]/10 border-y border-[var(--ink)]/10">
                {whatYouGet.map((item) => (
                  <li key={item} className="flex items-start gap-3 py-4 text-[17px] leading-[1.5] text-[var(--copy)]">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-[#2563eb]" strokeWidth={1.75} aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-20">
          <WhyServicesSection />
        </div>
      </SectionShell>
    </SectionTransition>
  );
}
