import { HOUSE_SHOTS } from "@/lib/energon-shots";

export type EnvironmentKind = "service" | "segment";

export type EnvironmentTheme = {
  page: string;
  ink: string;
  muted: string;
  accent: string;
  surface: string;
  hero: string;
};

export type Environment = {
  slug: string;
  kind: EnvironmentKind;
  titleKey: string;
  shortKey: string;
  descKey: string;
  image: string;
  theme: EnvironmentTheme;
  pains: string[];
  points: Array<{ title: string; body: string; image: string }>;
};

const ENERGON: EnvironmentTheme = {
  page: "#f5f8fc",
  ink: "#0b1220",
  muted: "#3a4a63",
  accent: "#2563eb",
  surface: "#ffffff",
  hero: "#e7f0fb",
};

export const SERVICE_ENVS: Environment[] = [
  {
    slug: "barbernegon",
    kind: "service",
    titleKey: "house.barber.title",
    shortKey: "house.barber.short",
    descKey: "house.barber.desc",
    image: HOUSE_SHOTS.barber.desktop,
    theme: { page: "#f4f1ec", ink: "#14110e", muted: "#5c534c", accent: "#1d1a17", surface: "#fffdf9", hero: "#1d1a17" },
    pains: ["Agenda espalhada no WhatsApp.", "Equipe e caixa sem um lugar só.", "Cliente sem a cara da barbearia no celular."],
    points: [
      { title: "Agenda no celular", body: "O cliente vê o horário e agenda pelo telefone.", image: HOUSE_SHOTS.barber.desktop },
      { title: "Equipe e caixa", body: "A rotina da barbearia fica no mesmo sistema.", image: "/images/energon/servicos/servico-barbernegon-agendamento.webp" },
      { title: "Site com a cara da casa", body: "A página mostra o serviço antes do primeiro contato.", image: HOUSE_SHOTS.barber.desktop },
    ],
  },
  {
    slug: "gestor-de-consultas",
    kind: "service",
    titleKey: "house.clinic.title",
    shortKey: "house.clinic.short",
    descKey: "house.clinic.desc",
    image: HOUSE_SHOTS.clinic.desktop,
    theme: { page: "#f3faf6", ink: "#0b1220", muted: "#3d5c52", accent: "#0f7a4a", surface: "#ffffff", hero: "#e7f4ec" },
    pains: ["Informação do paciente difícil de achar.", "Histórico espalhado na hora do atendimento.", "Consulta sem um registro fácil de retomar."],
    points: [
      { title: "Paciente num lugar só", body: "Os dados ficam juntos e fáceis de encontrar.", image: HOUSE_SHOTS.clinic.desktop },
      { title: "Consultas registradas", body: "Datas e evolução ficam organizadas em sequência.", image: HOUSE_SHOTS.clinic.desktop },
      { title: "Anotações do atendimento", body: "O profissional retoma o que já foi registrado.", image: HOUSE_SHOTS.clinic.desktop },
    ],
  },
  {
    slug: "enerpages",
    kind: "service",
    titleKey: "house.pages.title",
    shortKey: "house.pages.short",
    descKey: "house.pages.desc",
    image: HOUSE_SHOTS.pages.desktop,
    theme: { page: "#f7f4ee", ink: "#1c1915", muted: "#5e564c", accent: "#9a4b2f", surface: "#fffdf8", hero: "#efe6d8" },
    pains: ["O link da bio não explica o trabalho.", "O cliente chama sem saber o que está contratando.", "A página não mostra o serviço antes do WhatsApp."],
    points: [
      { title: "Página para a bio", body: "Um endereço próprio para explicar o serviço.", image: HOUSE_SHOTS.pages.desktop },
      { title: "Antes do contato", body: "O visitante entende o trabalho antes de chamar.", image: HOUSE_SHOTS.pages.desktop },
      { title: "Para quem oferece um serviço", body: "Serve a quem precisa apresentar o próprio negócio.", image: HOUSE_SHOTS.pages.desktop },
    ],
  },
  {
    slug: "aprenda-aqui",
    kind: "service",
    titleKey: "house.learn.title",
    shortKey: "house.learn.short",
    descKey: "house.learn.desc",
    image: HOUSE_SHOTS.learn.desktop,
    theme: { page: "#f6f8f4", ink: "#142016", muted: "#4d5c50", accent: "#1f7a3a", surface: "#ffffff", hero: "#e7f3ea" },
    pains: ["O aluno não vê o caminho da trilha.", "A turma perde o ritmo entre uma aula e outra.", "O ranking da sala não fica visível."],
    points: [
      { title: "Trilhas", body: "HTML, CSS, JavaScript, Python e SQL em sequência.", image: HOUSE_SHOTS.learn.desktop },
      { title: "Ofensiva", body: "O aluno mantém o ritmo de estudo da turma.", image: HOUSE_SHOTS.learn.desktop },
      { title: "Ranking", body: "A sala acompanha o próprio progresso.", image: HOUSE_SHOTS.learn.desktop },
    ],
  },
  {
    slug: "sistemas-sob-medida",
    kind: "service",
    titleKey: "house.custom.title",
    shortKey: "house.custom.short",
    descKey: "house.custom.desc",
    image: HOUSE_SHOTS.custom.desktop,
    theme: ENERGON,
    pains: ["A regra do negócio não cabe num sistema pronto.", "Venda, atendimento e operação ficam separados.", "A imagem profissional não acompanha o serviço."],
    points: [
      { title: "Regra do negócio", body: "O sistema segue o jeito como a operação funciona.", image: HOUSE_SHOTS.custom.desktop },
      { title: "Operação", body: "Organização, vendas e atendimento no mesmo fluxo.", image: HOUSE_SHOTS.custom.desktop },
      { title: "Painel", body: "A equipe trabalha com a informação no lugar certo.", image: HOUSE_SHOTS.custom.desktop },
    ],
  },
];

