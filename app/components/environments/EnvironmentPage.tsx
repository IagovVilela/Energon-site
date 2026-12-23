"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { CinematicPage } from "@/app/components/animations/CinematicPage";
import { SiteNav } from "@/app/components/SiteNav";
import { SiteFooter } from "@/app/components/SiteFooter";
import type { Environment } from "@/lib/environments";

const STEPS = ["1", "2", "3", "4"] as const;
const QUESTIONS = ["1", "2", "3", "4", "5", "6"] as const;

export function EnvironmentPage({ env }: { env: Environment }) {
  const { t } = useLanguage();
  const [openPoint, setOpenPoint] = useState(0);
  const [openFaq, setOpenFaq] = useState<string | null>("1");
  const darkHero = env.theme.hero === "#1d1a17";

  return (
    <CinematicPage>
      <main className="theme-agency light relative min-h-screen" style={{ background: env.theme.page, color: env.theme.ink }}>
        <SiteNav />
        <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 pb-16 pt-32 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-[14px]" style={{ color: env.theme.accent }}>{t("house.signature")}</p>
            <h1 className="mt-4 font-display text-[clamp(2.8rem,6vw,5.2rem)] font-medium uppercase leading-[0.9] tracking-[-0.03em]">
              {t(env.titleKey)}
            </h1>
            <p className="mt-5 max-w-xl text-[18px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>
              {t(env.descKey)}
            </p>
            <Link href="/#contato" className="site-cta mt-8 inline-flex">
              {t("hero.cta")}
            </Link>
          </div>
          <div className="overflow-hidden rounded-[28px]" style={{ background: env.theme.hero }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={env.image} alt={t(env.titleKey)} className="aspect-[4/3] w-full object-contain object-center" />
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-12 lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">{t("bridge.pains.label")}</h2>
          <ul className="mt-8 grid gap-3">
            {env.pains.map((pain) => (
              <li key={pain} className="rounded-[18px] px-5 py-4 text-[17px] font-light" style={{ background: env.theme.surface }}>
                {pain}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto grid max-w-[1200px] items-start gap-8 px-5 py-12 lg:grid-cols-2 lg:px-8">
          <div className="grid gap-3">
            {env.points.map((point, index) => {
              const open = index === openPoint;
              return (
                <div key={point.title} className="rounded-[18px]" style={{ background: env.theme.surface }}>
                  <button
                    type="button"
                    className="flex min-h-14 w-full items-center justify-between gap-4 px-5 text-left"
                    aria-expanded={open}
                    onClick={() => setOpenPoint(index)}
                  >
                    <span className="text-[18px]">{point.title}</span>
                    <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open ? <p className="px-5 pb-4 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{point.body}</p> : null}
                </div>
              );
            })}
          </div>
          <div className="overflow-hidden rounded-[24px]" style={{ background: env.theme.surface }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={env.points[openPoint]?.image ?? env.image} alt="" className="aspect-[4/3] w-full object-contain object-center" />
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-12 lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">{t("process.title.prefix")} {t("process.title.highlight")}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {STEPS.map((step) => (
              <article
                key={step}
                className="rounded-[22px] p-6 transition-transform duration-300 hover:-translate-y-1"
                style={{ background: env.theme.surface }}
              >
                <h3 className="text-[20px] font-medium">{t(`process.step${step}.title`)}</h3>
                <p className="mt-2 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{t(`process.step${step}.desc`)}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[48rem] px-5 py-12 lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">{t("faq.title")}</h2>
          <div className="mt-8 grid gap-3">
            {QUESTIONS.map((key) => {
              const open = openFaq === key;
              return (
                <div key={key} className="rounded-[18px]" style={{ background: env.theme.surface }}>
                  <button
                    type="button"
                    className="flex min-h-14 w-full items-center justify-between gap-4 px-5 text-left"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : key)}
                  >
                    <span>{t(`faq.q${key}`)}</span>
                    <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open ? <p className="px-5 pb-4 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{t(`faq.a${key}`)}</p> : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-16 text-center lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">{t("cta.main.button")}</h2>
          <Link href="/#contato" className="site-cta mt-6 inline-flex">{t("hero.cta")}</Link>
          <p className="mt-4 text-[15px]" style={{ color: darkHero ? env.theme.muted : env.theme.muted }}>(12) 98700-2929</p>
        </section>

        <SiteFooter />
      </main>
    </CinematicPage>
  );
}
