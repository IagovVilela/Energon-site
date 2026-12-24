# Prompt para o agente — Redesign da página da Energon inspirado na Healthus.ai

> Como usar: cole este documento inteiro para o agente responsável pela página da Energon. Ele foi montado a partir da análise do vídeo da página atual da Energon (localhost, 35s), do HTML salvo da referência (`healthus_ai.html`, 662 KB) e da navegação completa em https://healthus.ai em 22/12/2026.

---

## PROMPT (copiar daqui)

Você é o agente responsável por ajustar a página institucional da **Energon** (sites e sistemas para pequenos negócios). Sua tarefa é refazer o visual, as animações, o motion e a UX da página atual seguindo o padrão da página de referência **https://healthus.ai**, que eu analisei em detalhe. Não copie textos, logo, imagens, vídeos ou qualquer asset da referência: replique o **sistema de design e o comportamento** (layout, ritmo, motion, interações) aplicando o conteúdo, a marca e os serviços da Energon. O resultado não pode ter "cara de IA" nem parecer template genérico: tem que parecer uma página premium feita sob medida, como a referência.

### 1. O que a referência faz (síntese da análise)

**Sistema visual**
- Fundo off-white azulado (`#F5F8FC` / `#EEF3FA`), texto em azul-marinho quase preto (`#0B1220`), texto secundário cinza-azulado (`#5B6B82`), superfícies azuladas pálidas (`#E3EDFB`, `#D6F3FB`, `#EEF6FF`), bordas finas cinza-azuladas (`#C7D5E8`), azul de ação (`#2563EB` / `#1D4ED8`) e ciano luminoso de destaque (`#22D3EE`, `#A5F3FC`). Uma única seção escura azul-marinho profundo (`#0B1220` com brilho radial azul-violeta) e, no máximo, um acento quente raro.
- Tipografia display **condensada, alta e estreita**, com **mistura de peso regular + bold na mesma frase** e trechos em caixa alta. Corpo em sans humanista leve. Eyebrows pequenos no padrão `{ Rótulo }`. Escala aproximada em desktop grande: H1 64–72px/1.05, H2 56–64px/1.05, H3 24–32px, corpo 19–22px/1.35, meta 14–16px. Tracking display levemente apertado.
- Grid com margens laterais generosas (coluna útil ~78% em tela grande), seções muito arejadas (respiro vertical de 140–220px), títulos ocupando metade esquerda e texto de apoio em coluna estreita oposta.
- Botões e chips em **pílula total**; cards com raio 16–24px; imagens 20–28px; bordas finas; sombras muito difusas e baixas, com tinta azul (quase glow), nunca sombra dura.
- Assinaturas gráficas: (a) brilho/blur ciano atrás de parte do título, como marca-texto desfocado; (b) **linha em gradiente ciano→azul→violeta contínua** que atravessa a página inteira, faz curvas, tem nós/pontos por seção e um **ponto brilhante ciano que viaja conforme o scroll**; (c) o símbolo da marca em três tratamentos — 3D gigante no hero, halftone de pontinhos numa seção, versão plana no restante; (d) sparkles/poeira luminosa discretos no hero e no fechamento.

**Header e elementos fixos**
- Header **flutuante em pílula branca translúcida com blur**, afastado do topo (~28px), quase largura total com margens (~48px), raio total, sombra suave. Layout: links à esquerda, **logo centralizado absoluto**, links + CTA em gradiente ciano→azul em pílula à direita. Hover/ativo ganha fundo azulado pálido em pílula.
- Hover num item com submenu **expande o próprio header num mega-menu**: card arredondado grande, fundo da página escurece/desfoca, links em 2 colunas à esquerda e **imagem de preview grande à direita** (raio ~20px).
- Ao rolar para baixo o header some e resta uma **barra fina em gradiente ciano→violeta de progresso de scroll** no topo. Sem header sticky persistente.
- **Dock vertical flutuante** no canto inferior direito: cápsula branca translúcida com 3 círculos (telefone, CTA de orçamento, WhatsApp). Aparece depois do hero e acompanha a página inteira.

