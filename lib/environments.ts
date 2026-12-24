import { BARBER_BOOKING_SHOT, BARBER_PANEL_SHOT, HOUSE_SHOTS, SEGMENT_SHOTS } from "@/lib/energon-shots";

export type EnvironmentKind = "service" | "segment";

export type Localized = { pt: string; en: string };

export type EnvironmentTheme = {
  page: string;
  ink: string;
  muted: string;
  accent: string;
  surface: string;
  hero: string;
  frame: string;
};

export type EnvironmentPoint = {
  title: Localized;
  body: Localized;
  image: string;
};

export type Environment = {
  slug: string;
  aliases: string[];
  kind: EnvironmentKind;
  titleKey: string;
  shortKey: string;
  descKey: string;
  eyebrow: Localized;
  line: Localized;
  image: string;
  imageAlt: Localized;
  imageKind: "screen" | "example" | "illustration" | "photo";
  aspect: "16 / 10" | "4 / 3";
  theme: EnvironmentTheme;
  pains: Localized[];
  points: EnvironmentPoint[];
  uses: Array<{ title: Localized; body: Localized }>;
  process: Array<{ title: Localized; body: Localized }>;
  proof: { image: string; label: Localized; kind: Environment["imageKind"] };
  faqs: Array<{ q: Localized; a: Localized }>;
  recommended?: { href: string; titleKey: string; lineKey: string; image: string; imageAlt: Localized };
  metaTitle: string;
  metaDescription: string;
};

const ENERGON = {
  page: "#f5f8fc",
  ink: "#0b1220",
  muted: "#3a4a63",
  accent: "#2563eb",
  surface: "#ffffff",
  hero: "linear-gradient(135deg, #0b1220, #1d4ed8 55%, #7c3aed)",
  frame: "#12203a",
};

const THEMES = {
  barber: { ...ENERGON, accent: "#1d4ed8", hero: "linear-gradient(145deg, #0b1220, #1e3a8a 58%, #2563eb)", frame: "#102044" },
  clinic: { ...ENERGON, accent: "#0e7490", hero: "linear-gradient(145deg, #0b1220, #155e75 52%, #0891b2)", frame: "#0f2a33" },
  pages: { ...ENERGON, accent: "#2563eb", hero: "linear-gradient(145deg, #0b1220, #1d4ed8 48%, #22d3ee)", frame: "#102848" },
  learn: { ...ENERGON, accent: "#6d28d9", hero: "linear-gradient(145deg, #0b1220, #4c1d95 55%, #7c3aed)", frame: "#1a1233" },
  enterprise: { ...ENERGON, accent: "#1c1f4a", hero: "linear-gradient(145deg, #0b1220, #1c1f4a 52%, #3d7a12)", frame: "#12152e" },
  gringo: { ...ENERGON, accent: "#0f7a45", hero: "linear-gradient(145deg, #0b1220, #0b5c38 50%, #12915a)", frame: "#0d2a1c" },
  custom: { ...ENERGON, accent: "#2563eb", hero: "linear-gradient(145deg, #020617, #0b1220 42%, #1d4ed8)", frame: "#0b1220" },
  law: { ...ENERGON, accent: "#1e3a8a", hero: "linear-gradient(145deg, #0b1220, #172554 55%, #1e40af)", frame: "#10182c" },
  shop: { ...ENERGON, accent: "#1d4ed8", hero: "linear-gradient(145deg, #0b1220, #1e3a8a 50%, #38bdf8)", frame: "#102033" },
  provider: { ...ENERGON, accent: "#0369a1", hero: "linear-gradient(145deg, #0b1220, #0c4a6e 52%, #22d3ee)", frame: "#0e2433" },
} as const;

const L = (pt: string, en: string): Localized => ({ pt, en });

const PROCESS_TITLES = [
  L("Briefing e entendimento", "Briefing and discovery"),
  L("Proposta e desenho", "Proposal and design"),
  L("Construção com acompanhamento", "Build with check-ins"),
  L("Entrega e suporte", "Delivery and support"),
] as const;

function processFor(bodies: [Localized, Localized, Localized, Localized]) {
  return PROCESS_TITLES.map((title, index) => ({ title, body: bodies[index] }));
}

const BARBER_IMAGE = HOUSE_SHOTS.barber.desktop;
const BARBER_BOOKING = BARBER_BOOKING_SHOT;
const BARBER_PANEL = BARBER_PANEL_SHOT;
const CLINIC_IMAGE = HOUSE_SHOTS.clinic.desktop;
const PAGES_IMAGE = HOUSE_SHOTS.pages.desktop;
const LEARN_IMAGE = HOUSE_SHOTS.learn.desktop;
const ENTERPRISE_IMAGE = HOUSE_SHOTS.enterprise.desktop;
const GRINGO_IMAGE = HOUSE_SHOTS.gringo.desktop;
const CUSTOM_IMAGE = HOUSE_SHOTS.custom.desktop;
const BARBER_SEGMENT = SEGMENT_SHOTS.barber.src;
const CLINIC_SEGMENT = SEGMENT_SHOTS.clinic.src;
const LAW_SEGMENT = SEGMENT_SHOTS.law.src;
const SHOP_SEGMENT = SEGMENT_SHOTS.shop.src;
const PROVIDER_SEGMENT = SEGMENT_SHOTS.provider.src;

