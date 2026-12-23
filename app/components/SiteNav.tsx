"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { siteConfig } from "@/app/config/site";
import { whatsappHref as buildWhatsappHref } from "@/lib/contact-links";
import { cn } from "@/lib/utils";
import { HOUSE_SHOTS } from "@/lib/energon-shots";
import { SERVICE_HREF } from "@/lib/environments";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";

const leftLinks = [
  { href: "#sobre", key: "nav.about" },
  { href: "#produtos", key: "nav.services" },
  { href: "#portfolio", key: "nav.portfolio" },
] as const;

const rightLinks = [
  { href: "#processo", key: "nav.process" },
  { href: "#contato", key: "nav.contact" },
] as const;

const navLinks = [...leftLinks, ...rightLinks];

const menuServices = [
  { href: SERVICE_HREF.barber, key: "barber", title: "house.barber.title", desc: "house.barber.short" },
  { href: SERVICE_HREF.clinic, key: "clinic", title: "house.clinic.title", desc: "house.clinic.short" },
  { href: SERVICE_HREF.pages, key: "pages", title: "house.pages.title", desc: "house.pages.short" },
  { href: SERVICE_HREF.learn, key: "learn", title: "house.learn.title", desc: "house.learn.short" },
  { href: SERVICE_HREF.custom, key: "custom", title: "house.custom.title", desc: "house.custom.short" },
] as const;

function surfaceIsDark() {
  const stack = document.elementsFromPoint(window.innerWidth / 2, 46);
  for (const node of stack) {
    if (!(node instanceof HTMLElement)) continue;
    if (node.closest("header") || node.closest("[data-scroll-progress]")) continue;
    let current: HTMLElement | null = node;
    while (current) {
      const background = getComputedStyle(current).backgroundColor;
      const channels = background.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
      if (channels) {
        const alpha = channels[4] === undefined ? 1 : Number(channels[4]);
        if (alpha >= 0.45) {
          const luminance = (Number(channels[1]) * 299 + Number(channels[2]) * 587 + Number(channels[3]) * 114) / 1000;
          return luminance < 96;
        }
      }
      current = current.parentElement;
    }
  }
  return false;
}