**Hero**
- ~100vh, gradiente cinza-azulado claríssimo com sparkles, sem foto de pessoas. Centro: **símbolo da marca 3D gigante** em gradiente ciano→azul→violeta, com brilho especular e sombra projetada, como escultura.
- **Estatísticas flutuando nos cantos do símbolo** (2 à esquerda, 2 à direita): número grande azul-marinho + legenda curta. Os pares **rotacionam a cada poucos segundos** com fade/slide suave.
- Base em 2 colunas: H1 à esquerda (3 linhas, pesos mistos, blur ciano atrás da última linha) e parágrafo curto à direita. A conversão fica no header/dock; o hero é manifesto + prova numérica. Na Energon, mantenha também os dois CTAs atuais ("Solicitar Orçamento" e "Ver Projetos") discretos sob o parágrafo, sem poluir.

**Padrões de seção (na ordem da referência, adaptados no item 3)**
1. Hero com objeto 3D + stats orbitais.
2. Clientes/prova: logos dentro de **círculos coloridos sobrepostos orbitando o símbolo** da marca, tamanhos variados, colagem flutuante. A linha em gradiente nasce aqui.
3. Sobre + **lista de serviços em tipografia gigante condensada caixa alta**: item ativo em azul-marinho, inativos em azul pálido quase apagado; imagem de apoio muda conforme o item em foco no scroll. Índice editorial acionado por scroll, não cards.
4. Fundador/pessoa: foto recortada (cutout) sobre retângulo azulado arredondado, nome/cargo sobrepostos; ao lado bio, chips de credenciais e fileira de logos em cards brancos com borda.
5. Cases/projetos: **marquee horizontal automático** de cards brancos (~430×360px) com capa, título-resultado e seta circular; move sozinho, **pausa em hover/foco/toque**, cards vazam para fora da margem.
6. Seção de diferencial com **órbita circular**: anéis concêntricos, ícones em círculos brancos ao redor do símbolo central, legenda curva na base.
7. "Quem ajudamos": lista de linhas grandes com filetes (miniatura arredondada + título condensado + seta); **uma linha por vez acende no scroll** (imagem ganha cor, título azul, descrição aparece, faixa azulada de fundo), as demais pálidas/dessaturadas.
8. **Seção escura de ecossistema/serviços**: fundo azul-marinho com brilho radial, título branco com blur ciano e **diagrama radial interativo** — pílula branca central ligada por linhas finas a botões em gradiente azul-violeta com ícone em círculo branco; **hover/toque num nó abre card flutuante de preview** (imagem, título, descrição, chips) com fade/blur de 0,3–0,5s. É o clímax interativo da página.
9. Seção "criativa" com acento quente (creme/amarelo) e carrossel de fotos com indicadores em pílulas (ativo alongado). Na Energon, use só se houver conteúdo real para isso; senão, pule sem inventar.
10. Processo/framework: título centralizado, **linha horizontal que se desenha com o scroll**, nós numerados que preenchem em azul em sequência, ponto brilhante ciano viajando; abaixo colunas com ícone em círculo azulado, título e frase curta. Etapas não alcançadas ficam pálidas.
11. Depoimentos: um por vez, texto grande centralizado, aspas gigantes em marca d'água, autor/cargo, setas circulares anterior/próximo.
12. Conteúdo/blog (se existir): mesmo marquee dos cases.
13. FAQ: acordeões em cards brancos arredondados de largura contida (~55%); ao abrir, fundo azulado pálido, pergunta azul, chevron gira, expansão suave de altura; um aberto por vez.
14. CTA final/manifesto: **frase gigante em caixa alta condensada** sobre halftone de pontos ciano-violeta com sparkles, a linha em gradiente terminando em nó. Na Energon, some um CTA claro de WhatsApp aqui.
15. Footer azul pálido: logo + colunas de links, contato, sociais em círculos, botão "voltar ao topo" em pílula e **wordmark gigante vazado/contornado** ocupando toda a largura, cortado pela borda inferior.