export const SERVICE_ENVS: Environment[] = [
  {
    slug: "barbernegon",
    aliases: [],
    kind: "service",
    titleKey: "house.barber.title",
    shortKey: "house.barber.short",
    descKey: "house.barber.desc",
    eyebrow: L("um serviço ENERGON", "an ENERGON service"),
    line: L("Site com a cara da barbearia e agenda no celular.", "A barbershop site with booking on the phone."),
    image: BARBER_IMAGE,
    imageAlt: L("Tela do BARBERNEGON", "BARBERNEGON screen"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.barber,
    pains: [
      L("A agenda fica espalhada no WhatsApp.", "The schedule lives scattered across WhatsApp."),
      L("Equipe e caixa não ficam no mesmo lugar.", "Team and checkout are not in the same place."),
      L("O cliente não vê a cara da barbearia no celular.", "The client does not see the barbershop on the phone."),
    ],
    points: [
      { title: L("Agenda no celular", "Booking on the phone"), body: L("O cliente vê o horário e agenda pelo telefone.", "The client sees the time and books from the phone."), image: BARBER_BOOKING },
      { title: L("Equipe e caixa", "Team and checkout"), body: L("Agenda, equipe e caixa ficam no mesmo sistema.", "Schedule, team, and checkout stay in the same system."), image: BARBER_PANEL },
      { title: L("Clube de assinaturas", "Membership club"), body: L("O clube de assinaturas faz parte do BARBERNEGON.", "The membership club is part of BARBERNEGON."), image: BARBER_PANEL },
      { title: L("Plus+ no WhatsApp", "Plus+ on WhatsApp"), body: L("O Plus+ inclui atendimento no WhatsApp que responde e agenda.", "Plus+ includes WhatsApp replies and booking."), image: BARBER_BOOKING },
    ],
    uses: [
      { title: L("Agenda", "Schedule"), body: L("Horário visto e marcado pelo celular.", "A time seen and booked from the phone.") },
      { title: L("Equipe", "Team"), body: L("A equipe da barbearia no mesmo sistema.", "The barbershop team in the same system.") },
      { title: L("Caixa", "Checkout"), body: L("O caixa acompanha a rotina da casa.", "Checkout follows the shop routine.") },
      { title: L("Site da barbearia", "Barbershop site"), body: L("A página mostra o serviço com a cara da casa.", "The page shows the service with the shop's own look.") },
    ],
    process: processFor([
      L("Conversamos sobre a agenda, a equipe, o caixa e o jeito da barbearia aparecer.", "We talk through the schedule, the team, checkout, and how the shop should appear."),
      L("A proposta mostra o site com a cara da casa e o agendamento. Você aprova antes de avançar.", "The proposal shows the site with the shop's look and the booking. You approve before we continue."),
      L("O sistema é construído com entregas parciais para você acompanhar agenda, equipe e caixa.", "The system is built in partial deliveries so you can follow schedule, team, and checkout."),
      L("Colocamos no ar, mostramos o uso e o suporte segue por 3 meses.", "We put it live, walk through the use, and support continues for 3 months."),
    ]),
    proof: { image: BARBER_BOOKING, label: L("Tela do agendamento BARBERNEGON", "BARBERNEGON booking screen"), kind: "screen" },
    faqs: [
      { q: L("O cliente agenda pelo celular?", "Can the client book from the phone?"), a: L("Sim. O BARBERNEGON tem agendamento pelo celular.", "Yes. BARBERNEGON includes booking from the phone.") },
      { q: L("O que entra no sistema?", "What is included?"), a: L("Site com a cara da barbearia, agenda, equipe, caixa e clube de assinaturas.", "A site that looks like the shop, plus schedule, team, checkout, and a membership club.") },
      { q: L("O que o Plus+ acrescenta?", "What does Plus+ add?"), a: L("Atendimento no WhatsApp que responde e agenda.", "WhatsApp replies and booking.") },
      { q: L("Como começa?", "How does it start?"), a: L("Pelo briefing. O escopo sai dessa conversa.", "With the briefing. The scope comes out of that conversation.") },
    ],
    metaTitle: "BARBERNEGON | um serviço ENERGON",
    metaDescription: "Site com a cara da barbearia, agendamento pelo celular, agenda, equipe, caixa e clube de assinaturas.",
  },
  {
    slug: "gestor-de-consultas",
    aliases: [],
    kind: "service",
    titleKey: "house.clinic.title",
    shortKey: "house.clinic.short",
    descKey: "house.clinic.desc",
    eyebrow: L("um serviço ENERGON", "an ENERGON service"),
    line: L("Informações do paciente num lugar só.", "Patient information in one place."),
    image: CLINIC_IMAGE,
    imageAlt: L("Tela do Gestor de Consultas", "Gestor de Consultas screen"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.clinic,
    pains: [
      L("A informação do paciente fica difícil de achar.", "Patient information is hard to find."),
      L("Na hora do atendimento, o histórico não está à mão.", "At the moment of care, the history is not at hand."),
      L("A consulta não tem um registro fácil de retomar.", "The visit has no easy record to pick up again."),
    ],
    points: [
      { title: L("Paciente", "Patient"), body: L("As informações do paciente ficam num lugar só, fáceis de achar.", "Patient information stays in one place, easy to find."), image: CLINIC_IMAGE },
      { title: L("Agenda", "Schedule"), body: L("A agenda faz parte do Gestor de Consultas.", "The schedule is part of Gestor de Consultas."), image: CLINIC_IMAGE },
      { title: L("Histórico", "History"), body: L("O histórico fica junto das informações do paciente.", "The history stays with the patient information."), image: CLINIC_IMAGE },
    ],
    uses: [
      { title: L("Clínicas", "Clinics"), body: L("Para clínicas que precisam achar a informação do paciente.", "For clinics that need to find patient information.") },
      { title: L("Profissionais de saúde", "Health professionals"), body: L("Para quem atende e precisa retomar o que já foi registrado.", "For professionals who need to pick up what was already recorded.") },
      { title: L("Paciente", "Patient"), body: L("Os dados ficam juntos, sem busca espalhada.", "The data stays together, without a scattered search.") },
    ],
    process: processFor([
      L("Conversamos sobre o atendimento e o que precisa estar fácil de achar.", "We talk through the visit and what needs to be easy to find."),
      L("A proposta mostra como as informações do paciente ficam num lugar só.", "The proposal shows how patient information stays in one place."),
      L("A construção segue com entregas parciais para você acompanhar.", "The build continues with partial deliveries for you to follow."),
      L("Entregamos, mostramos o uso e o suporte segue por 3 meses.", "We deliver, walk through the use, and support continues for 3 months."),
    ]),
    proof: { image: CLINIC_IMAGE, label: L("Tela do Gestor de Consultas", "Gestor de Consultas screen"), kind: "screen" },
    faqs: [
      { q: L("Para quem é o Gestor de Consultas?", "Who is Gestor de Consultas for?"), a: L("Para clínicas e profissionais de saúde.", "For clinics and health professionals.") },
      { q: L("O que ele resolve?", "What does it solve?"), a: L("Informações do paciente num lugar só, fáceis de achar.", "Patient information in one place, easy to find.") },
      { q: L("Funciona no celular?", "Does it work on the phone?"), a: L("Sim. A solução é feita para celular, tablet e computador.", "Yes. It is made for phone, tablet, and computer.") },
      { q: L("Como peço um orçamento?", "How do I ask for a quote?"), a: L("Pelo formulário desta página ou pelo WhatsApp (12) 98700-2929.", "Through the form on this page or WhatsApp (12) 98700-2929.") },
    ],
    metaTitle: "Gestor de Consultas | um serviço ENERGON",
    metaDescription: "Informações do paciente num lugar só, fáceis de achar, para clínicas e profissionais de saúde.",
  },
  {
    slug: "enerpages",
    aliases: [],
    kind: "service",
    titleKey: "house.pages.title",
    shortKey: "house.pages.short",
    descKey: "house.pages.desc",
    eyebrow: L("um serviço ENERGON", "an ENERGON service"),
    line: L("Página própria para o link da bio.", "A page of your own for the bio link."),
    image: PAGES_IMAGE,
    imageAlt: L("Página de exemplo da Enerpages", "Enerpages example page"),
    imageKind: "example",
    aspect: "4 / 3",
    theme: THEMES.pages,
    pains: [
      L("O link da bio não explica o trabalho.", "The bio link does not explain the work."),
      L("O cliente chama sem saber o que está contratando.", "The client writes without knowing what they are hiring."),
      L("A página não mostra o serviço antes do WhatsApp.", "The page does not show the service before WhatsApp."),
    ],
    points: [
      { title: L("Página para a bio", "A page for the bio"), body: L("Um endereço próprio para o link da bio.", "An address of its own for the bio link."), image: PAGES_IMAGE },
      { title: L("Antes do WhatsApp", "Before WhatsApp"), body: L("A página explica o trabalho antes do contato.", "The page explains the work before contact."), image: PAGES_IMAGE },
      { title: L("Serviço ou negócio", "Service or business"), body: L("Serve a quem oferece um serviço ou negócio.", "It serves anyone offering a service or running a business."), image: PAGES_IMAGE },
    ],
    uses: [
      { title: L("Link da bio", "Bio link"), body: L("Um destino próprio no lugar de um link solto.", "A destination of its own instead of a loose link.") },
      { title: L("Apresentar o serviço", "Present the service"), body: L("O visitante entende o trabalho antes de chamar.", "The visitor understands the work before writing.") },
      { title: L("Prestadores e negócios", "Providers and businesses"), body: L("Para quem precisa explicar o que faz.", "For anyone who needs to explain what they do.") },
    ],
    process: processFor([
      L("Conversamos sobre o serviço que a página precisa explicar.", "We talk through the service the page needs to explain."),
      L("A proposta mostra a página própria para o link da bio.", "The proposal shows the page of your own for the bio link."),
      L("A página é construída com entregas parciais para você acompanhar.", "The page is built with partial deliveries for you to follow."),
      L("Colocamos no ar e o suporte segue por 3 meses.", "We put it live and support continues for 3 months."),
    ]),
    proof: { image: PAGES_IMAGE, label: L("Página de exemplo Enerpages", "Enerpages example page"), kind: "example" },
    faqs: [
      { q: L("A Enerpages substitui o WhatsApp?", "Does Enerpages replace WhatsApp?"), a: L("Não. Ela explica o trabalho antes do WhatsApp.", "No. It explains the work before WhatsApp.") },
      { q: L("Para quem ela serve?", "Who is it for?"), a: L("Para quem oferece um serviço ou negócio e usa o link da bio.", "For anyone offering a service or business and using a bio link.") },
      { q: L("O que a página faz?", "What does the page do?"), a: L("Dá um endereço próprio e explica o trabalho.", "It gives an address of its own and explains the work.") },
      { q: L("Como começa?", "How does it start?"), a: L("Pelo briefing, com o que a página precisa dizer.", "With the briefing, and what the page needs to say.") },
    ],
    metaTitle: "Enerpages | um serviço ENERGON",
    metaDescription: "Página própria para o link da bio que explica o trabalho antes do WhatsApp.",
  },
  {
    slug: "aprenda-aqui",
    aliases: [],
    kind: "service",
    titleKey: "house.learn.title",
    shortKey: "house.learn.short",
    descKey: "house.learn.desc",
    eyebrow: L("um serviço ENERGON", "an ENERGON service"),
    line: L("Trilhas de programação para a sala de aula.", "Programming tracks for the classroom."),
    image: LEARN_IMAGE,
    imageAlt: L("Tela do Aprenda Aqui", "Aprenda Aqui screen"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.learn,
    pains: [
      L("O aluno não vê o caminho da trilha.", "The student does not see the path of the track."),
      L("A turma perde o ritmo entre uma aula e outra.", "The class loses rhythm between one lesson and the next."),
      L("O ranking da sala não fica visível.", "The class ranking is not visible."),
    ],
    points: [
      { title: L("Trilhas", "Tracks"), body: L("HTML, CSS, JavaScript, Python e SQL em sequência.", "HTML, CSS, JavaScript, Python, and SQL in sequence."), image: LEARN_IMAGE },
      { title: L("Ofensiva", "Streak"), body: L("O aluno mantém o ritmo de estudo.", "The student keeps the study rhythm."), image: LEARN_IMAGE },
      { title: L("Ranking", "Ranking"), body: L("A sala acompanha o próprio progresso.", "The class follows its own progress."), image: LEARN_IMAGE },
    ],
    uses: [
      { title: L("Sala de aula", "Classroom"), body: L("Trilhas de programação para a turma.", "Programming tracks for the class.") },
      { title: L("Caminho do aluno", "Student path"), body: L("O aluno vê por onde seguir.", "The student sees where to go next.") },
      { title: L("Ritmo e ranking", "Rhythm and ranking"), body: L("Ofensiva e ranking ficam visíveis para a sala.", "Streak and ranking stay visible to the class.") },
    ],
    process: processFor([
      L("Conversamos sobre a turma e o que o aluno precisa ver.", "We talk through the class and what the student needs to see."),
      L("A proposta mostra trilhas, ofensiva e ranking.", "The proposal shows tracks, streak, and ranking."),
      L("A plataforma é construída com entregas parciais.", "The platform is built with partial deliveries."),
      L("Entregamos, mostramos o uso e o suporte segue por 3 meses.", "We deliver, walk through the use, and support continues for 3 months."),
    ]),
    proof: { image: LEARN_IMAGE, label: L("Tela do Aprenda Aqui", "Aprenda Aqui screen"), kind: "screen" },
    faqs: [
      { q: L("Quais trilhas existem?", "Which tracks exist?"), a: L("HTML, CSS, JavaScript, Python e SQL.", "HTML, CSS, JavaScript, Python, and SQL.") },
      { q: L("O que o aluno acompanha?", "What does the student follow?"), a: L("O caminho da trilha, a ofensiva e o ranking da turma.", "The track path, the streak, and the class ranking.") },
      { q: L("Para quem é?", "Who is it for?"), a: L("Para a sala de aula que estuda programação.", "For a classroom studying programming.") },
      { q: L("Como começa?", "How does it start?"), a: L("Pelo briefing com a turma e o objetivo.", "With a briefing about the class and the goal.") },
    ],
    metaTitle: "Aprenda Aqui | um serviço ENERGON",
    metaDescription: "Plataforma para o aluno ver o caminho, manter a ofensiva e acompanhar o ranking da turma.",
  },
  {
    slug: "aprenda-aqui-enterprise",
    aliases: [],
    kind: "service",
    titleKey: "house.enterprise.title",
    shortKey: "house.enterprise.short",
    descKey: "house.enterprise.desc",
    eyebrow: L("um serviço ENERGON", "an ENERGON service"),
    line: L("Treinamento que vira código rodando, não só certificado.", "Training that becomes running code, not only a certificate."),
    image: ENTERPRISE_IMAGE,
    imageAlt: L("Tela do Aprenda Aqui Enterprise", "Aprenda Aqui Enterprise screen"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.enterprise,
    pains: [
      L("O treinamento termina em certificado, sem código rodando.", "Training ends in a certificate, without running code."),
      L("O time não pratica com quiz, lab e simulação.", "The team does not practice with quiz, lab, and simulation."),
      L("A lacuna real do time não fica visível para quem lidera.", "The team's real gap is not visible to the people who lead."),
    ],
    points: [
      { title: L("Trilhas", "Tracks"), body: L("Gestores atribuem trilhas para o time.", "Managers assign tracks to the team."), image: ENTERPRISE_IMAGE },
      { title: L("Lab no navegador", "Lab in the browser"), body: L("O time pratica com quiz, lab e simulação.", "The team practices with quiz, lab, and simulation."), image: ENTERPRISE_IMAGE },
      { title: L("Lacuna real", "Real gap"), body: L("Líderes enxergam a lacuna real, começando por engenharia e produto.", "Leaders see the real gap, starting with engineering and product."), image: ENTERPRISE_IMAGE },
    ],
    uses: [
      { title: L("Gestores", "Managers"), body: L("Gestores atribuem trilhas.", "Managers assign tracks.") },
      { title: L("Times", "Teams"), body: L("Times praticam com quiz, lab e simulação.", "Teams practice with quiz, lab, and simulation.") },
      { title: L("Líderes", "Leaders"), body: L("Líderes enxergam a lacuna real.", "Leaders see the real gap.") },
    ],
    process: processFor([
      L("A conversa parte do que a tela mostra: trilhas, prática e a lacuna do time.", "The conversation starts from what the screen shows: tracks, practice, and the team's gap."),
      L("A proposta fica no que o Aprenda Aqui Enterprise já apresenta.", "The proposal stays with what Aprenda Aqui Enterprise already presents."),
      L("O combinado segue o que gestores, times e líderes precisam ver.", "The agreed work follows what managers, teams, and leaders need to see."),
      L("A entrega mostra a tela e o contato segue pelo WhatsApp.", "Delivery shows the screen, and contact continues on WhatsApp."),
    ]),
    proof: { image: ENTERPRISE_IMAGE, label: L("Tela do Aprenda Aqui Enterprise", "Aprenda Aqui Enterprise screen"), kind: "screen" },
    faqs: [
      { q: L("O que o treinamento vira?", "What does the training become?"), a: L("Código rodando, não só certificado.", "Running code, not only a certificate.") },
      { q: L("O que o time pratica?", "What does the team practice?"), a: L("Quiz, lab e simulação.", "Quiz, lab, and simulation.") },
      { q: L("O que os líderes enxergam?", "What do leaders see?"), a: L("A lacuna real, começando por engenharia e produto.", "The real gap, starting with engineering and product.") },
      { q: L("Como começa?", "How does it start?"), a: L("Pelo contato desta página ou pelo WhatsApp (12) 98700-2929.", "Through the contact on this page or WhatsApp (12) 98700-2929.") },
    ],
    metaTitle: "Aprenda Aqui Enterprise | um serviço ENERGON",
    metaDescription: "Treinamento que vira código rodando, não só certificado.",
  },
  {
    slug: "gringotell",
    aliases: [],
    kind: "service",
    titleKey: "house.gringo.title",
    shortKey: "house.gringo.short",
    descKey: "house.gringo.desc",
    eyebrow: L("um serviço ENERGON", "an ENERGON service"),
    line: L("Viva no Brasil, não só visite.", "Live in Brazil, don't only visit."),
    image: GRINGO_IMAGE,
    imageAlt: L("Tela do GringoTell", "GringoTell screen"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.gringo,
    pains: [
      L("Viver no Brasil pede mais do que visitar.", "Living in Brazil asks for more than a visit."),
      L("Saúde, burocracia e vida cotidiana pedem especialistas verificados.", "Health, bureaucracy, and daily life ask for verified specialists."),
      L("Os guias não bastam quando a pessoa precisa de ajuda humana.", "The guides are not enough when someone needs human help."),
    ],
    points: [
      { title: L("Guias gratuitos", "Free guides"), body: L("Playbooks gratuitos para CPF, médicos, banco e mais.", "Free playbooks for CPF, doctors, bank, and more."), image: GRINGO_IMAGE },
      { title: L("Serviços", "Services"), body: L("Ajuda em saúde e burocracia com locais verificados.", "Help with health and bureaucracy through verified places."), image: GRINGO_IMAGE },
      { title: L("Especialistas verificados", "Verified specialists"), body: L("Brasileiros bilíngues prontos para ajudar presencialmente.", "Bilingual Brazilians ready to help in person."), image: GRINGO_IMAGE },
    ],
    uses: [
      { title: L("Guias", "Guides"), body: L("Guias gratuitos + ajuda humana quando precisar.", "Free guides + human help when needed.") },
      { title: L("Serviços", "Services"), body: L("Contrate especialistas brasileiros verificados.", "Hire verified Brazilian specialists.") },
      { title: L("Pacotes", "Packages"), body: L("Pacotes.", "Packages.") },
    ],
    process: processFor([
      L("A conversa parte do que a tela mostra: guias, serviços e especialistas verificados.", "The conversation starts from what the screen shows: guides, services, and verified specialists."),
      L("A proposta fica no que o GringoTell já apresenta.", "The proposal stays with what GringoTell already presents."),
      L("O combinado segue guias gratuitos e ajuda humana quando precisar.", "The agreed work follows free guides and human help when needed."),
      L("A entrega mostra a tela e o contato segue pelo WhatsApp.", "Delivery shows the screen, and contact continues on WhatsApp."),
    ]),
    proof: { image: GRINGO_IMAGE, label: L("Tela do GringoTell", "GringoTell screen"), kind: "screen" },
    faqs: [
      { q: L("Para quem é?", "Who is it for?"), a: L("Para quem vai viver no Brasil, não só visitar.", "For people who will live in Brazil, not only visit.") },
      { q: L("O que dá para contratar?", "What can be hired?"), a: L("Especialistas brasileiros verificados para saúde, burocracia e vida cotidiana.", "Verified Brazilian specialists for health, bureaucracy, and daily life.") },
      { q: L("O que é gratuito?", "What is free?"), a: L("Guias gratuitos e playbooks gratuitos.", "Free guides and free playbooks.") },
      { q: L("Como começa?", "How does it start?"), a: L("Pelo contato desta página ou pelo WhatsApp (12) 98700-2929.", "Through the contact on this page or WhatsApp (12) 98700-2929.") },
    ],
    metaTitle: "GringoTell | um serviço ENERGON",
    metaDescription: "Especialistas brasileiros verificados para viver no Brasil, não só visitar.",
  },
  {
    slug: "sistemas-sob-medida",
    aliases: [],
    kind: "service",
    titleKey: "house.custom.title",
    shortKey: "house.custom.short",
    descKey: "house.custom.desc",
    eyebrow: L("um serviço ENERGON", "an ENERGON service"),
    line: L("Sistema feito para a regra do seu negócio.", "A system built around your business rules."),
    image: CUSTOM_IMAGE,
    imageAlt: L("Tela de sistema sob medida", "Custom system screen"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.custom,
    pains: [
      L("A regra do negócio não cabe num sistema pronto.", "The business rule does not fit a ready-made system."),
      L("Organização, venda e atendimento ficam separados.", "Organization, sales, and service stay apart."),
      L("A imagem profissional não acompanha o serviço.", "The professional image does not follow the service."),
    ],
    points: [
      { title: L("Regra do negócio", "Business rule"), body: L("O sistema segue a regra do seu negócio.", "The system follows your business rule."), image: CUSTOM_IMAGE },
      { title: L("Operação", "Operations"), body: L("Organização, vendas e atendimento entram no mesmo trabalho.", "Organization, sales, and service belong to the same work."), image: CUSTOM_IMAGE },
      { title: L("Imagem profissional", "Professional image"), body: L("Sites sob medida também entram quando a presença precisa acompanhar o serviço.", "Custom sites also enter when the presence needs to follow the service."), image: CUSTOM_IMAGE },
    ],
    uses: [
      { title: L("Organização", "Organization"), body: L("A rotina do negócio num sistema feito para ela.", "The business routine in a system made for it.") },
      { title: L("Vendas", "Sales"), body: L("O sistema acompanha a venda do jeito que ela acontece.", "The system follows the sale the way it happens.") },
      { title: L("Atendimento", "Service"), body: L("O atendimento fica no mesmo desenho da operação.", "Service stays in the same design as the operation.") },
      { title: L("Sites sob medida", "Custom sites"), body: L("A imagem profissional entra junto com o sistema.", "The professional image comes with the system.") },
    ],
    process: processFor([
      L("O briefing define a dor, o objetivo e a regra que o sistema precisa seguir.", "The briefing defines the pain, the goal, and the rule the system must follow."),
      L("A proposta traz a solução, o orçamento e o visual. Você aprova antes de avançar.", "The proposal brings the solution, the quote, and the visual. You approve before we continue."),
      L("A construção segue com entregas parciais para você pedir ajustes.", "The build continues with partial deliveries so you can ask for adjustments."),
      L("Colocamos no ar, treinamos a equipe e o suporte segue por 3 meses.", "We put it live, train the team, and support continues for 3 months."),
    ]),
    proof: { image: CUSTOM_IMAGE, label: L("Tela de sistema sob medida", "Custom system screen"), kind: "screen" },
    faqs: [
      { q: L("Quando entra um sistema sob medida?", "When does a custom system enter?"), a: L("Quando a regra do negócio não cabe num produto pronto.", "When the business rule does not fit a ready product.") },
      { q: L("O que ele cobre?", "What does it cover?"), a: L("Organização, vendas, atendimento e imagem profissional.", "Organization, sales, service, and a professional image.") },
      { q: L("O sistema fica comigo?", "Does the system stay mine?"), a: L("Sim. O sistema é seu, sem surpresa e sem dependência.", "Yes. The system is yours, with no surprise and no lock-in.") },
      { q: L("Qual é o prazo?", "What is the timeline?"), a: L("O prazo é definido depois do briefing.", "The timeline is set after the briefing.") },
    ],
    metaTitle: "Sistemas sob medida | um serviço ENERGON",
    metaDescription: "Sistemas e sites sob medida para organização, vendas, atendimento e imagem profissional.",
  },
];

const serviceBySlug = Object.fromEntries(SERVICE_ENVS.map((item) => [item.slug, item]));

export const SEGMENT_ENVS: Environment[] = [
  {
    slug: "barbearias",
    aliases: [],
    kind: "segment",
    titleKey: "segments.barber.title",
    shortKey: "segments.barber.line",
    descKey: "segments.barber.service",
    eyebrow: L("Para barbearias", "For barbershops"),
    line: L("Agenda, equipe e caixa no lugar da conversa espalhada.", "Schedule, team, and checkout in place of a scattered chat."),
    image: BARBER_SEGMENT,
    imageAlt: L("Tela de agendamento do BARBERNEGON para barbearias", "BARBERNEGON booking screen for barbershops"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.barber,
    pains: [
      L("A agenda fica no WhatsApp e no papel.", "The schedule lives on WhatsApp and on paper."),
      L("Equipe e caixa não acompanham o mesmo horário.", "Team and checkout do not follow the same hours."),
      L("O cliente não vê a barbearia antes de marcar.", "The client does not see the shop before booking."),
    ],
    points: serviceBySlug.barbernegon.points.map((point) => ({ ...point, image: BARBER_SEGMENT })),
    uses: [],
    process: processFor([
      L("Conversamos sobre a agenda, a equipe e o caixa da barbearia.", "We talk through the shop schedule, team, and checkout."),
      L("A proposta mostra o BARBERNEGON para a casa. Você aprova antes de avançar.", "The proposal shows BARBERNEGON for the shop. You approve before we continue."),
      L("A implantação segue com entregas parciais para a equipe acompanhar.", "Rollout continues with partial deliveries so the team can follow."),
      L("Colocamos no ar, mostramos o uso e o suporte segue por 3 meses.", "We put it live, walk through the use, and support continues for 3 months."),
    ]),
    proof: { image: BARBER_SEGMENT, label: L("Tela do BARBERNEGON, serviço que atende barbearias", "BARBERNEGON screen, the service for barbershops"), kind: "screen" },
    faqs: [
      { q: L("Qual serviço atende barbearias?", "Which service serves barbershops?"), a: L("O BARBERNEGON: site com a cara da barbearia e agenda no celular.", "BARBERNEGON: a site that looks like the shop, with booking on the phone.") },
      { q: L("O que a barbearia passa a ter?", "What does the shop get?"), a: L("Agenda, equipe, caixa e clube de assinaturas no mesmo sistema.", "Schedule, team, checkout, and a membership club in the same system.") },
      { q: L("Dá para falar antes?", "Can we talk first?"), a: L("Sim. O contato desta página e o WhatsApp (12) 98700-2929 abrem a conversa.", "Yes. The form on this page and WhatsApp (12) 98700-2929 open the conversation.") },
    ],
    recommended: { href: "/servicos/barbernegon", titleKey: "house.barber.title", lineKey: "segments.barber.service", image: BARBER_IMAGE, imageAlt: L("Tela do BARBERNEGON", "BARBERNEGON screen") },
    metaTitle: "Barbearias | Energon",
    metaDescription: "Agenda, equipe e caixa para barbearias, atendidas pelo BARBERNEGON.",
  },
  {
    slug: "clinicas-e-saude",
    aliases: ["clinicas"],
    kind: "segment",
    titleKey: "segments.clinic.title",
    shortKey: "segments.clinic.line",
    descKey: "segments.clinic.service",
    eyebrow: L("Para clínicas e profissionais de saúde", "For clinics and health professionals"),
    line: L("A informação do paciente precisa estar fácil de achar no atendimento.", "Patient information needs to be easy to find during care."),
    image: CLINIC_SEGMENT,
    imageAlt: L("Tela do Gestor de Consultas para clínicas", "Gestor de Consultas screen for clinics"),
    imageKind: "screen",
    aspect: "4 / 3",
    theme: THEMES.clinic,
    pains: [
      L("A informação do paciente não aparece na hora.", "Patient information does not appear in time."),
      L("O histórico fica difícil de retomar.", "The history is hard to pick up again."),
      L("O atendimento começa procurando o que já deveria estar junto.", "The visit starts by searching for what should already be together."),
    ],
    points: serviceBySlug["gestor-de-consultas"].points.map((point) => ({ ...point, image: CLINIC_SEGMENT })),
    uses: [],
    process: processFor([
      L("Conversamos sobre o atendimento e o que precisa estar fácil de achar.", "We talk through the visit and what needs to be easy to find."),
      L("A proposta mostra o Gestor de Consultas para a clínica ou o profissional.", "The proposal shows Gestor de Consultas for the clinic or the professional."),
      L("A implantação segue com entregas parciais para você acompanhar.", "Rollout continues with partial deliveries for you to follow."),
      L("Entregamos, mostramos o uso e o suporte segue por 3 meses.", "We deliver, walk through the use, and support continues for 3 months."),
    ]),
    proof: { image: CLINIC_SEGMENT, label: L("Tela do Gestor de Consultas, serviço que atende clínicas", "Gestor de Consultas screen, the service for clinics"), kind: "screen" },
    faqs: [
      { q: L("Qual serviço atende clínicas?", "Which service serves clinics?"), a: L("O Gestor de Consultas, com as informações do paciente num lugar só.", "Gestor de Consultas, with patient information in one place.") },
      { q: L("Serve para profissional de saúde?", "Does it serve a health professional?"), a: L("Sim. Clínicas e profissionais de saúde.", "Yes. Clinics and health professionals.") },
      { q: L("Como peço uma conversa?", "How do I ask for a conversation?"), a: L("Pelo formulário desta página ou pelo WhatsApp (12) 98700-2929.", "Through the form on this page or WhatsApp (12) 98700-2929.") },
    ],
    recommended: { href: "/servicos/gestor-de-consultas", titleKey: "house.clinic.title", lineKey: "segments.clinic.service", image: CLINIC_IMAGE, imageAlt: L("Tela do Gestor de Consultas", "Gestor de Consultas screen") },
    metaTitle: "Clínicas e saúde | Energon",
    metaDescription: "Informação do paciente fácil de achar, atendida pelo Gestor de Consultas.",
  },
  {
    slug: "advogados",
    aliases: [],
    kind: "segment",
    titleKey: "segments.law.title",
    shortKey: "segments.law.line",
    descKey: "segments.law.service",
    eyebrow: L("Para escritórios de advocacia", "For law offices"),
    line: L("Presença clara e um sistema feito para a rotina do escritório.", "A clear presence and a system made for the office routine."),
    image: LAW_SEGMENT,
    imageAlt: L("Página de exemplo para escritório de advocacia", "Example page for a law office"),
    imageKind: "example",
    aspect: "4 / 3",
    theme: THEMES.law,
    pains: [
      L("O escritório precisa de presença clara.", "The office needs a clear presence."),
      L("A rotina pede um sistema feito para ela.", "The routine asks for a system made for it."),
      L("Site e operação não podem seguir caminhos separados.", "Site and operation cannot follow separate paths."),
    ],
    points: [
      { title: L("Presença do escritório", "Office presence"), body: L("O site sob medida apresenta o escritório com clareza.", "The custom site presents the office clearly."), image: LAW_SEGMENT },
      { title: L("Rotina própria", "Own routine"), body: L("O sistema segue a regra do escritório, quando ela não cabe num produto pronto.", "The system follows the office rule when it does not fit a ready product."), image: LAW_SEGMENT },
      { title: L("Organização e atendimento", "Organization and service"), body: L("Organização, atendimento e imagem profissional entram no mesmo trabalho.", "Organization, service, and professional image belong to the same work."), image: LAW_SEGMENT },
    ],
    uses: [],
    process: processFor([
      L("O briefing cobre a presença do escritório e a rotina que o sistema precisa seguir.", "The briefing covers the office presence and the routine the system must follow."),
      L("A proposta traz sistemas e sites sob medida. Você aprova antes de avançar.", "The proposal brings custom systems and sites. You approve before we continue."),
      L("A construção segue com entregas parciais para o escritório pedir ajustes.", "The build continues with partial deliveries so the office can ask for adjustments."),
      L("Colocamos no ar e o suporte segue por 3 meses.", "We put it live and support continues for 3 months."),
    ]),
    proof: { image: LAW_SEGMENT, label: L("Página de exemplo do segmento Advogados", "Lawyers segment example page"), kind: "example" },
    faqs: [
      { q: L("Qual serviço atende escritórios?", "Which service serves law offices?"), a: L("Sistemas e sites sob medida, quando a rotina não cabe num produto pronto.", "Custom systems and sites, when the routine does not fit a ready product.") },
      { q: L("O site entra junto?", "Does the site come with it?"), a: L("Sim. Sistemas e sites sob medida cobrem presença e operação.", "Yes. Custom systems and sites cover presence and operation.") },
      { q: L("Como começa?", "How does it start?"), a: L("Pelo briefing da rotina do escritório.", "With a briefing of the office routine.") },
    ],
    recommended: { href: "/servicos/sistemas-sob-medida", titleKey: "house.custom.title", lineKey: "segments.law.service", image: CUSTOM_IMAGE, imageAlt: L("Tela de sistemas e sites sob medida", "Custom systems and sites screen") },
    metaTitle: "Advogados | Energon",
    metaDescription: "Presença clara e sistema sob medida para escritórios de advocacia.",
  },
  {
    slug: "lojas-e-comercio",
    aliases: ["lojas"],
    kind: "segment",
    titleKey: "segments.shop.title",
    shortKey: "segments.shop.line",
    descKey: "segments.shop.service",
    eyebrow: L("Para lojas e comércio", "For shops and retail"),
    line: L("Venda, estoque e atendimento pedem um lugar só.", "Sales, stock, and service need one place."),
    image: SHOP_SEGMENT,
    imageAlt: L("Página de exemplo de loja e comércio", "Shop and retail example page"),
    imageKind: "example",
    aspect: "4 / 3",
    theme: THEMES.shop,
    pains: [
      L("A venda fica separada do estoque.", "The sale stays apart from stock."),
      L("O atendimento não acompanha o que foi vendido.", "Service does not follow what was sold."),
      L("A planilha solta não segura a operação.", "A loose spreadsheet does not hold the operation."),
    ],
    points: [
      { title: L("Venda", "Sales"), body: L("O sistema sob medida acompanha a venda do comércio.", "The custom system follows the shop's sale."), image: SHOP_SEGMENT },
      { title: L("Estoque e operação", "Stock and operations"), body: L("Estoque entra na organização do mesmo sistema.", "Stock belongs to the organization of the same system."), image: SHOP_SEGMENT },
      { title: L("Atendimento", "Service"), body: L("O atendimento fica no mesmo fluxo da venda.", "Service stays in the same flow as the sale."), image: SHOP_SEGMENT },
    ],
    uses: [],
    process: processFor([
      L("O briefing cobre venda, estoque e atendimento do comércio.", "The briefing covers sales, stock, and service for the shop."),
      L("A proposta traz sistemas e sites sob medida para um lugar só.", "The proposal brings custom systems and sites for one place."),
      L("A construção segue com entregas parciais para você acompanhar a operação.", "The build continues with partial deliveries so you can follow the operation."),
      L("Colocamos no ar e o suporte segue por 3 meses.", "We put it live and support continues for 3 months."),
    ]),
    proof: { image: SHOP_SEGMENT, label: L("Página de exemplo de lojas e comércio", "Shops and retail example page"), kind: "example" },
    faqs: [
      { q: L("Qual serviço atende lojas?", "Which service serves shops?"), a: L("Sistemas e sites sob medida para venda, estoque e atendimento.", "Custom systems and sites for sales, stock, and service.") },
      { q: L("Precisa sair da planilha?", "Does the shop need to leave the spreadsheet?"), a: L("O pedido deste segmento é um lugar só, sem planilha solta.", "This segment asks for one place, without a loose spreadsheet.") },
      { q: L("Como peço um orçamento?", "How do I ask for a quote?"), a: L("Pelo formulário desta página ou pelo WhatsApp (12) 98700-2929.", "Through the form on this page or WhatsApp (12) 98700-2929.") },
    ],
    recommended: { href: "/servicos/sistemas-sob-medida", titleKey: "house.custom.title", lineKey: "segments.shop.service", image: CUSTOM_IMAGE, imageAlt: L("Tela de sistemas e sites sob medida", "Custom systems and sites screen") },
    metaTitle: "Lojas e comércio | Energon",
    metaDescription: "Venda, estoque e atendimento num lugar só, com sistemas e sites sob medida.",
  },
  {
    slug: "prestadores-de-servico",
    aliases: ["prestadores"],
    kind: "segment",
    titleKey: "segments.provider.title",
    shortKey: "segments.provider.line",
    descKey: "segments.provider.service",
    eyebrow: L("Para prestadores de serviço", "For service providers"),
    line: L("O cliente chega pelo link da bio e precisa entender o trabalho.", "The client arrives from the bio link and needs to understand the work."),
    image: PROVIDER_SEGMENT,
    imageAlt: L("Página de exemplo para prestadores de serviço", "Example page for service providers"),
    imageKind: "example",
    aspect: "4 / 3",
    theme: THEMES.provider,
    pains: [
      L("O link da bio não explica o serviço.", "The bio link does not explain the service."),
      L("O cliente chama antes de entender o trabalho.", "The client writes before understanding the work."),
      L("A apresentação depende só da conversa.", "The presentation depends only on the conversation."),
    ],
    points: serviceBySlug.enerpages.points.map((point) => ({ ...point, image: PROVIDER_SEGMENT })),
    uses: [],
    process: processFor([
      L("Conversamos sobre o serviço que a página da bio precisa explicar.", "We talk through the service the bio page needs to explain."),
      L("A proposta mostra a Enerpages para o prestador. Você aprova antes de avançar.", "The proposal shows Enerpages for the provider. You approve before we continue."),
      L("A página é construída com entregas parciais para você acompanhar.", "The page is built with partial deliveries for you to follow."),
      L("Colocamos no ar e o suporte segue por 3 meses.", "We put it live and support continues for 3 months."),
    ]),
    proof: { image: PROVIDER_SEGMENT, label: L("Página de exemplo Enerpages, serviço que atende prestadores", "Enerpages example page, the service for providers"), kind: "example" },
    faqs: [
      { q: L("Qual serviço atende prestadores?", "Which service serves providers?"), a: L("A Enerpages: página própria para o link da bio.", "Enerpages: a page of your own for the bio link.") },
      { q: L("O cliente entende o trabalho antes de chamar?", "Does the client understand the work before writing?"), a: L("Esse é o papel da página: explicar o trabalho antes do WhatsApp.", "That is the page's role: to explain the work before WhatsApp.") },
      { q: L("Como começa?", "How does it start?"), a: L("Pelo briefing do serviço que a página precisa explicar.", "With a briefing of the service the page needs to explain.") },
    ],
    recommended: { href: "/servicos/enerpages", titleKey: "house.pages.title", lineKey: "segments.provider.service", image: PAGES_IMAGE, imageAlt: L("Página de exemplo da Enerpages", "Enerpages example page") },
    metaTitle: "Prestadores de serviço | Energon",
    metaDescription: "Página própria para o prestador explicar o trabalho antes do WhatsApp, com a Enerpages.",
  },
];

export function findServiceEnv(slug: string) {
  return SERVICE_ENVS.find((item) => item.slug === slug || item.aliases.includes(slug));
}

export function findSegmentEnv(slug: string) {
  return SEGMENT_ENVS.find((item) => item.slug === slug || item.aliases.includes(slug));
}

export function pick(value: Localized, language: "pt" | "en") {
  return language === "en" ? value.en : value.pt;
}

export const SERVICE_HREF = {
  barber: "/servicos/barbernegon",
  clinic: "/servicos/gestor-de-consultas",
  pages: "/servicos/enerpages",
  learn: "/servicos/aprenda-aqui",
  enterprise: "/servicos/aprenda-aqui-enterprise",
  gringo: "/servicos/gringotell",
  custom: "/servicos/sistemas-sob-medida",
} as const;

export const HOUSE_SERVICES = [
  { key: "barber", title: "house.barber.title", short: "house.barber.short" },
  { key: "clinic", title: "house.clinic.title", short: "house.clinic.short" },
  { key: "pages", title: "house.pages.title", short: "house.pages.short" },
  { key: "learn", title: "house.learn.title", short: "house.learn.short" },
  { key: "enterprise", title: "house.enterprise.title", short: "house.enterprise.short" },
  { key: "gringo", title: "house.gringo.title", short: "house.gringo.short" },
  { key: "custom", title: "house.custom.title", short: "house.custom.short" },
] as const;

export type HouseServiceKey = (typeof HOUSE_SERVICES)[number]["key"];

export const SEGMENT_HREF = {
  barber: "/segmentos/barbearias",
  clinic: "/segmentos/clinicas-e-saude",
  law: "/segmentos/advogados",
  shop: "/segmentos/lojas-e-comercio",
  provider: "/segmentos/prestadores-de-servico",
} as const;
