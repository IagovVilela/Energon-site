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
      <section id="fechamento" className="close-stage relative z-10 flex min-h-[70svh] items-center overflow-hidden py-16 md:py-24">
        <CloseField />
        <div className="container relative z-10 max-w-[920px] text-center">
          <h2 className="headline-xl mx-auto max-w-[14ch] uppercase text-[var(--ink)] sm:max-w-none">
            {title.lead}
            {title.tail ? (
              <>
                {" "}
                <span className="bg-[linear-gradient(135deg,#22d3ee,#2563eb_50%,#7c3aed)] bg-clip-text font-bold text-transparent">{title.tail}</span>
              </>
            ) : null}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[18px] font-light leading-[1.5] text-[var(--copy)]">
            {t("cta.main.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="#contato" className="site-cta">
              {t("cta.main.button")}
            </Link>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="site-link"
              style={{ background: "var(--page)" }}
            >
              {t("cta.whatsapp")}
            </a>
          </div>
        </div>
      </section>
    </SectionTransition>
  );
}