**Motion (ritmo)**
- Reveals de entrada: fade + translateY de 24–56px (cards grandes também scale 0.96 → 1), 0,6–0,9s, easing expo-out suave, escalonados em cascata (título → texto → CTA/cards). Linhas de título revelam com máscara (translateY 105% → 0 dentro de overflow hidden). Imagens revelam com clip-path de baixo para cima e scale 1.16 → 1.
- Scroll-scrubbed: linha em gradiente se desenhando com ponto viajante; nós do processo preenchendo; listas tipográficas e "quem ajudamos" trocando o item ativo; header sumindo; barra de progresso. Parallax sutil só em objetos flutuantes. **Sem pin longo de seção e sem parallax agressivo.**
- Loops ambientes: marquees lentos e contínuos (dezenas de segundos por volta), stats do hero alternando, sparkles cintilando.
- Hovers: mega-menu com expansão + blur; preview do diagrama; seta dos links deslizando para dentro (largura/margem/opacidade animadas); cards sobem ~6px. Sem magnetic buttons nem tilt 3D.
- Respeite `prefers-reduced-motion`: sem loops, sem scrub, conteúdo visível de imediato. Nada de conteúdo preso em opacity 0 se o JS falhar.

### 2. Estado atual da página da Energon (o que manter e o que corrigir)

Do vídeo da página atual (localhost) e da versão publicada:
- Já existe a base certa: header em pílula com logo central, hero com "E" 3D gigante (hoje verde no vídeo, trocar pelo gradiente ciano→azul→violeta do Instagram), stats nos cantos (+50 projetos entregues, 100% clientes satisfeitos, 24h prazo de resposta), H1 "Venda mais, ganhe visibilidade e seja referência", parágrafo e CTAs, seção "Por que empresas escolhem trabalhar comigo?" com "E" em halftone, "Como posso ajudar você" com lista tipográfica, diagrama escuro radial com nó central "Energon", "Projetos Entregues", "Como Trabalhamos" em 4 etapas com linha e nós, "Quem já confia" com depoimento, CTA final "Pronto para transformar seu negócio?" e footer com wordmark gigante.
- Ou seja: **não é recomeçar do zero, é elevar a execução ao nível da referência**. Corrija principalmente: ritmo e suavidade do motion (hoje mais seco), linha-guia contínua ligando as seções (hoje fragmentada), foco sequencial por scroll nas listas, preview interativo no diagrama escuro, marquee de projetos pausável, mega-menu com preview, dock flutuante, barra de progresso, tipografia display condensada com pesos mistos de verdade, espaçamentos mais generosos e acabamento de bordas/sombras/blur.

### 3. Mapa de conteúdo Energon (não inventar além disto)

Use somente conteúdo real da Energon. Não invente clientes, números, depoimentos ou resultados. Se um número atual (+50, 100%, 24h) não puder ser comprovado, sinalize em vez de publicar como fato.

