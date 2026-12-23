"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { siteConfig } from "@/app/config/site";
import { whatsappHref as buildWhatsappHref } from "@/lib/contact-links";
import { cn } from "@/lib/utils";
import { DeviceMockup } from "@/app/components/DeviceMockup";
import { HOUSE_SHOTS } from "@/lib/energon-shots";
import { SERVICE_HREF } from "@/lib/environments";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { usePathname } from "next/navigation";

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

const EASE = [0.22, 1, 0.36, 1] as const;

export function SiteNav(_props: { previewImage?: string | null }) {
  const { t, language, setLanguage } = useLanguage();
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const homeHash = (hash: string) => (onHome ? hash : `/${hash}`);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("");
  const [preview, setPreview] = useState(0);

  const lastY = useRef(0);
  useScrollClock((frame) => {
    const delta = frame.scroll - lastY.current;
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${frame.progress})`;
    setScrolled((current) => {
      const next = frame.scroll > 8;
      return current === next ? current : next;
    });
    setPastHero((current) => {
      const next = frame.scroll > window.innerHeight * 0.72;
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

  const closeMobile = () => setMobileOpen(false);
  const phoneHref = `tel:${siteConfig.personal.phone.replace(/\D/g, "")}`;
  const whatsappHref = buildWhatsappHref();
  const previewKey = menuServices[preview].key;
  const previewShot = HOUSE_SHOTS[previewKey];

  const languageSwitch = (
    <div className="flex items-center gap-1 text-[13px]">
      <button
        type="button"
        onClick={() => setLanguage("pt")}
        className={cn(
          "inline-flex h-11 min-w-11 items-center justify-center",
          language === "pt" ? "font-medium text-[var(--ink)]" : "text-[var(--ink-soft)]"
        )}
        aria-pressed={language === "pt"}
      >
        PT
      </button>
      <span className="text-[var(--ink-soft)]">/</span>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={cn(
          "inline-flex h-11 min-w-11 items-center justify-center",
          language === "en" ? "font-medium text-[var(--ink)]" : "text-[var(--ink-soft)]"
        )}
        aria-pressed={language === "en"}
      >
        EN
      </button>
    </div>
  );

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent" aria-hidden>
        <div ref={progressRef} className="h-full origin-left bg-[linear-gradient(90deg,#22d3ee,#2563eb_50%,#7c3aed)]" style={{ transform: "scaleX(0)" }} />
      </div>
      <header
        className={cn(
          "fixed left-0 right-0 top-0 z-50 px-2.5 pt-4 transition-[transform,opacity] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-3",
          hidden && !menuOpen && !mobileOpen ? "pointer-events-none -translate-y-[140%] opacity-0" : "translate-y-0 opacity-100"
        )}
      >
        <a href={onHome ? "#conteudo" : "/"} className="skip-link">
          {t("nav.skip")}
        </a>
        <AnimatePresence>
          {menuOpen && (
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="fixed inset-0 z-40 bg-[#d6f3fb]/35 backdrop-blur-[6px]"
              aria-label={t("nav.menuClose")}
              onClick={() => setMenuOpen(false)}
            />
          )}
        </AnimatePresence>
        <div
          className={cn(
            "nav-glass relative z-50 mx-auto max-w-[88.75rem] overflow-hidden transition-[border-radius,box-shadow] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            menuOpen ? "rounded-[32px]" : "rounded-full",
            scrolled || mobileOpen || menuOpen ? "" : ""
          )}
          onMouseLeave={() => setMenuOpen(false)}
        >
          <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:h-[74px] sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <Link href={onHome ? "#conteudo" : "/"} className="flex shrink-0 items-center gap-2 text-[20px] font-medium tracking-tight text-[var(--ink)] lg:hidden" onClick={closeMobile}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[linear-gradient(160deg,#d6f3fb,#22d3ee)] text-[15px] font-medium text-[#0b1220]">E</span>
              Energon
            </Link>

            <nav className="hidden items-center justify-start gap-2 lg:flex">
              {leftLinks.map((link) => (
                <a
                  key={link.href}
                  href={homeHash(link.href)}
                  onMouseEnter={() => setMenuOpen(link.key === "nav.services")}
                  onFocus={() => setMenuOpen(link.key === "nav.services")}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border border-transparent px-3 py-2 text-[15px] font-normal text-[var(--ink)] transition-[border-color,color] duration-[250ms] hover:border-[#2563eb]/45",
                    activeHref === link.href && "border-[#2563eb]/35"
                  )}
                  aria-expanded={link.key === "nav.services" ? menuOpen : undefined}
                >
                  {t(link.key)}
                  {link.key === "nav.services" ? <ChevronRight className="h-3.5 w-3.5 text-[#2563eb]" strokeWidth={1.8} /> : null}
                </a>
              ))}
            </nav>

            <Link href={onHome ? "#conteudo" : "/"} className="hidden items-center gap-2 text-[20px] font-medium tracking-tight text-[var(--ink)] lg:flex" onClick={closeMobile}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-[16px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">E</span>
              Energon
            </Link>

            <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
              <nav className="mr-2 hidden items-center gap-2 lg:flex">
                {rightLinks.map((link) => (
                  <a
                    key={link.href}
                    href={homeHash(link.href)}
                    onMouseEnter={() => setMenuOpen(false)}
                    onFocus={() => setMenuOpen(false)}
                    className={cn(
                      "rounded-full border border-transparent px-3 py-2 text-[15px] font-normal text-[var(--ink)] transition-[border-color] duration-[250ms] hover:border-[#2563eb]/45",
                      activeHref === link.href && "border-[#2563eb]/35"
                    )}
                  >
                    {t(link.key)}
                  </a>
                ))}
              </nav>
              <div className="hidden sm:block">{languageSwitch}</div>
              <Link href={homeHash("#contato")} className="site-cta !h-10 !px-4 !text-[14px] transition-[transform,box-shadow,filter] duration-[250ms] hover:-translate-y-0.5 hover:brightness-105 lg:!ml-3 lg:!h-[2.875rem] lg:!px-5">
                {t("nav.cta")}
              </Link>
              <button
                type="button"
                className="inline-flex h-11 w-11 flex-col items-center justify-center gap-1.5 lg:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-expanded={mobileOpen}
                aria-label={t("nav.menu")}
              >
                <span className={cn("block h-0.5 w-5 bg-[var(--ink)] transition-transform", mobileOpen && "translate-y-[7px] rotate-45")} />
                <span className={cn("block h-0.5 w-5 bg-[var(--ink)] transition-opacity", mobileOpen && "opacity-0")} />
                <span className={cn("block h-0.5 w-5 bg-[var(--ink)] transition-transform", mobileOpen && "-translate-y-[7px] -rotate-45")} />
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.div
                initial={reduce ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduce ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="hidden overflow-hidden lg:block"
              >
                <div className="grid gap-8 px-8 pb-8 pt-2 lg:grid-cols-[1.1fr_0.9fr]">
                  <div className="grid grid-cols-2 gap-3">
                    {menuServices.map((item, index) => (
                      <a
                        key={item.title}
                        href={item.href}
                        onMouseEnter={() => setPreview(index)}
                        onFocus={() => setPreview(index)}
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          "rounded-2xl px-5 py-5 transition-colors duration-[250ms]",
                          preview === index ? "bg-white" : "hover:bg-white/80"
                        )}
                      >
                        <span className="flex items-center justify-between gap-2 text-[22px] font-medium leading-[1.15] text-[var(--ink)]">
                          {t(item.title)}
                          <ChevronRight className="h-4 w-4 text-[#2563eb]" strokeWidth={1.8} />
                        </span>
                        <span className="mt-2 block text-[14px] font-light leading-[1.5] text-[var(--ink-soft)]">{t(item.desc)}</span>
                      </a>
                    ))}
                  </div>
                  <div className="relative min-h-[18rem] overflow-hidden rounded-2xl bg-[#eef3fa] p-4 shadow-[0_18px_40px_-28px_rgba(37,99,235,0.28)]">
                    <div className="relative">
                      {menuServices.map((item, index) => {
                        const shot = HOUSE_SHOTS[item.key];
                        return (
                          <motion.div
                            key={item.key}
                            className={index === 0 ? "relative" : "absolute inset-0"}
                            initial={false}
                            animate={{ opacity: preview === index ? 1 : 0 }}
                            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                            style={{ pointerEvents: preview === index ? "auto" : "none" }}
                          >
                            <DeviceMockup
                              desktop={shot.desktop}
                              mobile={"mobile" in shot && typeof shot.mobile === "string" ? shot.mobile : undefined}
                              alt={t(item.title)}
                              illustration={"illustration" in shot && Boolean(shot.illustration)}
                              example={"example" in shot && Boolean(shot.example)}
                              composed={"composed" in shot && Boolean(shot.composed)}
                              priority={index === 0}
                            />
                          </motion.div>
                        );
                      })}
                    </div>
                    <div className="mt-5">
                      <p className="text-[13px] text-[#2563eb]">{t("house.signature")}</p>
                      <p className="mt-2 font-display text-[28px] font-medium leading-none text-[var(--ink)]">{t(menuServices[preview].title)}</p>
                      <p className="mt-3 text-[15px] font-light leading-snug text-[var(--copy)]">{t(menuServices[preview].desc)}</p>
                    </div>
                    <span className="sr-only">{previewShot?.title ?? t(menuServices[preview].title)}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="nav-glass relative z-50 mx-auto mt-2 flex min-h-[calc(100svh-6.5rem)] max-w-[88.75rem] flex-col rounded-[28px] px-5 py-6 lg:hidden"
          >
            <div className="mb-3 sm:hidden">{languageSwitch}</div>
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={homeHash(link.href)}
                  onClick={closeMobile}
                  className="py-3 font-display text-[36px] font-normal leading-none text-[#0b1220]"
                >
                  {t(link.key)}
                </a>
              ))}
              <Link href={homeHash("#contato")} onClick={closeMobile} className="site-cta mt-6 w-full">
                {t("nav.cta")}
              </Link>
            </div>
          </motion.nav>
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
              <a id="hero-quote-dock" href={homeHash("#contato")} className="site-cta h-12 flex-1">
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
