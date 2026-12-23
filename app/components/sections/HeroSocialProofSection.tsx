"use client";

import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";
import { HeroTrustBar } from "./HeroTrustBar";

export function HeroSocialProofSection() {
  const { t } = useLanguage();

  return (
    <SectionShell id="prova-social" tone="default" labelledBy="prova-social-heading">
      <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
        <h2 id="prova-social-heading" className="headline-lg lg:col-span-5">
          {t("hero.socialProof.label")}
        </h2>
        <div className="lg:col-span-7">
          <HeroTrustBar />
        </div>
      </div>
    </SectionShell>
  );
}