1. **Hero** — "E" 3D gigante da Energon; H1 atual mantido ou refinado sem promessa de resultado; parágrafo: sistemas e sites sob medida para pequenos negócios (organização, vendas, atendimento e imagem profissional); stats reais rotacionando; CTAs "Solicitar Orçamento" (WhatsApp) e "Ver Projetos".
2. **Serviços da casa** (círculos orbitais ou lista tipográfica gigante): **BARBERNEGON** (site com a cara da barbearia, agendamento pelo celular, agenda/equipe/caixa/clube de assinaturas; Plus+ com IA no WhatsApp que responde e agenda), **Gestor de Consultas** (informações do paciente num lugar só, fácil de achar, para clínicas e profissionais de saúde), **Enerpages** (página própria para o link da bio que explica o trabalho antes do WhatsApp, para qualquer pessoa com serviço ou negócio a oferecer — advogados, saúde, lojas etc., sem fechar num nicho) e **sistemas sob medida**. Cada serviço com sua identidade visual própria dentro do card/preview, sempre com a assinatura "um serviço ENERGON" quando a peça puder circular sozinha.
3. **Por que empresas escolhem a Energon** — halftone do "E" + texto atual (solução sob medida, imagem profissional, fácil de usar, funciona em qualquer tela, suporte e ajustes, sistema do cliente sem dependência).
4. **Dores → benefícios** — situações atuais (perder vendas por desorganização, tudo em planilha, marca sem confiança, sem clareza dos números) virando os 4 benefícios (mais vendas, mais visibilidade, mais respeito, menos retrabalho), no padrão de foco sequencial por scroll.
5. **Diagrama escuro (ecossistema Energon)** — nó central "Energon" ligado a: controle total do negócio, seu produto ou serviço online, menos trabalho repetido, tudo funcionando junto, clareza para decidir, presença online que converte. Hover/toque abre preview com imagem real de sistema (telas reais dos sistemas da Energon; nunca tela inventada — se não houver tela pública, ilustração rotulada como ilustração).
6. **Projetos entregues** — marquee com os projetos reais já listados na página (Aprenda Aqui!, BARBERNEGON, Vanguard, Portfólio Pessoal, Gestor de Consultas, treino/nutrição, Gestor de Gastos, Review WEB), capas reais, título + categoria, seta circular.
7. **Como trabalhamos** — 4 etapas atuais (Briefing e Entendimento; Proposta e Design; Construção com acompanhamento; Entrega e Suporte) com linha desenhando e nós preenchendo.
8. **Quem já confia** — depoimento(s) reais já existentes, um por vez, setas circulares. Não inventar depoimento novo.
9. **FAQ** — acordeão com dúvidas reais de contratação (prazo, como começa, suporte, o sistema é meu?, funciona no celular?, como peço orçamento?). Respostas curtas e verdadeiras; sem preço, desconto, garantia ou prazo que não tenham sido confirmados.
10. **CTA final** — manifesto gigante + botão WhatsApp. Contato público: WhatsApp (12) 98700-2929 e Instagram @energontech.
11. **Footer** — colunas (Serviços, Projetos, Processo, Contato), sociais, voltar ao topo e wordmark "energon" gigante vazado cortado na base.

### 4. Especificações técnicas

- Mantenha a stack atual do projeto (Next.js). Para motion, prefira bibliotecas **gratuitas/open-source sem limite de uso, conta ou token** (ex.: GSAP + ScrollTrigger, Lenis para smooth scroll) ou CSS/IntersectionObserver quando bastar. Nada de ferramenta paga ou com limite.
- Fontes open-source: display condensada (ex.: Archivo Narrow, Barlow Condensed ou Oswald, pesos 400/500/700) + corpo humanista (ex.: Inter ou Helvetica Neue do sistema). Não baixe nem reutilize as fontes proprietárias da referência.
- Tokens de cor como variáveis CSS com os hex do item 1, adaptando o gradiente ciano→azul→violeta do Instagram da Energon da Energon para não brigar com a marca.
- Performance: imagens WebP otimizadas com tamanhos responsivos, vídeos mudos em loop com `preload="none"` e poster, lazy-load fora do hero, sem layout shift (dimensões reservadas). A página tem que continuar rápida no celular.
- Acessibilidade: foco visível em tudo que é interativo, mega-menu e acordeões operáveis por teclado, marquee pausável em hover/foco/toque com rótulo acessível, contraste mínimo AA no texto, `prefers-reduced-motion` respeitado, alt text real nas imagens.
- Mobile (a referência não foi verificada em mobile; defina assim): header vira logo + CTA + hambúrguer com menu em tela cheia arredondada; hero empilha símbolo, stats em grade 2×2, H1 e CTAs; círculos orbitais viram grade; diagrama radial vira lista de acordeões com o mesmo preview ao toque; processo vira linha vertical com nós; marquee continua com cards de ~80% da largura; dock flutuante permanece reduzido; tipografia display escala com clamp sem quebrar palavras.
- SEO/metadados: título e descrição próprios da Energon, Open Graph com imagem da marca, headings em ordem (um H1 só), HTML semântico com landmarks.

