import { existsSync } from "node:fs";
import { join } from "node:path";
import type { DatabaseSync as DatabaseSyncType } from "node:sqlite";

// Node 18, used by the production build, does not ship node:sqlite.
// Load it only for the local development fallback, after the production check.
async function loadDatabaseSync(): Promise<typeof DatabaseSyncType | null> {
  try {
    const sqlite = await import("node:sqlite");
    return sqlite.DatabaseSync;
  } catch {
    return null;
  }
}

export type HomeSiteConfig = {
  heroDescription?: string;
  aboutTitle?: string;
  aboutDescription?: string;
  email?: string;
  phone?: string;
  location?: string;
  githubUrl?: string | null;
  linkedinUrl?: string | null;
  instagramUrl?: string | null;
};

export type HomeProject = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  videoUrl: string | null;
  link: string | null;
  tags: string;
  category: string;
  images: { id: string; url: string }[];
};

type ProjectRow = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  videoUrl: string | null;
  link: string | null;
  tags: string;
  category: string;
};

type ImageRow = {
  id: string;
  url: string;
  projectId: string;
};

type ConfigRow = HomeSiteConfig & { id: string };

export async function readLocalHomeContent(): Promise<{ config: HomeSiteConfig | null; projects: HomeProject[] } | null> {
  if (process.env.NODE_ENV === "production") return null;

  const dbPath = join(process.cwd(), "prisma", "dev.db");
  if (!existsSync(dbPath)) return null;

  const DatabaseSync = await loadDatabaseSync();
  if (!DatabaseSync) return null;
  const db = new DatabaseSync(dbPath, { readOnly: true });

  try {
    const config = (db.prepare("SELECT * FROM SiteConfig WHERE id = ?").get("config") as ConfigRow | undefined) ?? null;
    const projectRows = db.prepare("SELECT * FROM Project ORDER BY createdAt DESC").all() as ProjectRow[];
    const imageRows = db.prepare("SELECT id, url, projectId FROM ProjectImage ORDER BY createdAt ASC").all() as ImageRow[];

    const imagesByProject = new Map<string, { id: string; url: string }[]>();
    for (const image of imageRows) {
      const list = imagesByProject.get(image.projectId) ?? [];
      list.push({ id: image.id, url: image.url });
      imagesByProject.set(image.projectId, list);
    }

    return {
      config: config
        ? {
            heroDescription: config.heroDescription,
            aboutTitle: config.aboutTitle,
            aboutDescription: config.aboutDescription,
            email: config.email,
            phone: config.phone,
            location: config.location,
            githubUrl: config.githubUrl,
            linkedinUrl: config.linkedinUrl,
            instagramUrl: config.instagramUrl,
          }
        : null,
      projects: projectRows.map((project) => ({
        id: project.id,
        title: project.title,
        description: project.description,
        imageUrl: project.imageUrl,
        videoUrl: project.videoUrl,
        link: project.link,
        tags: project.tags,
        category: project.category,
        images: imagesByProject.get(project.id) ?? [],
      })),
    };
  } finally {
    db.close();
  }
}
