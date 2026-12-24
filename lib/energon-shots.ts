export type ShotKey = "barber" | "clinic" | "pages" | "review" | "gringo" | "portfolio" | "learn";

export interface ServiceShot {
  key: ShotKey;
  title: string;
  desktop: string;
  mobile?: string;
}

const PRINT = "/images/energon/prints";

export const SERVICE_SHOTS: Record<ShotKey, ServiceShot> = {
  barber: {
    key: "barber",
    title: "BARBERNEGON",
    desktop: `${PRINT}/print-projeto-barbernegon.webp`,
  },
  clinic: {
    key: "clinic",
    title: "Gestor de Consultas",
    desktop: `${PRINT}/print-projeto-gestor-consulta.webp`,
  },
  pages: {
    key: "pages",
    title: "Enerpages",
    desktop: `${PRINT}/print-projeto-enerpages.webp`,
  },
  review: {
    key: "review",
    title: "Review WEB",
    desktop: `${PRINT}/print-projeto-review-web.webp`,
  },
  gringo: {
    key: "gringo",
    title: "GringoTell",
    desktop: `${PRINT}/print-projeto-gringotell.webp`,
  },
  portfolio: {
    key: "portfolio",
    title: "Portfólio",
    desktop: `${PRINT}/print-projeto-portfolio-iago-vilela-ventura.webp`,
  },
  learn: {
    key: "learn",
    title: "Aprenda Aqui",
    desktop: `${PRINT}/print-projeto-aprenda-aqui.webp`,
  },
};

export function visualForProjectTitle(title: string): { desktop: string; mobile?: string } | undefined {
  const value = title.toLowerCase();
  if (value.includes("barber") || value.includes("barbe")) return SERVICE_SHOTS.barber;
  if (value.includes("gastos") || value.includes("financ")) return { desktop: `${PRINT}/print-projeto-gestor-de-gastos.webp` };
  if (value.includes("treino") || value.includes("personal")) return { desktop: `${PRINT}/print-projeto-painel-personal-trainer.webp` };
  if (value.includes("consulta") || value.includes("clinic")) return SERVICE_SHOTS.clinic;
  if (value.includes("review")) return SERVICE_SHOTS.review;
  if (value.includes("enterprise")) return { desktop: `${PRINT}/print-projeto-aprenda-aqui-enterprise.webp` };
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
  enterprise: "/images/energon/logos/logo-aprenda-enterprise.svg",
  gringo: "/images/energon/logos/logo-gringotell.png",
  custom: "/images/energon/logos/logo-energon-badge.png",
} as const;

export const ORBIT_LOGOS = {
  barber: "/images/energon/logos/logo-barbernegon.png",
  pages: "/images/energon/logos/logo-enerpages.png",
  clinic: "/images/energon/logos/gestor.png",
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
    desktop: `${PRINT}/print-barbernegon.webp`,
    composed: true,
  },
  clinic: {
    key: "clinic" as const,
    title: "Gestor de Consultas",
    desktop: `${PRINT}/print-gestor-de-consultas.webp`,
    composed: true,
  },
  pages: {
    key: "pages" as const,
    title: "Enerpages",
    desktop: `${PRINT}/print-enerpages.webp`,
    composed: true,
  },
  learn: {
    key: "learn" as const,
    title: "Aprenda Aqui",
    desktop: `${PRINT}/print-aprenda-aqui.webp`,
    composed: true,
  },
  enterprise: {
    key: "enterprise" as const,
    title: "Aprenda Aqui Enterprise",
    desktop: `${PRINT}/print-projeto-aprenda-aqui-enterprise.webp`,
    composed: true,
  },
  gringo: {
    key: "gringo" as const,
    title: "GringoTell",
    desktop: `${PRINT}/print-projeto-gringotell.webp`,
    composed: true,
  },
  custom: {
    key: "custom" as const,
    title: "Sistemas sob medida",
    desktop: `${PRINT}/print-sistemas-sob-medida.webp`,
    composed: true,
  },
} as const;

export const BARBER_PANEL_SHOT = `${PRINT}/print-barbernegon-painel.webp`;
export const BARBER_BOOKING_SHOT = `${PRINT}/print-segmento-barbearias.webp`;

export const PROJECT_SHOTS = {
  barber: `${PRINT}/print-projeto-barbernegon.webp`,
  clinic: `${PRINT}/print-projeto-gestor-consulta.webp`,
  pages: `${PRINT}/print-projeto-enerpages.webp`,
  learn: `${PRINT}/print-projeto-aprenda-aqui.webp`,
  enterprise: `${PRINT}/print-projeto-aprenda-aqui-enterprise.webp`,
  gringo: `${PRINT}/print-projeto-gringotell.webp`,
  custom: `${PRINT}/print-projeto-gestor-de-gastos.webp`,
  review: `${PRINT}/print-projeto-review-web.webp`,
  portfolio: `${PRINT}/print-projeto-portfolio-iago-vilela-ventura.webp`,
  treino: `${PRINT}/print-projeto-painel-personal-trainer.webp`,
} as const;

export const SEGMENT_SHOTS = {
  barber: { src: `${PRINT}/print-segmento-barbearias.webp`, kind: "screen" as const, fit: "cover" as const },
  clinic: { src: `${PRINT}/print-segmento-clinicas.webp`, kind: "screen" as const, fit: "cover" as const },
  law: { src: `${PRINT}/print-segmento-advogados.webp`, kind: "screen" as const, fit: "cover" as const },
  shop: { src: `${PRINT}/print-segmento-lojas.webp`, kind: "screen" as const, fit: "cover" as const },
  provider: { src: `${PRINT}/print-segmento-prestadores.webp`, kind: "screen" as const, fit: "cover" as const },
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
  SEGMENT_SHOTS.barber.src,
  SEGMENT_SHOTS.clinic.src,
  SEGMENT_SHOTS.law.src,
  SEGMENT_SHOTS.shop.src,
  SEGMENT_SHOTS.provider.src,
] as const;

export const TESTIMONIAL_AVATARS = [
  "/images/energon/fotos/cliente-1.jpg",
  "/images/energon/fotos/cliente-2.jpg",
  "/images/energon/fotos/cliente-3.jpg",
] as const;
