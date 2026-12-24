import type { Metadata } from "next";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { readLocalHomeContent, type HomeProject, type HomeSiteConfig } from "@/lib/local-home-content";
import { HeroSection } from "./components/sections/HeroSection";
import { ProofOrbitSection } from "./components/sections/ProofOrbitSection";
import { HeroOutcomeBridge } from "./components/sections/HeroOutcomeBridge";
import { AboutSection } from "./components/sections/AboutSection";
import { ServiceClusterSection } from "./components/sections/ServiceClusterSection";
import { ServiceRunway } from "./components/sections/ServiceRunway";
import { ServicesSection } from "./components/sections/ServicesSection";
import { PortfolioSection } from "./components/sections/PortfolioSection";
import { ProcessSection } from "./components/sections/ProcessSection";
import { HouseServicesSection } from "./components/sections/HouseServicesSection";
import { FaqSection } from "./components/sections/FaqSection";
import { CTASection } from "./components/sections/CTASection";
import { ContactSection } from "./components/sections/ContactSection";
import { SiteNav } from "./components/SiteNav";
import { ContactRail } from "./components/ContactRail";
import { SiteFooter } from "./components/SiteFooter";
import { ScrollCurve } from "./components/ScrollCurve";
import { CinematicPage } from "./components/animations/CinematicPage";
import { HomeScrollMemory } from "./components/HomeScrollMemory";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  if (cookies().get("energon-language")?.value !== "en") return {};
  const title = "Energon | Digital Solutions for Your Business";
  const description = "Custom systems and websites that solve real business problems — organization, sales, customer service, and a professional market presence.";
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
  };
}

export default async function Home() {
  let projects: HomeProject[] = [];
  let config: HomeSiteConfig | null = null;

  const local = process.env.NODE_ENV !== "production" ? await readLocalHomeContent() : null;
  if (local) {
    config = local.config;
    projects = local.projects;
  } else {
    try {
      const [siteConfig, rows] = await Promise.all([
        prisma.siteConfig.findUnique({ where: { id: "config" } }),
        prisma.project.findMany({
          orderBy: { createdAt: "desc" },
          include: { images: true },
        }),
      ]);
      config = siteConfig;
      projects = rows.map((project) => ({
        id: project.id,
        title: project.title,
        description: project.description,
        imageUrl: project.imageUrl,
        videoUrl: project.videoUrl,
        link: project.link,
        tags: project.tags,
        category: project.category,
        images: project.images.map((image) => ({ id: image.id, url: image.url })),
      }));
    } catch (error) {
      console.error("ERRO ao buscar dados do banco:", error);
      projects = [];
    }
  }

  return (
    <main className="theme-agency light relative min-h-screen bg-[var(--page)] pb-24 text-foreground selection:bg-[#a5f3fc]/50 md:pb-0">
      <CinematicPage>
        <HomeScrollMemory />
        <SiteNav previewImage={projects.find((project) => project.imageUrl)?.imageUrl} />
        <ContactRail />
        <div className="guide-fallback" aria-hidden />
        <ScrollCurve />
        <HeroSection config={config} projects={projects} />
        <ProofOrbitSection />
        <HouseServicesSection />
        <ServiceClusterSection />
        <AboutSection config={config} />
        <ServiceRunway />
        <HeroOutcomeBridge />
        <PortfolioSection initialProjects={projects} />
        <ServicesSection />
        <ProcessSection />
        <FaqSection />
        <CTASection />
        <ContactSection config={config} />
        <SiteFooter config={config} />
      </CinematicPage>
    </main>
  );
}
