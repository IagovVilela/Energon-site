"use client";

import Image from "next/image";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { useBrandJourney } from "@/app/components/brand/BrandJourneyContext";

export function AboutBrandPanel() {
  const { t } = useLanguage();
  const { endRef } = useBrandJourney();

  return (
    <div ref={endRef} className="relative">
      <Image
        src="/brand/energon-e-halftone.webp"
        alt="Símbolo E da Energon em meio-tom"
        width={1600}
        height={1600}
        className="h-auto w-full max-w-[26rem] object-contain"
      />
      <p className="mt-2 text-[32px] font-normal tracking-tight text-[var(--ink)]">Energon</p>
      <p className="mt-3 max-w-xs text-[17px] font-light leading-[1.5] text-[var(--ink-soft)]">{t("about.brand.tagline")}</p>
      <p className="mt-4 text-[14px] text-[var(--ink-soft)]">{t("about.brand.since")}</p>
    </div>
  );
}
