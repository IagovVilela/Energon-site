"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { HeroField } from "@/app/components/HeroField";
import { HeroMark } from "@/app/components/HeroMark";
import { Brush } from "@/app/components/Brush";
import { HeroProductMockup } from "./HeroProductMockup";
import type { HeroProject } from "@/lib/hero-projects";

interface HeroConfig {
  heroDescription?: string;
}

interface HeroSectionProps {
  config?: HeroConfig | null;
  projects?: HeroProject[];
}

export function HeroSection({ config, projects = [] }: HeroSectionProps) {
  const { t } = useLanguage();

  useEffect(() => {
    document.documentElement.dataset.motion = "ready";
  }, []);

  const lines = [t("hero.title.part1"), t("hero.title.part2"), t("hero.title.part3")];

  return (
    <section className="hero-sides relative overflow-x-clip overflow-y-visible">
      <HeroField />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[90rem] flex-col pb-10 pt-24 lg:block lg:h-svh lg:min-h-[40rem] lg:pb-0 lg:pt-0">
        <div className="relative min-h-[16rem] flex-1 md:min-h-[18rem] lg:absolute lg:inset-x-0 lg:top-[7.25rem] lg:bottom-[14.5rem] lg:min-h-0">
          <div className="absolute inset-0 grid place-items-center">
            <HeroMark />
          </div>
        </div>

        <div className="relative z-10 mx-5 mt-2 sm:mx-8 lg:contents">
          <h1 id="conteudo" className="headline-xl relative z-10 lg:absolute lg:bottom-[2.4rem] lg:left-[4.5rem] lg:max-w-[34rem]">
            {lines.map((line, index) => (
              <span key={line} className="mask-line overflow-hidden">
                <span
                  className={index === lines.length - 1 ? "mask-rise relative font-bold" : "mask-rise font-normal"}
                  style={{ animationDelay: `${0.2 + index * 0.1}s` }}
                >
                  {index === lines.length - 1 ? <Brush>{line}</Brush> : line}
                </span>
              </span>
            ))}
          </h1>

          <div className="copy-rise relative z-10 mt-5 max-w-[37.5rem] lg:absolute lg:bottom-[2.6rem] lg:right-[6.25rem] lg:mt-0 lg:w-[min(34rem,40vw)]">
            <p className="text-[clamp(1rem,0.95rem+0.2vw,1.125rem)] font-light leading-[1.5] text-[#0b1220]">
              {config?.heroDescription || t("hero.subtitle")}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <Link id="hero-quote" href="#contato" className="site-cta">
                {t("hero.cta")}
              </Link>
              <Link href="#portfolio" className="site-link">
                {t("hero.viewProjects")}
              </Link>
            </div>
          </div>
        </div>

        {projects.length > 0 && (
          <div className="relative z-10 mx-5 mb-6 sm:mx-8 lg:hidden">
            <HeroProductMockup projects={projects} />
          </div>
        )}
      </div>
    </section>
  );
}
