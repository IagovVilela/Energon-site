"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionTransition } from "@/app/components/animations/SectionTransition";
import { SectionHeader, SectionShell } from "@/app/components/layout/SectionShell";
import { DeviceMockup } from "@/app/components/DeviceMockup";
import { PORTFOLIO_SHOTS, type ServiceShot } from "@/lib/energon-shots";

function shortCategory(category: string, language: "pt" | "en") {
  const value = category.toLowerCase();
  if (value.includes("barber") || value.includes("barbe")) return language === "pt" ? "Barbearias" : "Barbers";
  if (value.includes("consulta") || value.includes("clinic") || value.includes("médic") || value.includes("medic")) {
    return language === "pt" ? "Clínicas" : "Clinics";
  }
  if (value.includes("avali") || value.includes("review")) return language === "pt" ? "Avaliações" : "Reviews";
  if (value.includes("aprenda") || value.includes("educa") || value.includes("treino")) {
    return language === "pt" ? "Educação" : "Education";
  }
  if (value.includes("apresent") || value.includes("portf") || value.includes("web") || value.includes("gasto") || value.includes("financ")) {
    return "Web";
  }
  if (value.includes("acompanh") || value.includes("usuario") || value.includes("usuário")) return "Apps";
  const words = category.replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);
  const label = words[0] || category;
  return label.length > 14 ? label.slice(0, 12) : label;
}

function shotForTitle(title: string): ServiceShot | undefined {
  const value = title.toLowerCase();
  if (value.includes("barber")) return PORTFOLIO_SHOTS[0];
  if (value.includes("consulta") || value.includes("clinic")) return PORTFOLIO_SHOTS[1];
  if (value.includes("review")) return PORTFOLIO_SHOTS[2];
  if (value.includes("aprenda") || value.includes("page") || value.includes("enerpage")) return PORTFOLIO_SHOTS[3];
  if (value.includes("gringo")) return PORTFOLIO_SHOTS[4];
  if (value.includes("portf")) return PORTFOLIO_SHOTS[5];
  return undefined;
}

interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  link?: string | null;
  tags: string | string[];
  category: string;
  images?: { id: string; url: string; caption?: string }[];
}

