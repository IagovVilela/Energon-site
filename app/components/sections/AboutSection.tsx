"use client";

import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionTransition } from "@/app/components/animations/SectionTransition";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { Brush } from "@/app/components/Brush";
import { Check } from "lucide-react";

interface AboutConfig {
  aboutTitle?: string;
  aboutDescription?: string;
}

export function AboutSection({ config }: { config?: AboutConfig | null }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();

  const differentiators = [
    { title: t("diff.item1.title"), desc: t("diff.item1.desc") },
    { title: t("diff.item2.title"), desc: t("diff.item2.desc") },
    { title: t("diff.item3.title"), desc: t("diff.item3.desc") },
  ];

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
            initial={reduce ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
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
              {config?.aboutTitle ? (
                config.aboutTitle
              ) : (
                <>
                  {t("about.header.title")}{" "}
                  <Brush>{t("about.header.highlight")}</Brush>
                </>
              )}
            </h2>
            <p className="mt-6 max-w-xl text-[18px] font-light leading-[1.5] text-[var(--copy)]">
              {config?.aboutDescription || t("about.header.subtitle")}
            </p>
          </div>
        </div>

        <div className="mt-20 grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Image
              src="/brand/energon-e-halftone.webp"
              alt="Símbolo E da Energon em meio-tom"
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

            <div>
              <h3 className="mb-6 text-[28px] font-normal text-[var(--ink)] lg:text-[32px]">
                {t("diff.title")} {t("diff.highlight")}
              </h3>
              <div className="divide-y divide-[var(--ink)]/10 border-y border-[var(--ink)]/10">
                {differentiators.map((item) => (
                  <div key={item.title} className="grid gap-2 py-6">
                    <h4 className="text-[22px] font-medium text-[var(--ink)]">{item.title}</h4>
                    <p className="text-[17px] leading-[1.5] text-[var(--ink-soft)]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-[28px] font-normal text-[var(--ink)]">{t("about.cta.title")}</h3>
              <p className="mb-6 max-w-xl text-[17px] leading-[1.5] text-[var(--ink-soft)]">{t("about.cta.subtitle")}</p>
              <a href="#contato" className="site-cta">
                {t("about.cta.button")}
              </a>
            </div>
          </div>
        </div>
      </SectionShell>
    </SectionTransition>
  );
}
