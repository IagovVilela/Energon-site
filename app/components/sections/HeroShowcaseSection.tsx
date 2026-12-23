"use client";

import Link from "next/link";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionHeader, SectionShell } from "@/app/components/layout/SectionShell";
import { HeroProductMockup } from "./HeroProductMockup";
import type { HeroProject } from "@/lib/hero-projects";

export function HeroShowcaseSection({ projects = [] }: { projects?: HeroProject[] }) {
  const { t } = useLanguage();

  if (projects.length === 0) return null;

  return (
    <SectionShell id="destaques" tone="muted" labelledBy="destaques-heading" className="lg:hidden">
      <SectionHeader
        label={t("hero.showcase.label")}
        title={<span id="destaques-heading">{t("hero.showcase.title")}</span>}
        subtitle={t("hero.showcase.subtitle")}
      />

      <div className="mx-auto max-w-2xl rounded-[28px] bg-white p-4">
        <HeroProductMockup projects={projects} />
      </div>

      <div className="mt-10 flex justify-center">
        <Link href="#portfolio" className="site-link">
          {t("hero.viewProjects")}
        </Link>
      </div>
    </SectionShell>
  );
}
