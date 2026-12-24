"use client";

import { useLayoutEffect, useRef } from "react";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { Github, Linkedin, Instagram } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { siteConfig } from "@/app/config/site";
import { publicSocialUrl, whatsappHref } from "@/lib/contact-links";
import { HOUSE_SERVICES, SEGMENT_HREF, SERVICE_HREF } from "@/lib/environments";

interface SiteFooterProps {
  config?: {
    githubUrl?: string | null;
    linkedinUrl?: string | null;
    instagramUrl?: string | null;
    email?: string;
  } | null;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pageAtEnd() {
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  return window.scrollY >= max - 8;
}

function markRise(mark: HTMLElement) {
  if (reducedMotion() || pageAtEnd()) return 1;
  const rect = mark.getBoundingClientRect();
  const view = window.innerHeight;
  if (rect.bottom <= 0) return 1;
  if (rect.top >= view) return 0;
  return Math.min(1, Math.max(0, (view - rect.top) / Math.max(1, rect.height)));
}

function syncDockClearance(mark: HTMLElement) {
  const rect = mark.getBoundingClientRect();
  const inView = rect.bottom > 0 && rect.top < window.innerHeight;
  document.documentElement.dataset.footerMark = inView ? "in" : "";
}

function paintRise(
  rise: number,
  arc: HTMLDivElement | null,
  word: HTMLParagraphElement | null,
) {
  const hidden = 1 - rise;
  if (arc) {
    arc.style.transform = `translateY(${hidden * 62}%)`;
    arc.style.opacity = String(0.18 + rise * 0.82);
  }
  if (word) {
    word.style.transform = `translateY(${hidden * 112}%)`;
    word.style.backgroundPosition = `${hidden * 42}% 50%`;
  }
}

export function SiteFooter({ config }: SiteFooterProps) {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  const markRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const riseRef = useRef(1);

  const email = config?.email || siteConfig.personal.email;

  const socials = [
    { href: publicSocialUrl(config?.githubUrl, siteConfig.personal.social.github), icon: Github, label: "GitHub" },
    { href: config?.linkedinUrl || siteConfig.personal.social.linkedin, icon: Linkedin, label: "LinkedIn" },
    { href: publicSocialUrl(config?.instagramUrl, siteConfig.personal.social.instagram), icon: Instagram, label: "Instagram" },
  ].filter((s) => s.href);

  const syncRise = () => {
    const mark = markRef.current;
    if (!mark) return;
    syncDockClearance(mark);
    const next = markRise(mark);
    if (Math.abs(riseRef.current - next) < 0.0015) return;
    riseRef.current = next;
    paintRise(next, arcRef.current, wordRef.current);
  };

  useLayoutEffect(() => {
    riseRef.current = -1;
    syncRise();
    return () => {
      delete document.documentElement.dataset.footerMark;
    };
  }, []);

  useScrollClock(() => {
    syncRise();
  });

  return (
    <footer className="relative -mt-px overflow-hidden bg-[#0b1220] pb-[calc(7rem+env(safe-area-inset-bottom,0px))] text-[#e8edf5] md:pb-0">
      <div className="container relative z-10 max-w-[1440px] py-14 pb-8 sm:py-16 lg:pr-24 lg:pb-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <p className="mb-3 text-[22px] font-medium tracking-tight">Energon</p>
            <p className="max-w-xs text-[15px] font-light leading-relaxed text-[#94a7c4]">{t("footer.tagline")}</p>
          </div>

          <div>
            <p className="mb-4 text-[14px] text-[#94a7c4]">{t("nav.services")}</p>
            <nav className="flex flex-col gap-2 text-[15px]">
              {HOUSE_SERVICES.map((item) => (
                <a key={item.key} href={SERVICE_HREF[item.key]} className="w-fit hover:underline">{t(item.title)}</a>
              ))}
            </nav>
          </div>

          <div>
            <p className="mb-4 text-[14px] text-[#94a7c4]">{t("nav.segments")}</p>
            <nav className="flex flex-col gap-2 text-[15px]">
              <a href={SEGMENT_HREF.barber} className="w-fit hover:underline">{t("segments.barber.title")}</a>
              <a href={SEGMENT_HREF.clinic} className="w-fit hover:underline">{t("segments.clinic.title")}</a>
              <a href={SEGMENT_HREF.law} className="w-fit hover:underline">{t("segments.law.title")}</a>
              <a href={SEGMENT_HREF.shop} className="w-fit hover:underline">{t("segments.shop.title")}</a>
              <a href={SEGMENT_HREF.provider} className="w-fit hover:underline">{t("segments.provider.title")}</a>
            </nav>
          </div>

          <div>
            <p className="mb-4 text-[14px] text-[#94a7c4]">{t("nav.portfolio")}</p>
            <nav className="flex flex-col gap-2 text-[15px]">
              <a href="/#portfolio" className="w-fit hover:underline">{t("nav.portfolio")}</a>
              <a href="/#processo" className="w-fit hover:underline">{t("nav.process")}</a>
              <a href="/#faq" className="w-fit hover:underline">{t("faq.title")}</a>
            </nav>
          </div>

          <div>
            <p className="mb-4 text-[14px] text-[#94a7c4]">{t("nav.contact")}</p>
            <a href={`mailto:${email}`} className="mb-2 block text-[15px] hover:underline">
              {email}
            </a>
            <a href={whatsappHref()} className="mb-4 block text-[15px] hover:underline">
              {siteConfig.personal.phone}
            </a>
            <div className="flex gap-3">
              {socials.map(({ href, icon: Icon, label }) => (
                <a
                  key={label}
                  href={href!}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid h-11 w-11 place-items-center rounded-full bg-white text-[var(--ink)]"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-5 border-t border-white/10 pt-6 text-[14px] text-[#94a7c4] sm:flex-row sm:items-center">
          <p className="flex flex-wrap gap-x-2 leading-relaxed">
            <span>© {year}</span>
            <span>Energon.</span>
            <span>{t("footer.rights")}</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <a href="#conteudo" className="inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 text-[var(--ink)]">
              {t("footer.top")}
            </a>
          </div>
        </div>
      </div>

      <div className="relative z-10">
        <div
          ref={arcRef}
          className="footer-arc pointer-events-none absolute inset-x-[-6%] bottom-[-18%] top-[-28%]"
          style={{
            transform: "translateY(0%)",
            opacity: 1,
          }}
          aria-hidden
        />
        <div ref={markRef} className="footer-mark-mask relative z-10 mb-0 overflow-hidden px-[3vw] pt-4">
          <p
            ref={wordRef}
            className="footer-wordmark relative z-10 w-full text-center font-display text-[clamp(3.6rem,18.6vw,14.5rem)] font-medium leading-[0.86] tracking-tight lg:text-[clamp(8.4rem,21vw,14.5rem)]"
            style={{ transform: "translateY(0%)", backgroundPosition: "0% 50%" }}
          >
            energon
          </p>
        </div>
      </div>
    </footer>
  );
}
