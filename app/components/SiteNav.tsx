"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { siteConfig } from "@/app/config/site";
import { whatsappHref as buildWhatsappHref } from "@/lib/contact-links";
import { cn } from "@/lib/utils";
import { HOUSE_SHOTS, SEGMENT_SHOTS } from "@/lib/energon-shots";
import { HOUSE_SERVICES, SEGMENT_HREF, SERVICE_HREF } from "@/lib/environments";
import { useScrollClock } from "@/app/hooks/useScrollClock";
import { scrollPageTo } from "@/lib/scroll-clock";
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

const menuServices = HOUSE_SERVICES.map((item) => ({
  href: SERVICE_HREF[item.key],
  key: item.key,
  title: item.title,
  desc: item.short,
}));

const menuSegments = [
  { href: SEGMENT_HREF.barber, key: "barber", title: "segments.barber.title", desc: "segments.barber.line" },
  { href: SEGMENT_HREF.clinic, key: "clinic", title: "segments.clinic.title", desc: "segments.clinic.line" },
  { href: SEGMENT_HREF.law, key: "law", title: "segments.law.title", desc: "segments.law.line" },
  { href: SEGMENT_HREF.shop, key: "shop", title: "segments.shop.title", desc: "segments.shop.line" },
  { href: SEGMENT_HREF.provider, key: "provider", title: "segments.provider.title", desc: "segments.provider.line" },
] as const;

type MenuPreview = { kind: "service"; index: number } | { kind: "segment"; index: number };

const DEFAULT_PREVIEW: MenuPreview = { kind: "service", index: 0 };

function previewSrc(preview: MenuPreview) {
  if (preview.kind === "service") return HOUSE_SHOTS[menuServices[preview.index].key].desktop;
  return SEGMENT_SHOTS[menuSegments[preview.index].key].src;
}

function samePreview(a: MenuPreview | null, b: MenuPreview) {
  return a !== null && a.kind === b.kind && a.index === b.index;
}