export const SEGMENT_ENVS: Environment[] = [
  {
    slug: "barbearias",
    kind: "segment",
    titleKey: "segments.barber.title",
    shortKey: "segments.barber.line",
    descKey: "segments.barber.service",
    image: HOUSE_SHOTS.barber.desktop,
    theme: SERVICE_ENVS[0].theme,
    pains: ["Agenda, equipe e caixa espalhados no WhatsApp e no papel."],
    points: SERVICE_ENVS[0].points,
  },
  {
    slug: "clinicas",
    kind: "segment",
    titleKey: "segments.clinic.title",
    shortKey: "segments.clinic.line",
    descKey: "segments.clinic.service",
    image: HOUSE_SHOTS.clinic.desktop,
    theme: SERVICE_ENVS[1].theme,
    pains: ["Informação do paciente difícil de achar na hora do atendimento."],
    points: SERVICE_ENVS[1].points,
  },
  {
    slug: "advogados",
    kind: "segment",
    titleKey: "segments.law.title",
    shortKey: "segments.law.line",
    descKey: "segments.law.service",
    image: HOUSE_SHOTS.custom.desktop,
    theme: ENERGON,
    pains: ["O escritório precisa de presença clara e de um sistema feito para a própria rotina."],
    points: SERVICE_ENVS[4].points,
  },
  {
    slug: "lojas",
    kind: "segment",
    titleKey: "segments.shop.title",
    shortKey: "segments.shop.line",
    descKey: "segments.shop.service",
    image: HOUSE_SHOTS.custom.desktop,
    theme: ENERGON,
    pains: ["Venda, estoque e atendimento pedem um lugar só, sem planilha solta."],
    points: SERVICE_ENVS[4].points,
  },
  {
    slug: "prestadores",
    kind: "segment",
    titleKey: "segments.provider.title",
    shortKey: "segments.provider.line",
    descKey: "segments.provider.service",
    image: HOUSE_SHOTS.pages.desktop,
    theme: SERVICE_ENVS[2].theme,
    pains: ["O cliente chega pelo link da bio e precisa entender o trabalho antes de chamar."],
    points: SERVICE_ENVS[2].points,
  },
];

export const SERVICE_HREF = {
  barber: "/servicos/barbernegon",
  clinic: "/servicos/gestor-de-consultas",
  pages: "/servicos/enerpages",
  learn: "/servicos/aprenda-aqui",
  custom: "/servicos/sistemas-sob-medida",
} as const;

export const SEGMENT_HREF = {
  barber: "/segmentos/barbearias",
  clinic: "/segmentos/clinicas",
  law: "/segmentos/advogados",
  shop: "/segmentos/lojas",
  provider: "/segmentos/prestadores",
} as const;
