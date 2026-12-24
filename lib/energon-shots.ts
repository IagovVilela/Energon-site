export type ShotKey = "barber" | "clinic" | "pages" | "review" | "gringo" | "portfolio" | "learn";

export interface ServiceShot {
  key: ShotKey;
  title: string;
  desktop: string;
  mobile?: string;
}

export const SERVICE_SHOTS: Record<ShotKey, ServiceShot> = {
  barber: {
    key: "barber",
    title: "BARBERNEGON",
    desktop: "/images/energon/servicos/barbernegon-desktop.png",
    mobile: "/images/energon/servicos/barbernegon-mobile.png",
  },
  clinic: {
    key: "clinic",
    title: "Gestor de Consultas",
    desktop: "/images/energon/servicos/gestor-consulta-desktop.png",
  },
  pages: {
    key: "pages",
    title: "Enerpages",
    desktop: "/images/energon/servicos/servico-enerpages.webp",
  },
  review: {
    key: "review",
    title: "Review WEB",
    desktop: "/images/energon/servicos/reviewweb-desktop.png",
    mobile: "/images/energon/servicos/reviewweb-mobile.png",
  },
  gringo: {
    key: "gringo",
    title: "Gringotell",
    desktop: "/images/energon/servicos/gringotell-desktop.png",
  },
  portfolio: {
    key: "portfolio",
    title: "Portfólio",
    desktop: "/images/energon/servicos/portfolio-desktop.png",
  },
  learn: {
    key: "learn",
    title: "Aprenda Aqui",
    desktop: "/images/energon/servicos/aprendaaqui-desktop.png",
  },
};

export function visualForProjectTitle(title: string): { desktop: string; mobile?: string } | undefined {
  const value = title.toLowerCase();
  if (value.includes("barber") || value.includes("barbe")) return SERVICE_SHOTS.barber;
  if (value.includes("gastos") || value.includes("financ")) return { desktop: "/images/energon/servicos/servico-gastos.png" };
  if (value.includes("treino") || value.includes("personal")) return undefined;
  if (value.includes("consulta") || value.includes("clinic")) return SERVICE_SHOTS.clinic;
  if (value.includes("review")) return SERVICE_SHOTS.review;
  if (value.includes("aprenda")) return SERVICE_SHOTS.learn;
  if (value.includes("enerpage")) return SERVICE_SHOTS.pages;
  if (value.includes("gringo")) return SERVICE_SHOTS.gringo;
  if (value.includes("portf")) return SERVICE_SHOTS.portfolio;
  return undefined;
}

export const SERVICE_LOGOS = {
  barber: "/images/energon/logos/barbernegon-navy.png",
  clinic: "/images/energon/logos/gestor.png",
  pages: "/images/energon/logos/enerpages-mark.png",
  learn: "/images/energon/logos/aprenda-aqui.png",
} as const;

export const ORBIT_LOGOS = {
  barber: "/images/energon/logos/logo-barbernegon.png",
  pages: "/images/energon/logos/logo-enerpages.png",
  clinic: "/images/energon/logos/logo-gestor-consulta.png",
  learn: "/images/energon/logos/logo-aprendaaqui.png",
  portfolio: "/images/energon/logos/logo-portfolio.png",
  treino: "/images/energon/logos/logo-personal-trainer.png",
  gastos: "/images/energon/logos/logo-financeiro.png",
  review: "/images/energon/logos/logo-avalie-e-ganhe.png",
  gringo: "/images/energon/logos/logo-gringotell.png",
  custom: "/images/energon/logos/logo-energon-badge.png",
} as const;

export const HOUSE_SHOTS = {
  barber: {
    key: "barber" as const,
    title: "BARBERNEGON",
    desktop: "/images/energon/servicos/servico-barbernegon.webp",
    composed: true,
  },
  clinic: {
    key: "clinic" as const,
    title: "Gestor de Consultas",
    desktop: "/images/energon/servicos/servico-gestor-de-consultas.webp",
    composed: true,
  },
  pages: {
    key: "pages" as const,
    title: "Enerpages",
    desktop: "/images/energon/servicos/servico-enerpages.webp",
    composed: true,
  },
  learn: {
    key: "learn" as const,
    title: "Aprenda Aqui",
    desktop: "/images/energon/servicos/servico-aprenda-aqui.webp",
    composed: true,
  },
  custom: {
    key: "custom" as const,
    title: "Sistemas sob medida",
    desktop: "/images/energon/servicos/servico-sistemas-sob-medida.webp",
    composed: true,
  },
} as const;

export const SEGMENT_SHOTS = {
  barber: { src: "/images/energon/fotos/segment-barbearia.jpg", kind: "photo" as const, fit: "cover" as const },
  clinic: { src: "/images/energon/segmentos/clinicas-saude.webp", kind: "photo" as const, fit: "cover" as const },
  law: { src: "/images/energon/segmentos/advogados.webp", kind: "illustration" as const, fit: "contain" as const },
  shop: { src: "/images/energon/segmentos/lojas-comercio.webp", kind: "example" as const, fit: "contain" as const },
  provider: { src: "/images/energon/segmentos/prestadores-servico.webp", kind: "example" as const, fit: "contain" as const },
} as const;

export const PORTFOLIO_SHOTS: ServiceShot[] = [
  SERVICE_SHOTS.barber,
  SERVICE_SHOTS.clinic,
  SERVICE_SHOTS.review,
  SERVICE_SHOTS.pages,
  SERVICE_SHOTS.gringo,
  SERVICE_SHOTS.portfolio,
];

export const ECOSYSTEM_SHOTS: Record<string, ServiceShot & { illustration?: boolean }> = {
  "1": SERVICE_SHOTS.barber,
  "2": SERVICE_SHOTS.pages,
  "3": SERVICE_SHOTS.clinic,
  "4": SERVICE_SHOTS.review,
  "5": SERVICE_SHOTS.gringo,
  "6": SERVICE_SHOTS.portfolio,
};

export const SEGMENT_PHOTOS = [
  "/images/energon/servicos/barbernegon-desktop.png",
  "/images/energon/servicos/servico-enerpages.webp",
  "/images/energon/servicos/gestor-consulta-desktop.png",
  "/images/energon/servicos/reviewweb-desktop.png",
  "/images/energon/servicos/gringotell-desktop.png",
  "/images/energon/servicos/portfolio-desktop.png",
] as const;

export const TESTIMONIAL_AVATARS = [
  "/images/energon/fotos/cliente-1.jpg",
  "/images/energon/fotos/cliente-2.jpg",
  "/images/energon/fotos/cliente-3.jpg",
] as const;