export function SiteNav(_props: { previewImage?: string | null }) {
  const { t, language, setLanguage } = useLanguage();
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const onHome = pathname === "/";
  const homeHash = (hash: string) => (onHome ? hash : `/${hash}`);
  const [pastHero, setPastHero] = useState(false);
  const [hidden, setHidden] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState<"services" | "segments" | null>("services");
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPhase, setMenuPhase] = useState<"closed" | "open" | "closing">("closed");
  const [activeHref, setActiveHref] = useState("");
  const [hoverPreview, setHoverPreview] = useState<MenuPreview | null>(null);
  const [shownPreview, setShownPreview] = useState<MenuPreview>(DEFAULT_PREVIEW);
  const previewRequest = useRef(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelInnerRef = useRef<HTMLDivElement>(null);
  const [panelPx, setPanelPx] = useState(0);

  const lastY = useRef(0);
  const menuOpenRef = useRef(false);
  const mobileOpenRef = useRef(false);
  menuOpenRef.current = menuPhase !== "closed";
  mobileOpenRef.current = mobileOpen;
  useScrollClock((frame) => {
    if (progressRef.current) progressRef.current.style.transform = `scaleX(${frame.progress})`;
    setPastHero((current) => {
      const next = frame.scroll > window.innerHeight * 0.72;
      return current === next ? current : next;
    });
    const delta = frame.scroll - lastY.current;
    if (menuOpenRef.current || mobileOpenRef.current || frame.scroll < 28) {
      setHidden(false);
    } else if (delta > 8) {
      setHidden(true);
    } else if (delta < -8) {
      setHidden(false);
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
    menuSegments.forEach((item) => {
      const image = new window.Image();
      image.src = SEGMENT_SHOTS[item.key].src;
      if (image.decode) image.decode().catch(() => undefined);
    });
  }, []);

  useLayoutEffect(() => {
    if (!menuOpen) return;
    const node = panelInnerRef.current;
    if (node) setPanelPx(node.scrollHeight);
  }, [menuOpen, shownPreview, language]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (menuPhase !== "closing") return;
    if (reduce) {
      setMenuPhase("closed");
      return;
    }
    const started = performance.now();
    let frame = 0;
    const tick = () => {
      const height = panelRef.current?.getBoundingClientRect().height ?? 0;
      if (height < 2 || performance.now() - started > 500) {
        setMenuPhase("closed");
        return;
      }
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [menuPhase, reduce]);

  const openServices = () => {
    setMenuPhase("open");
    setMenuOpen((open) => {
      if (!open) {
        setHoverPreview(null);
        setShownPreview(DEFAULT_PREVIEW);
      }
      return true;
    });
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setMenuPhase((phase) => (phase === "closed" ? "closed" : "closing"));
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        closeMenu();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeMobile = () => setMobileOpen(false);
  const phoneHref = `tel:${siteConfig.personal.phone.replace(/\D/g, "")}`;
  const whatsappHref = buildWhatsappHref();
  const ink = "text-[var(--ink)]";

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

  const showPreview = (next: MenuPreview) => {
    setHoverPreview((current) => (samePreview(current, next) ? current : next));
    const request = ++previewRequest.current;
    const image = new window.Image();
    image.src = previewSrc(next);
    const apply = () => {
      if (previewRequest.current === request) setShownPreview(next);
    };
    if (image.complete && image.naturalWidth > 0) {
      apply();
      return;
    }
    if (image.decode) image.decode().then(apply).catch(apply);
    else image.onload = apply;
  };

  const renderServiceList = () => (
    <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
      {menuServices.map((item, index) => {
        const selected = hoverPreview?.kind === "service" && hoverPreview.index === index;
        return (
          <a
            key={item.key}
            href={item.href}
            onPointerEnter={() => showPreview({ kind: "service", index })}
            onMouseEnter={() => showPreview({ kind: "service", index })}
            onFocus={() => showPreview({ kind: "service", index })}
            onClick={() => {
              closeMenu();
              setMobileOpen(false);
            }}
            className={cn(
              "rounded-2xl px-4 py-2.5",
              selected ? "bg-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.7)]" : ""
            )}
          >
            <span className="flex items-center justify-between gap-2 text-[18px] font-medium leading-[1.2] text-[var(--ink)] lg:text-[20px]">
              {t(item.title)}
              <ChevronRight className="h-4 w-4 shrink-0 text-[#2563eb]" strokeWidth={1.8} />
            </span>
            <span className="mt-1 block text-[14px] font-light leading-[1.4] text-[#3d4d66]">{t(item.desc)}</span>
          </a>
        );
      })}
    </div>
  );

  const renderPreview = () => {
    const service = shownPreview.kind === "service" ? menuServices[shownPreview.index] : null;
    const segment = shownPreview.kind === "segment" ? menuSegments[shownPreview.index] : null;
    const href = service?.href ?? segment?.href ?? menuServices[0].href;
    const title = service ? t(service.title) : segment ? t(segment.title) : t(menuServices[0].title);
    const caption = service ? t("house.signature") : t("nav.segments");
    return (
      <a
        href={href}
        className="relative block"
        onClick={() => {
          closeMenu();
          setMobileOpen(false);
        }}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#eef3fa]">
          {menuServices.map((item, index) => {
            const visible = shownPreview.kind === "service" && shownPreview.index === index;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={item.key}
                src={HOUSE_SHOTS[item.key].desktop}
                alt={visible ? t(item.title) : ""}
                className="absolute inset-0 h-full w-full object-cover object-center"
                style={{ opacity: visible ? 1 : 0, transition: reduce ? "none" : "opacity 0.18s linear" }}
              />
            );
          })}
          {menuSegments.map((item, index) => {
            const visible = shownPreview.kind === "segment" && shownPreview.index === index;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={`segment-${item.key}`}
                src={SEGMENT_SHOTS[item.key].src}
                alt={visible ? t(item.title) : ""}
                className="absolute inset-0 h-full w-full object-cover object-center"
                style={{ opacity: visible ? 1 : 0, transition: reduce ? "none" : "opacity 0.18s linear" }}
              />
            );
          })}
        </div>
        <div className="mt-3">
          <p className="text-[13px] text-[#2563eb]">{caption}</p>
          <p className="mt-1 font-display text-[26px] font-medium leading-none text-[var(--ink)]">{title}</p>
        </div>
      </a>
    );
  };

  return (
    <>
      <div data-scroll-progress className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent" aria-hidden>
        <div ref={progressRef} className="h-full origin-left bg-[linear-gradient(90deg,#22d3ee,#2563eb_50%,#7c3aed)]" style={{ transform: "scaleX(0)" }} />
      </div>
      <header
        className={cn(
          "nav-shell fixed left-0 right-0 z-50 px-3 pt-4 sm:px-4",
          hidden && menuPhase === "closed" && !mobileOpen && "is-hidden"
        )}
      >
        <a href={onHome ? "#conteudo" : "/"} className="skip-link">
          {t("nav.skip")}
        </a>
        {menuPhase !== "closed" && (
          <button
            type="button"
            className={cn("nav-scrim fixed inset-0 z-40", menuPhase === "closing" && "is-leaving")}
            aria-label={t("nav.menuClose")}
            onClick={closeMenu}
          />
        )}
        <div
          className={cn(
            "nav-glass relative z-50 mx-auto max-w-[88.75rem]",
            !pastHero && "is-dark",
            menuPhase === "open" && "is-open",
            menuPhase === "closing" && "is-collapsing"
          )}
          onMouseLeave={closeMenu}
        >
          <div className="nav-glass-clip">
            <div className="flex h-16 items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
              <Link href={onHome ? "#conteudo" : "/"} className={cn("flex shrink-0 items-center gap-2 text-[20px] font-medium tracking-tight lg:hidden", ink)} onClick={(event) => {
                closeMobile();
                sessionStorage.removeItem("energon-home-scroll");
                sessionStorage.setItem("energon-home-top", "1");
                if (onHome) {
                  event.preventDefault();
                  scrollPageTo(0);
                }
              }}>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-[15px] font-medium text-white">E</span>
                Energon
              </Link>

              <nav className="hidden items-center justify-start gap-1 lg:flex">
                {leftLinks.map((link) => (
                  <a
                    key={link.href}
                    href={homeHash(link.href)}
                    onMouseEnter={() => (link.key === "nav.services" ? openServices() : closeMenu())}
                    onFocus={() => (link.key === "nav.services" ? openServices() : closeMenu())}
                    onClick={closeMenu}
                    className={cn(
                      "nav-link inline-flex items-center gap-1 px-3 py-2 text-[15px] font-normal text-[var(--ink)]",
                      activeHref === link.href && menuPhase === "closed" && "bg-white/55"
                    )}
                    aria-expanded={link.key === "nav.services" ? menuOpen : undefined}
                  >
                    {t(link.key)}
                  </a>
                ))}
              </nav>

              <Link href={onHome ? "#conteudo" : "/"} className={cn("hidden items-center gap-2 text-[20px] font-medium tracking-tight lg:flex", ink)} onClick={(event) => {
                closeMobile();
                sessionStorage.removeItem("energon-home-scroll");
                sessionStorage.setItem("energon-home-top", "1");
                if (onHome) {
                  event.preventDefault();
                  scrollPageTo(0);
                }
              }}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(135deg,#22d3ee,#2563eb_55%,#7c3aed)] text-[16px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">E</span>
                Energon
              </Link>

              <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
                <nav className="mr-1 hidden items-center gap-1 lg:flex">
                  {rightLinks.map((link) => (
                    <a
                      key={link.href}
                      href={homeHash(link.href)}
                      onMouseEnter={closeMenu}
                      onFocus={closeMenu}
                      className={cn(
                        "nav-link px-3 py-2 text-[15px] font-normal text-[var(--ink)]",
                        activeHref === link.href && menuPhase === "closed" && "bg-white/55"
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
                  <span className={cn("block h-0.5 w-5 bg-[var(--ink)] transition-transform", mobileOpen && "translate-y-[7px] rotate-45")} />
                  <span className={cn("block h-0.5 w-5 bg-[var(--ink)] transition-opacity", mobileOpen && "opacity-0")} />
                  <span className={cn("block h-0.5 w-5 bg-[var(--ink)] transition-transform", mobileOpen && "-translate-y-[7px] -rotate-45")} />
                </button>
              </div>
            </div>

            <div
              ref={panelRef}
              className={cn("nav-panel hidden lg:grid", menuOpen && "is-open")}
              style={{ height: menuOpen ? panelPx : 0 }}
              aria-hidden={!menuOpen}
            >
              <div ref={panelInnerRef}>
                <div className="grid gap-6 px-6 pb-6 pt-1 lg:grid-cols-[1.15fr_0.85fr]">
                  <div>
                    {renderServiceList()}
                    <p className="mb-1.5 mt-4 px-4 text-[13px] text-[#3d4d66]">{t("nav.segments")}</p>
                    <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
                      {menuSegments.map((item, index) => {
                        const selected = hoverPreview?.kind === "segment" && hoverPreview.index === index;
                        return (
                          <a
                            key={item.key}
                            href={item.href}
                            onPointerEnter={() => showPreview({ kind: "segment", index })}
                            onMouseEnter={() => showPreview({ kind: "segment", index })}
                            onFocus={() => showPreview({ kind: "segment", index })}
                            onClick={() => {
                              closeMenu();
                              setMobileOpen(false);
                            }}
                            className={cn(
                              "rounded-2xl px-4 py-2",
                              selected ? "bg-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.7)]" : ""
                            )}
                          >
                            <span className="block text-[16px] font-medium leading-[1.2] text-[var(--ink)]">{t(item.title)}</span>
                            <span className="mt-1 block text-[13px] font-light leading-[1.35] text-[#3d4d66]">{t(item.desc)}</span>
                          </a>
                        );
                      })}
                    </div>
                    <div className="mt-3 flex gap-4 px-4 text-[14px] text-[#3d4d66]">
                      <a href={homeHash("#portfolio")} className="hover:text-[var(--ink)]" onClick={closeMenu}>
                        {t("nav.portfolio")}
                      </a>
                      <a href={homeHash("#contato")} className="hover:text-[var(--ink)]" onClick={closeMenu}>
                        {t("nav.contact")}
                      </a>
                    </div>
                  </div>
                  {renderPreview()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <nav className="nav-glass nav-screen fixed inset-0 z-[45] flex flex-col overflow-y-auto overscroll-contain px-5 pb-8 pt-24 lg:hidden">
            <div className="mb-3 sm:hidden">{languageSwitch}</div>
            <div className="flex flex-col gap-2">
              {navLinks.filter((link) => link.key !== "nav.services").map((link) => (
                <a
                  key={link.href}
                  href={homeHash(link.href)}
                  onClick={closeMobile}
                  className="py-2 font-display text-[26px] font-normal leading-none text-[#0b1220]"
                >
                  {t(link.key)}
                </a>
              ))}
            </div>
            <div className="mt-4 rounded-[22px] bg-white/55">
              <button
                type="button"
                className="flex min-h-14 w-full items-center justify-between px-4 text-left text-[20px] text-[#0b1220]"
                aria-expanded={mobileGroup === "services"}
                onClick={() => setMobileGroup((group) => (group === "services" ? null : "services"))}
              >
                {t("nav.services")}
                <ChevronDown className={cn("h-5 w-5 transition-transform duration-300", mobileGroup === "services" && "rotate-180")} />
              </button>
              <div className={cn("grid transition-[grid-template-rows] duration-300", mobileGroup === "services" ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="min-h-0 overflow-hidden">
                  {menuServices.map((item) => (
                    <a
                      key={item.key}
                      href={item.href}
                      onClick={closeMobile}
                      className="block border-t border-white/70 px-4 py-3"
                    >
                      <span className="block text-[17px] font-medium text-[#0b1220]">{t(item.title)}</span>
                      <span className="mt-1 block text-[14px] font-light leading-[1.4] text-[#3a4a63]">{t(item.desc)}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-[22px] bg-white/55">
              <button
                type="button"
                className="flex min-h-14 w-full items-center justify-between px-4 text-left text-[20px] text-[#0b1220]"
                aria-expanded={mobileGroup === "segments"}
                onClick={() => setMobileGroup((group) => (group === "segments" ? null : "segments"))}
              >
                {t("nav.segments")}
                <ChevronDown className={cn("h-5 w-5 transition-transform duration-300", mobileGroup === "segments" && "rotate-180")} />
              </button>
              <div className={cn("grid transition-[grid-template-rows] duration-300", mobileGroup === "segments" ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                <div className="min-h-0 overflow-hidden">
                  {menuSegments.map((item) => (
                    <a
                      key={item.key}
                      href={item.href}
                      onClick={closeMobile}
                      className="block border-t border-white/70 px-4 py-3"
                    >
                      <span className="block text-[17px] font-medium text-[#0b1220]">{t(item.title)}</span>
                      <span className="mt-1 block text-[14px] font-light leading-[1.4] text-[#3a4a63]">{t(item.desc)}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 grid gap-2 text-[16px] text-[#0b1220]">
              <a href={`tel:${siteConfig.personal.phone.replace(/\D/g, "")}`} className="min-h-11 py-2">
                {siteConfig.personal.phone}
              </a>
              <a href={`mailto:${siteConfig.personal.email}`} className="min-h-11 py-2">
                {siteConfig.personal.email}
              </a>
            </div>
            <Link href={homeHash("#contato")} onClick={closeMobile} className="site-cta nav-cta mt-4 w-full shrink-0">
              {t("nav.cta")}
            </Link>
          </nav>
        )}

        {!mobileOpen && pastHero && (
          <div className="mobile-quote-dock fixed inset-x-3 bottom-3 z-40 md:hidden">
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
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[#128C7E] px-3 text-[14px] font-normal text-white"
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
