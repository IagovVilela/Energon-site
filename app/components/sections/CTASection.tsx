"use client";

import Link from "next/link";
import { whatsappHref } from "@/lib/contact-links";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { CloseField } from "@/app/components/CloseField";
import { SectionTransition } from "@/app/components/animations/SectionTransition";

function splitCloseTitle(title: string) {
  const parts = title.trim().split(/\s+/);
  if (parts.length < 3) return { lead: title, tail: "" };
  return {
    lead: parts.slice(0, -2).join(" "),
    tail: parts.slice(-2).join(" "),
  };
}

export function CTASection() {
  const { t } = useLanguage();
  const title = splitCloseTitle(t("cta.main.title"));

  return (
    <SectionTransition variant="none">
      <section id="fechamento" className="close-stage relative flex min-h-[70svh] items-center py-16 md:py-24">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <CloseField />
        </div>
        <div className="container relative z-10 max-w-[920px] text-center">
          <h2 className="headline-xl mx-auto flex max-w-[16ch] flex-wrap items-baseline justify-center gap-x-[0.35em] uppercase text-[var(--ink)] sm:max-w-none">
            <span>{title.lead}</span>
            {title.tail ? (
              <span className="bg-[linear-gradient(135deg,#22d3ee,#2563eb_50%,#7c3aed)] bg-clip-text font-bold text-transparent">{title.tail}</span>
            ) : null}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[18px] font-light leading-[1.5] text-[var(--copy)]">
            {t("cta.main.subtitle")}
          </p>
          <div className="mt-8 flex w-full max-w-full flex-col items-stretch justify-center gap-3 px-1 sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="#contato" className="site-cta w-full sm:w-auto">
              {t("cta.main.button")}
            </Link>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="site-link w-full bg-[#f5f8fc] sm:w-auto"
            >
              {t("cta.whatsapp")}
            </a>
          </div>
        </div>
      </section>
    </SectionTransition>
  );
}