### 5. Critérios de aceite (conferir antes de entregar)

- [ ] Header em pílula com blur, logo central, mega-menu com preview e fundo desfocado; some no scroll com barra de progresso em gradiente.
- [ ] Hero ~100vh com "E" 3D, stats rotacionando, H1 com pesos mistos e blur ciano, entrada escalonada suave.
- [ ] Linha em gradiente ciano→azul→violeta contínua atravessando a página com nós por seção e ponto viajante no scroll.
- [ ] Lista de serviços tipográfica gigante com foco sequencial; "dores → benefícios" acendendo um item por vez.
- [ ] Diagrama escuro radial com preview em hover/toque, telas reais dos sistemas.
- [ ] Marquee de projetos lento, pausável, vazando da margem.
- [ ] Processo com linha desenhando e nós preenchendo em sequência.
- [ ] Depoimento um por vez com setas; FAQ em acordeão um-aberto-por-vez; CTA manifesto; footer com wordmark gigante vazado.
- [ ] Dock flutuante de contato após o hero.
- [ ] Motion no ritmo especificado, sem zoom que corte texto, sem pin longo, sem parallax agressivo; reduced-motion ok.
- [ ] Mobile completo e testado (360px e 390px), sem overflow horizontal, sem texto cortado.
- [ ] Nenhum texto, número, cliente ou depoimento inventado; nenhum asset da referência reutilizado.
- [ ] Entregue com screenshots desktop + mobile de cada seção e um vídeo curto de scroll para conferência, listando o que mudou em relação à versão atual.

Trabalhe em cima da página existente, preservando rotas, links e conteúdo real. Se algo do conteúdo atual conflitar com este prompt, sinalize o conflito em vez de decidir sozinho.

## (fim do prompt)

---

## Anexo — inventário da referência extraído do HTML

Estrutura real da healthus.ai (15 seções): hero (`#top`), clientes, sobre (`#about`), fundador (`#founder`), cases (`#work`), AI search (`#ai-search`), quem ajudamos (`#who-we-help`), serviços/ecossistema escuro (`#services`), Creative Lab (`#creative-lab`), framework (`#framework`), depoimentos (`#testimonials`), blog (`#blogs`), FAQ (`#faq`), research (`#research`) e fechamento/manifesto + footer. São 1 H1, 14 H2, 45 H3, 124 links, 44 botões, 107 imagens, 4 vídeos mudos em loop com preload desligado e 1 canvas. Estados iniciais de animação no HTML confirmam o motion descrito: reveals com `translateY(56px) scale(0.96)`, linhas de título em `translateY(105%)` sob máscara, imagens com `clip-path: inset(100% 0 0 0)` e `scale(1.16)`, destaques de título com variáveis de delay/duração próprias. #F5F8FC`, `#EEF3FA`, `#E3EDFB`, `#D6F3FB`, `#C7D5E8`, `#5B6B82`, `#0B1220`, `#2563EB`, `#22D3EE`, `#7C3AED`. (A paleta verde original da referência foi descartada: vale a identidade atual do Instagram da Energon.)

Paleta original da referência, só como registro, não usar: `#F5F8FC`, `#EEF3FA`, `#E3EDFB`, `#D6F3FB`, `#C7D5E8`, `#5B6B82`, `#61746f`, `#0B1220`, `#0B1220`, `#2563EB`, `#1D4ED8`, `#22D3EE`, `#A5F3FC`. Tipografia da referência: display condensada proprietária + Helvetica; no prompt foram indicadas equivalentes open-source.