function projectDescriptionPreview(description: string, maxLength = 140): string {
  const plain = description
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

export function PortfolioSection({ initialProjects = [] }: { initialProjects: Project[] }) {
  const { t, language } = useLanguage();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const getTagsArray = (tags: string | string[]): string[] => {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    return tags.split(",").map((tag) => tag.trim()).filter((tag) => tag.length > 0);
  };

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProject(null);
    };
    if (selectedProject) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEsc);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEsc);
    };
  }, [selectedProject]);

  const nextImage = () => {
    const images = selectedProject?.images;
    if (!images?.length) return;
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    const images = selectedProject?.images;
    if (!images?.length) return;
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <SectionTransition variant="none">
      <SectionShell id="portfolio" tone="muted" labelledBy="portfolio-heading" className="overflow-x-visible">
        <SectionHeader
          align="split"
          label={t("nav.portfolio")}
          title={
            <span id="portfolio-heading">
              {t("portfolio.title.prefix")} {t("portfolio.title.highlight")}
            </span>
          }
          subtitle={initialProjects.length === 0 ? t("portfolio.empty") : t("portfolio.subtitle")}
          className="max-w-none"
        />

        <div
          className="relative -mx-5 overflow-hidden sm:-mx-8"
          aria-label={t("portfolio.title.prefix")}
          onPointerDown={(event) => event.currentTarget.classList.add("is-held")}
          onPointerUp={(event) => event.currentTarget.classList.remove("is-held")}
          onPointerCancel={(event) => event.currentTarget.classList.remove("is-held")}
          onPointerLeave={(event) => event.currentTarget.classList.remove("is-held")}
        >
          <div className="project-marquee px-5 sm:px-8">
            {[0, 1].flatMap((copy) => {
              const cards =
                initialProjects.length > 0
                  ? initialProjects.map((project) => (
                      <button
                        key={`${copy}-${project.id}`}
                        type="button"
                        className="flex w-[min(82vw,26.5rem)] shrink-0 flex-col overflow-hidden rounded-[24px] bg-white text-left shadow-[0_18px_40px_-28px_rgba(37,99,235,0.32)] transition-transform duration-[250ms] hover:-translate-y-1.5"
                        onClick={() => {
                          setSelectedProject(project);
                          setCurrentImageIndex(0);
                        }}
                        aria-hidden={copy === 1}
                        tabIndex={copy === 1 ? -1 : 0}
                      >
                        <span className="block p-4">
                          <DeviceMockup
                            desktop={shotForTitle(project.title)?.desktop || project.imageUrl || project.images?.[0]?.url || PORTFOLIO_SHOTS[0].desktop}
                            mobile={shotForTitle(project.title)?.mobile}
                            alt={project.title}
                            illustration={false}
                          />
                        </span>
                        <span className="flex min-h-[7.5rem] flex-1 items-center justify-between gap-3 px-5 py-4">
                          <span className="min-w-0">
                            <span className="block text-[13px] text-[#2563eb]">{shortCategory(project.category, language)}</span>
                            <span className="mt-1 block break-words font-display text-[26px] leading-[1.2] text-[var(--ink)]">{project.title}</span>
                          </span>
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e3edfb] text-[var(--ink)]" aria-hidden>
                            <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
                          </span>
                        </span>
                      </button>
                    ))
                  : PORTFOLIO_SHOTS.map((shot) => (
                      <article
                        key={`${copy}-${shot.key}`}
                        className="w-[min(82vw,26.5rem)] shrink-0 rounded-[24px] bg-white p-4 pb-6 shadow-[0_18px_40px_-28px_rgba(37,99,235,0.28)]"
                        aria-hidden={copy === 1}
                      >
                        <DeviceMockup desktop={shot.desktop} mobile={shot.mobile} alt={shot.title} />
                        <p className="mt-5 break-words px-1 font-display text-[24px] leading-[1.2] text-[var(--ink)]">{shot.title}</p>
                      </article>
                    ));
              return cards;
            })}
          </div>
        </div>
      </SectionShell>

      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-[2000] flex items-stretch sm:items-center justify-center p-0 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="absolute inset-0 bg-[#0b1220]/55"
            />

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="relative w-full h-full sm:h-auto sm:max-w-6xl sm:max-h-[90vh] bg-white rounded-none sm:rounded-[28px] overflow-hidden flex flex-col lg:flex-row"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="absolute right-4 top-4 z-10 rounded-full bg-[var(--mint)] p-2 transition-colors hover:bg-white"
                aria-label={t("portfolio.modal.close")}
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>

              <div className="relative w-full lg:w-[58%] h-[38vh] sm:h-[300px] lg:h-auto lg:min-h-[500px] bg-canvas shrink-0">
                <Image
                  src={
                    selectedProject.images?.[currentImageIndex]?.url ||
                    selectedProject.imageUrl ||
                    selectedProject.images?.[0]?.url ||
                    "/uploads/1768964006383-imagem_2026-01-20_234704440.png"
                  }
                  alt={selectedProject.title}
                  fill
                  className="object-contain"
                />
                {selectedProject.images && selectedProject.images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); prevImage(); }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white"
                      aria-label="Previous"
                    >
                      <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); nextImage(); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white"
                      aria-label="Next"
                    >
                      <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>

              <div className="w-full lg:w-[42%] overflow-y-auto p-6 sm:p-10 flex-1 min-h-0">
                <p className="mb-3 text-[14px] font-medium text-[#2563eb]">{t("portfolio.modal.showcase")}</p>
                <h2 className="text-[32px] sm:text-[40px] font-semibold mb-4 leading-[1.14]">{selectedProject.title}</h2>
                <p className="mb-8 whitespace-pre-line text-[17px] leading-[1.47] text-[var(--ink-soft)]">
                  {projectDescriptionPreview(selectedProject.description, 2000)}
                </p>

                {selectedProject.link && (
                  <a
                    href={selectedProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="site-cta mb-8 inline-flex gap-2"
                  >
                    {t("portfolio.modal.liveDemo")}
                    <ExternalLink className="w-4 h-4" strokeWidth={1.75} />
                  </a>
                )}

                <p className="mb-3 text-[14px] text-[var(--ink-soft)]">{t("portfolio.modal.techStack")}</p>
                <div className="flex flex-wrap gap-2 mb-8">
                  {getTagsArray(selectedProject.tags).map((tag) => (
                    <span key={tag} className="rounded-full bg-[var(--mint)] px-3 py-1.5 text-[14px] text-[var(--ink)]">
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-[14px] text-[var(--ink-soft)]">{t("portfolio.modal.footer")}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </SectionTransition>
  );
}
