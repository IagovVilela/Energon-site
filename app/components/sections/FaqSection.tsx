"use client";

import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionShell } from "@/app/components/layout/SectionShell";

const QUESTIONS = ["1", "2", "3", "4", "5", "6"] as const;

export function FaqSection() {
  const { t } = useLanguage();
  const [open, setOpen] = useState<string | null>("1");
  const [shown, setShown] = useState<string | null>("1");
  const timer = useRef(0);

  const choose = (key: string) => {
    window.clearTimeout(timer.current);
    if (open === key) {
      setOpen(null);
      setShown(null);
      return;
    }
    setOpen(key);
    setShown(null);
    timer.current = window.setTimeout(() => setShown(key), 460);
  };

  return (
    <SectionShell id="faq" labelledBy="faq-heading">
      <div className="mb-10 lg:mb-14">
        <p className="editorial-label mb-4">{t("faq.eyebrow")}</p>
        <h2 id="faq-heading" className="headline-lg">
          {t("faq.title")}
        </h2>
      </div>
      <div className="mx-auto flex max-w-[56rem] flex-col gap-3">
        {QUESTIONS.map((key) => {
          const expanded = shown === key;
          const pressed = open === key;
          return (
            <div key={key} className={`rounded-[22px] px-5 py-2 ${pressed ? "bg-[#e3edfb]" : "bg-white"}`}>
              <button
                type="button"
                className="flex min-h-14 w-full items-center justify-between gap-4 text-left"
                aria-expanded={pressed}
                onClick={() => choose(key)}
              >
                <span className={`text-[18px] ${pressed ? "text-[#2563eb]" : "text-[var(--ink)]"}`}>{t(`faq.q${key}`)}</span>
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors duration-[250ms] ${pressed ? "bg-white text-[#2563eb]" : "bg-[#eef3fa] text-[var(--ink)]"}`}>
                  <ChevronDown className={`h-5 w-5 transition-transform duration-[450ms] ${pressed ? "rotate-180" : ""}`} strokeWidth={1.6} />
                </span>
              </button>
              <div className={`grid transition-[grid-template-rows] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                <div className="min-h-0 overflow-hidden">
                  <p className={`pb-4 text-[16px] font-light leading-[1.5] text-[var(--copy)] transition-opacity duration-200 ${expanded ? "opacity-100" : "opacity-0"}`}>{t(`faq.a${key}`)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </SectionShell>
  );
}
