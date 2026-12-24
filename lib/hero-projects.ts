import { visualForProjectTitle } from "@/lib/energon-shots";

export interface HeroProject {
  id: string;
  title: string;
  category: string;
  imageUrl?: string | null;
  images?: { id: string; url: string }[];
}

export function getHeroProjectSlides(projects: HeroProject[]) {
  const slides: { id: string; title: string; imageUrl: string; category: string }[] = [];

  for (const project of projects) {
    const mapped = visualForProjectTitle(project.title)?.desktop;
    const imageUrl = mapped || project.imageUrl || project.images?.[0]?.url;
    if (!imageUrl) continue;
    slides.push({
      id: `${project.id}-cover`,
      title: project.title,
      imageUrl,
      category: project.category,
    });
  }

  return slides.slice(0, 10);
}
