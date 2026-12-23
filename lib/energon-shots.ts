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
    desktop: "/images/energon/servicos/enerpages-desktop.jpg",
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
    illustration: true,
    composed: true,
  },
  pages: {
    key: "pages" as const,
    title: "Enerpages",
    desktop: "/images/energon/servicos/servico-enerpages.webp",
    example: true,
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
    illustration: true,
    composed: true,
  },
} as const;

export const SEGMENT_SHOTS = {
  barber: { src: SERVICE_SHOTS.barber.desktop, kind: "screen" as const, fit: "cover" as const },
  clinic: { src: "/images/energon/segmentos/clinicas-saude.webp", kind: "illustration" as const, labeled: true, fit: "cover" as const },
  law: { src: "/images/energon/segmentos/advogados.webp", kind: "illustration" as const, labeled: true, fit: "cover" as const },
  shop: { src: "/images/energon/segmentos/lojas-comercio.webp", kind: "example" as const, labeled: true, fit: "cover" as const },
  provider: { src: "/images/energon/segmentos/prestadores-servico.webp", kind: "example" as const, labeled: true, fit: "cover" as const },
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
  "/images/energon/servicos/enerpages-desktop.jpg",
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