export function SiteNav(_props: { previewImage?: string | null }) {
  const { t, language, setLanguage } = useLanguage();
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const homeHash = (hash: string) => (onHome ? hash : `/${hash}`);
  const [pastHero, setPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dark, setDark] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("");
  const [preview, setPreview] = useState(0);

  const lastY = useRef(0);
  useScrollClock((frame) => {
    const delta = frame.scroll - lastY.current;
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${frame.progress})`;
    setPastHero((current) => {
      const next = frame.scroll > window.innerHeight * 0.72;
      return current === next ? current : next;
    });
    setDark((current) => {
      const next = surfaceIsDark();
      return current === next ? current : next;
    });
    if (frame.scroll < 48) {
      setHidden(false);
    } else if (Math.abs(delta) >= 8) {
      const goingDown = frame.direction === 1 || (frame.direction === 0 && delta > 0);
      setHidden(goingDown && !mobileOpen && !menuOpen);
    }
    lastY.current = frame.scroll;
    let current = "";
    for (const link of navLinks) {
      const section = document.getElementById(link.href.slice(1));
      if (section && section.getBoundingClientRect().top < 180) current = link.href;
    }
    setActiveHref((href) => (href === current ? href : current));
  });

  useEffect(() => {
    menuServices.forEach((item) => {
      const image = new window.Image();
      image.src = HOUSE_SHOTS[item.key].desktop;
      if (image.decode) image.decode().catch(() => undefined);
    });
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openServices = () => {
    setMenuOpen((open) => {
      if (!open) setPreview(0);
      return true;
    });
  };

  const closeMobile = () => setMobileOpen(false);
  const phoneHref = `tel:${siteConfig.personal.phone.replace(/\D/g, "")}`;
  const whatsappHref = buildWhatsappHref();
  const glassDark = dark && !menuOpen && !mobileOpen;
  const ink = glassDark ? "text-[#e8edf5]" : "text-[var(--ink)]";

  const languageSwitch = (
    <div className={cn("flex items-center gap-1 text-[13px]", ink)}>
      <button
        type="button"
        onClick={() => setLanguage("pt")}
        className={cn(
          "inline-flex h-11 min-w-11 items-center justify-center",
          language === "pt" ? "font-medium" : "opacity-70"
        )}
        aria-pressed={language === "pt"}
      >
        PT
      </button>
      <span className="opacity-70">/</span>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={cn(
          "inline-flex h-11 min-w-11 items-center justify-center",
          language === "en" ? "font-medium" : "opacity-70"
        )}
        aria-pressed={language === "en"}
      >
        EN
      </button>
    </div>
  );

  const renderServiceList = () => (
    <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
      {menuServices.map((item, index) => (
        <a
          key={item.key}
          href={item.href}
          onMouseEnter={() => setPreview(index)}
          onFocus={() => setPreview(index)}
          onClick={() => {
            setMenuOpen(false);
            setMobileOpen(false);
          }}
          className={cn(
            "rounded-2xl px-4 py-3 transition-colors duration-150",
            preview === index ? "bg-white/75" : "hover:bg-white/50"
          )}
        >
          <span className="flex items-center justify-between gap-2 text-[18px] font-medium leading-[1.2] text-[var(--ink)] lg:text-[20px]">
            {t(item.title)}
            <ChevronRight className="h-4 w-4 shrink-0 text-[#2563eb]" strokeWidth={1.8} />
          </span>
          <span className="mt-1 block text-[14px] font-light leading-[1.45] text-[var(--ink-soft)]">{t(item.desc)}</span>
        </a>
      ))}
    </div>
  );

  const renderPreview = () => (
    <a href={menuServices[preview].href} className="block" onClick={() => { setMenuOpen(false); setMobileOpen(false); }}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-white/35">
        {menuServices.map((item, index) => {
          const selected = preview === index;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={item.key}
              src={HOUSE_SHOTS[item.key].desktop}
              alt={selected ? t(item.title) : ""}
              className="absolute inset-0 h-full w-full object-contain object-center"
              style={{
                opacity: selected ? 1 : 0,
                zIndex: selected ? 2 : 1,
                transition: reduce ? "none" : "opacity 140ms linear",
              }}
            />
          );
        })}
      </div>
      <div className="relative mt-4 h-[3.4rem]">
        {menuServices.map((item, index) => {
          const selected = preview === index;
          return (
            <div
              key={item.key}
              className="absolute inset-x-0 top-0"
              style={{
                opacity: selected ? 1 : 0,
                transition: reduce ? "none" : "opacity 140ms linear",
              }}
              aria-hidden={!selected}
            >
              <p className="text-[13px] text-[#2563eb]">{t("house.signature")}</p>
              <p className="mt-1 font-display text-[26px] font-medium leading-none text-[var(--ink)]">{t(item.title)}</p>
            </div>
          );
        })}
      </div>
    </a>
  );

  return (
    <>
      <div data-scroll-progress className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent" aria-hidden>
        <div ref={progressRef} className="h-full origin-left bg-[linear-gradient(90deg,#22d3ee,#2563eb_50%,#7c3aed)]" style={{ transform: "scaleX(0)" }} />
      </div>
      <header
        className={cn(
          "nav-shell fixed left-0 right-0 z-50 px-3 pt-4 sm:px-4",
          hidden && !menuOpen && !mobileOpen && "is-hidden"
        )}
      >
        <a href={onHome ? "#conteudo" : "/"} className="skip-link">
          {t("nav.skip")}
        </a>
        {menuOpen && (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-[rgba(11,18,32,0.28)] backdrop-blur-[8px]"
            aria-label={t("nav.menuClose")}
            onClick={() => setMenuOpen(false)}
          />
        )}
        <div
          className={cn(
            "nav-glass relative z-50 mx-auto max-w-[88.75rem] overflow-hidden",
            menuOpen && "is-open",
            glassDark && "is-dark"
          )}
          onMouseLeave={() => setMenuOpen(false)}
        >
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <Link href={onHome ? "#conteudo" : "/"} className={cn("flex shrink-0 items-center gap-2 text-[20px] font-medium tracking-tight lg:hidden", ink)} onClick={closeMobile}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-[15px] font-medium text-white">E</span>
              Energon
            </Link>

            <nav className="hidden items-center justify-start gap-1 lg:flex">
              {leftLinks.map((link) => (
                <a
                  key={link.href}
                  href={homeHash(link.href)}
                  onMouseEnter={() => (link.key === "nav.services" ? openServices() : setMenuOpen(false))}
                  onFocus={() => (link.key === "nav.services" ? openServices() : setMenuOpen(false))}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "nav-link inline-flex items-center gap-1 px-3 py-2 text-[15px] font-normal",
                    glassDark ? "text-[#e8edf5]" : "text-[var(--ink)]",
                    activeHref === link.href && (glassDark ? "bg-white/12" : "bg-white/55")
                  )}
                  aria-expanded={link.key === "nav.services" ? menuOpen : undefined}
                >
                  {t(link.key)}
                  {link.key === "nav.services" ? <ChevronRight className="h-3.5 w-3.5 text-[#2563eb]" strokeWidth={1.8} /> : null}
                </a>
              ))}
            </nav>

            <Link href={onHome ? "#conteudo" : "/"} className={cn("hidden items-center gap-2 text-[20px] font-medium tracking-tight lg:flex", ink)} onClick={closeMobile}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-[16px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">E</span>
              Energon
            </Link>

            <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
              <nav className="mr-1 hidden items-center gap-1 lg:flex">
                {rightLinks.map((link) => (
                  <a
                    key={link.href}
                    href={homeHash(link.href)}
                    onMouseEnter={() => setMenuOpen(false)}
                    onFocus={() => setMenuOpen(false)}
                    className={cn(
                      "nav-link px-3 py-2 text-[15px] font-normal",
                      glassDark ? "text-[#e8edf5]" : "text-[var(--ink)]",
                      activeHref === link.href && (glassDark ? "bg-white/12" : "bg-white/55")
                    )}
                  >
                    {t(link.key)}
                  </a>
                ))}
              </nav>
              <div className="hidden sm:block">{languageSwitch}</div>
              <Link href={homeHash("#contato")} className="site-cta nav-cta !h-10 !px-4 !text-[14px] lg:!ml-2 lg:!h-[2.875rem] lg:!px-5">
                {t("nav.cta")}
              </Link>
              <button
                type="button"
                className="inline-flex h-11 w-11 flex-col items-center justify-center gap-1.5 lg:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-expanded={mobileOpen}
                aria-label={t("nav.menu")}
              >
                <span className={cn("block h-0.5 w-5 transition-transform", glassDark ? "bg-[#e8edf5]" : "bg-[var(--ink)]", mobileOpen && "translate-y-[7px] rotate-45")} />
                <span className={cn("block h-0.5 w-5 transition-opacity", glassDark ? "bg-[#e8edf5]" : "bg-[var(--ink)]", mobileOpen && "opacity-0")} />
                <span className={cn("block h-0.5 w-5 transition-transform", glassDark ? "bg-[#e8edf5]" : "bg-[var(--ink)]", mobileOpen && "-translate-y-[7px] -rotate-45")} />
              </button>
            </div>
          </div>

          <div className={cn("nav-panel hidden lg:grid", menuOpen && "is-open")} aria-hidden={!menuOpen} inert={!menuOpen ? true : undefined}>
            <div>
              <div className="grid gap-8 px-7 pb-7 pt-1 lg:grid-cols-[1.05fr_0.95fr]">
                <div>
                  {renderServiceList()}
                  <div className="mt-4 flex gap-4 px-4 text-[14px] text-[var(--ink-soft)]">
                    <a href={homeHash("#portfolio")} className="hover:text-[var(--ink)]" onClick={() => setMenuOpen(false)}>
                      {t("nav.portfolio")}
                    </a>
                    <a href={homeHash("#contato")} className="hover:text-[var(--ink)]" onClick={() => setMenuOpen(false)}>
                      {t("nav.contact")}
                    </a>
                  </div>
                </div>
                {renderPreview()}
              </div>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <nav className="nav-glass nav-screen fixed inset-0 z-[45] flex flex-col overflow-auto px-5 pb-8 pt-24 lg:hidden">
            <div className="mb-3 sm:hidden">{languageSwitch}</div>
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={homeHash(link.href)}
                  onClick={closeMobile}
                  className="py-2 font-display text-[32px] font-normal leading-none text-[#0b1220]"
                >
                  {t(link.key)}
                </a>
              ))}
            </div>
            <div className="mt-5">{renderServiceList()}</div>
            <div className="mt-4">{renderPreview()}</div>
            <Link href={homeHash("#contato")} onClick={closeMobile} className="site-cta nav-cta mt-6 w-full">
              {t("nav.cta")}
            </Link>
          </nav>
        )}

        {!mobileOpen && pastHero && (
          <div className="fixed inset-x-3 bottom-3 z-40 md:hidden">
            <div className="nav-glass flex items-center gap-2 rounded-[28px] p-2">
              <a
                href={phoneHref}
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-full px-3 text-[14px] font-normal text-[var(--ink)]"
              >
                {t("nav.call")}
              </a>
              <a id="hero-quote-dock" href={homeHash("#contato")} className="site-cta nav-cta h-12 flex-1">
                {t("hero.cta")}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-full px-3 text-[14px] font-normal text-[var(--ink)]"
              >
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
