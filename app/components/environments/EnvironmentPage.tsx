"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { CinematicPage } from "@/app/components/animations/CinematicPage";
import { SiteNav } from "@/app/components/SiteNav";
import { SiteFooter } from "@/app/components/SiteFooter";
import { EnvironmentContact } from "@/app/components/environments/EnvironmentContact";
import { whatsappHref } from "@/lib/contact-links";
import { PROCESS_MARKS } from "@/app/components/environments/ProcessMarks";
import {
  pick,
  SEGMENT_ENVS,
  SERVICE_ENVS,
  type Environment,
} from "@/lib/environments";

const WHO = ["1", "2", "3", "4"] as const;

function kindLabel(kind: Environment["imageKind"], language: "pt" | "en") {
  if (kind === "screen") return language === "pt" ? "Tela do sistema" : "System screen";
  if (kind === "example") return language === "pt" ? "Página de exemplo" : "Example page";
  if (kind === "illustration") return language === "pt" ? "Ilustração" : "Illustration";
  return language === "pt" ? "Foto" : "Photo";
}

export function EnvironmentPage({ env }: { env: Environment }) {
  const { t, language } = useLanguage();
  const [openPoint, setOpenPoint] = useState(0);
  const [openWho, setOpenWho] = useState<string | null>("1");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const title = t(env.titleKey);
  const siblings = env.kind === "service"
    ? SERVICE_ENVS.filter((item) => item.slug !== env.slug)
    : SEGMENT_ENVS.filter((item) => item.slug !== env.slug);
  const point = env.points[openPoint] ?? env.points[0];

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
  }, [env.slug]);

  useEffect(() => {
    document.title = language === "en" ? `${title} | Energon` : env.metaTitle;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", language === "en" ? t(env.descKey) : env.metaDescription);
  }, [env.descKey, env.metaDescription, env.metaTitle, language, title]);

  useEffect(() => {
    const sources = [env.image, env.proof.image, env.recommended?.image, ...env.points.map((item) => item.image)].filter(
      (src): src is string => Boolean(src)
    );
    sources.forEach((src) => {
      const image = new window.Image();
      image.src = src;
      if (image.decode) image.decode().catch(() => undefined);
    });
  }, [env]);

  return (
    <CinematicPage>
      <main className="theme-agency light relative min-h-screen pb-28 md:pb-8" style={{ background: env.theme.page, color: env.theme.ink }}>
        <SiteNav />

        <section className="relative px-5 pb-28 pt-32 lg:px-8" style={{ background: env.theme.hero }}>
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-[15px] text-white/85">{pick(env.eyebrow, language)}</p>
              <h1 className="mt-4 font-display text-[clamp(2.6rem,8vw,5.4rem)] font-medium uppercase leading-[1.02] tracking-[-0.03em] text-white">
                {title.split(/\s+/).reduce<string[]>((lines, word) => {
                  const last = lines[lines.length - 1];
                  if (!last || `${last} ${word}`.length > 18) lines.push(word);
                  else lines[lines.length - 1] = `${last} ${word}`;
                  return lines;
                }, []).map((line) => (
                  <span key={line} className="env-title-mask">
                    <span>{line}</span>
                  </span>
                ))}
              </h1>
              <p className="mt-5 max-w-xl text-[18px] font-light leading-[1.5] text-[#e8edf5]">{pick(env.line, language)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center rounded-full px-5 text-[15px] font-medium text-white"
                  style={{ background: "#128C7E" }}
                >
                  WhatsApp
                </a>
                <a href="#como-funciona" className="inline-flex h-12 items-center rounded-full bg-white px-5 text-[15px] font-medium text-[#0b1220]">
                  {language === "pt" ? "Ver como funciona" : "See how it works"}
                </a>
              </div>
            </div>
            <figure className="overflow-hidden rounded-[28px]" style={{ background: env.theme.frame }}>
              <div style={{ aspectRatio: env.aspect }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={env.image}
                  alt={pick(env.imageAlt, language)}
                  width={env.aspect === "16 / 10" ? 1600 : 1280}
                  height={env.aspect === "16 / 10" ? 1000 : 960}
                  className="h-full w-full object-cover object-center"
                  fetchPriority="high"
                />
              </div>
              <figcaption className="px-4 py-3 text-[13px] text-white/80">{kindLabel(env.imageKind, language)}</figcaption>
            </figure>
          </div>

          <div className="relative z-10 mx-auto -mb-16 mt-10 max-w-[1200px] rounded-[28px] p-5 shadow-[0_24px_48px_-28px_rgba(11,18,32,0.45)] lg:p-7" style={{ background: env.theme.surface }}>
            <p className="text-[15px]" style={{ color: env.theme.muted }}>
              {language === "pt" ? "O que costuma travar" : "What usually gets in the way"}
            </p>
            <ul className="mt-4 grid gap-3 md:grid-cols-3">
              {env.pains.map((pain) => (
                <li key={pain.pt} className="rounded-[18px] px-4 py-4 text-[16px] font-light leading-[1.45]" style={{ background: env.theme.page, color: env.theme.ink }}>
                  {pick(pain, language)}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {env.kind === "segment" && env.recommended ? (
          <section className="mx-auto max-w-[1200px] px-5 pb-6 pt-24 lg:px-8">
            <a href={env.recommended.href} className="grid gap-5 rounded-[24px] p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:items-center" style={{ background: env.theme.surface }}>
              <span>
                <span className="block text-[14px]" style={{ color: env.theme.muted }}>
                  {language === "pt" ? "Serviço recomendado" : "Recommended service"}
                </span>
                <span className="mt-1 block text-[28px] font-medium">{t(env.recommended.titleKey)}</span>
                <span className="mt-1 block text-[16px] font-light" style={{ color: env.theme.muted }}>{t(env.recommended.lineKey)}</span>
                <span className="mt-2 block text-[15px] font-medium" style={{ color: env.theme.accent }}>{t("house.open")}</span>
                <span className="mt-2 block text-[13px]" style={{ color: env.theme.accent }}>{t("house.signature")}</span>
              </span>
              <span className="relative block aspect-[4/3] overflow-hidden rounded-[18px]" style={{ background: env.theme.frame }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={env.recommended.image}
                  alt={pick(env.recommended.imageAlt, language)}
                  className="h-full w-full object-cover object-center"
                />
              </span>
            </a>
          </section>
        ) : null}

        <section id="como-funciona" className="mx-auto grid max-w-[1200px] scroll-mt-28 items-start gap-8 px-5 py-16 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">
              {language === "pt" ? "Como funciona" : "How it works"}
            </h2>
            <div className="mt-8 grid gap-3">
              {env.points.map((item, index) => {
                const open = index === openPoint;
                return (
                  <div key={item.title.pt} className="rounded-[18px]" style={{ background: env.theme.surface }}>
                    <button
                      type="button"
                      className="flex min-h-14 w-full items-center justify-between gap-4 px-5 text-left"
                      aria-expanded={open}
                      onClick={() => setOpenPoint(index)}
                    >
                      <span className="text-[18px]">{pick(item.title, language)}</span>
                      <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open ? <p className="px-5 pb-4 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{pick(item.body, language)}</p> : null}
                  </div>
                );
              })}
            </div>
          </div>
          <figure className="overflow-hidden rounded-[24px]" style={{ background: env.theme.frame, aspectRatio: env.aspect }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={point?.image ?? env.image} alt={point ? pick(point.title, language) : pick(env.imageAlt, language)} className="h-full w-full object-cover object-center" />
          </figure>
        </section>

        {env.uses.length > 0 ? (
          <section className="mx-auto max-w-[1200px] px-5 py-8 lg:px-8">
            <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">
              {language === "pt" ? "Onde entra" : "Where it fits"}
            </h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-2">
              {env.uses.map((item, index) => (
                <li key={item.title.pt} className="rounded-[22px] p-6" style={{ background: env.theme.surface }}>
                  <p className="text-[14px]" style={{ color: env.theme.accent }}>{String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-2 text-[22px] font-medium">{pick(item.title, language)}</h3>
                  <p className="mt-2 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{pick(item.body, language)}</p>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        <section className="mx-auto max-w-[1200px] px-5 py-16 lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">
            {language === "pt" ? "Como trabalhamos" : "How we work"}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {env.process.map((step, index) => {
              const Mark = PROCESS_MARKS[index] ?? PROCESS_MARKS[0];
              return (
                <article key={step.title.pt} tabIndex={0} className="env-process-card rounded-[22px] p-6 outline-none" style={{ background: env.theme.surface }}>
                  <span className={`mb-4 grid h-16 w-16 place-items-center rounded-[18px] bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] ${index % 2 === 0 ? "" : "rotate-6"}`} aria-hidden>
                    <Mark className={`h-9 w-9 ${index % 2 === 0 ? "" : "-rotate-6"}`} />
                  </span>
                  <h3 className="text-[20px] font-medium">{pick(step.title, language)}</h3>
                  <p className="env-process-desc mt-2 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{pick(step.body, language)}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-8 lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">
            {language === "pt" ? "Prova real" : "Real proof"}
          </h2>
          <figure className="mt-8 overflow-hidden rounded-[28px]" style={{ background: env.theme.frame }}>
            <div style={{ aspectRatio: env.aspect }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={env.proof.image} alt={pick(env.proof.label, language)} className="h-full w-full object-cover object-center" />
            </div>
            <figcaption className="px-5 py-4 text-[15px]" style={{ background: env.theme.surface, color: env.theme.muted }}>
              {kindLabel(env.proof.kind, language)} · {pick(env.proof.label, language)}
            </figcaption>
          </figure>
        </section>

        <section className="mx-auto grid max-w-[1200px] items-start gap-8 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/energon/fotos/iago.jpg" alt="Iago Vilela" width={720} height={900} className="aspect-[4/5] w-full rounded-[28px] object-cover" />
            <figcaption className="mt-3 text-[15px]" style={{ color: env.theme.muted }}>Iago Vilela</figcaption>
          </figure>
          <div>
            <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">
              {language === "pt" ? "Quem faz" : "Who builds it"}
            </h2>
            <p className="mt-4 max-w-xl text-[17px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>
              {language === "pt"
                ? "Eu construo o sistema e acompanho a entrega, direto com você."
                : "I build the system and follow the delivery, directly with you."}
            </p>
            <div className="mt-6 grid gap-3">
              {WHO.map((key) => {
                const open = openWho === key;
                return (
                  <div key={key} className="rounded-[18px]" style={{ background: env.theme.surface }}>
                    <button type="button" className="flex min-h-14 w-full items-center justify-between gap-4 px-5 text-left" aria-expanded={open} onClick={() => setOpenWho(open ? null : key)}>
                      <span>{t(`diff.item${key}.title`)}</span>
                      <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                    </button>
                    {open ? <p className="px-5 pb-4 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{t(`diff.item${key}.desc`)}</p> : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="contato" className="mx-auto max-w-[1200px] scroll-mt-28 px-5 py-12 lg:px-8">
          <h2 className="mb-8 font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">
            {language === "pt" ? "Contato" : "Contact"}
          </h2>
          <EnvironmentContact subject={title} accent={env.theme.accent} surface={env.theme.surface} ink={env.theme.ink} muted={env.theme.muted} />
        </section>

        <section className="mx-auto max-w-[48rem] px-5 py-12 lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">
            {language === "pt" ? "Perguntas deste ambiente" : "Questions about this page"}
          </h2>
          <div className="mt-8 grid gap-3">
            {env.faqs.map((item, index) => {
              const open = openFaq === index;
              return (
                <div key={item.q.pt} className="rounded-[18px]" style={{ background: env.theme.surface }}>
                  <button type="button" className="flex min-h-14 w-full items-center justify-between gap-4 px-5 text-left" aria-expanded={open} onClick={() => setOpenFaq(open ? null : index)}>
                    <span>{pick(item.q, language)}</span>
                    <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open ? <p className="px-5 pb-4 text-[16px] font-light leading-[1.5]" style={{ color: env.theme.muted }}>{pick(item.a, language)}</p> : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 py-16 text-center lg:px-8">
          <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-none">{t("cta.main.button")}</h2>
          <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 items-center rounded-full px-5 text-[15px] font-medium text-white" style={{ background: "#128C7E" }}>
            WhatsApp (12) 98700-2929
          </a>
        </section>

        <section className="mx-auto max-w-[1200px] px-5 pb-16 lg:px-8">
          <h2 className="text-[22px] font-medium">
            {env.kind === "service"
              ? language === "pt" ? "Outros serviços" : "Other services"
              : language === "pt" ? "Outros segmentos" : "Other segments"}
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {siblings.map((item) => (
              <li key={item.slug}>
                <Link href={item.kind === "service" ? `/servicos/${item.slug}` : `/segmentos/${item.slug}`} className="block rounded-[18px] px-5 py-4" style={{ background: env.theme.surface }}>
                  <span className="block text-[18px] font-medium">{t(item.titleKey)}</span>
                  <span className="mt-1 block text-[15px] font-light" style={{ color: env.theme.muted }}>{t(item.shortKey)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <SiteFooter />
      </main>
    </CinematicPage>
  );
}
