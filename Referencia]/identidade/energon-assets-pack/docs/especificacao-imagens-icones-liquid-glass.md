# Especificação: imagens, ícones e liquid glass da navbar — comportamento da referência aplicado à Energon

> Cole para o agente responsável. Comportamento observado ao vivo em https://healthus.ai em 22/12/2026 e nos vídeos de scroll do Iago. Copiar o comportamento (motion, interação, UX), nunca textos, imagens, logos ou a cor verde da referência. Identidade da Energon: azul-marinho profundo `#0B1220`, gradiente ciano `#22D3EE` → azul `#2563EB` → violeta `#7C3AED`, branco/prata. Tempos são estimativas perceptivas da observação.

## Sistema geral de movimento

- Entradas macias: fade + subida leve (translateY 24–56px); imagens grandes com reveal por máscara/clip e cantos arredondados; cards scale 0,96→1. Sem bounce. Easing ease-out longo, 0,5–0,9s nas entradas de seção, 0,25–0,45s em hovers, cascata de 60–100ms entre itens.
- Linha-guia fina contínua atravessando quase toda a página, desenhando em scrub conforme o scroll, com ponto luminoso com glow viajando pela ponta e mudando de lado entre seções. Na Energon: gradiente ciano→violeta.
- Barra de progresso de leitura fina no topo da janela, preenchendo da esquerda para a direita. Na Energon: gradiente da marca, 2–3px.
- Scroll suave com inércia leve. `prefers-reduced-motion` desliga inércia, rotações e reveals; conteúdo nunca preso em opacity 0 se o JS falhar.

## Navbar liquid glass

### Comportamento observado
- Pílula larga flutuante, descolada do topo (~20px), cantos totalmente arredondados, quase toda a largura útil, logo central, itens à esquerda e à direita, CTA sólido em pílula.
- Vidro leitoso (frosted/milky), não cristal transparente: branco translúcido de opacidade alta com blur forte do fundo, que vira mancha suave sem detalhe legível. Prioridade é legibilidade do texto escuro.
- Borda fina clara (~1px) com highlight interno no topo: a aresta superior capta mais luz que a inferior. Refração sutil, sem efeito lente/prisma exagerado; o efeito vem de blur + saturação + brilho de borda.
- Sombra externa difusa, larga e suave para baixo, com leve sombra interna inferior. Sobre fundo claro quase some, delimitada por sombra e borda; sobre a seção escura continua branca leitosa e legível, sem escurecer com o fundo.
- No scroll para baixo, a navbar desliza para cima e some, restando só a barra de progresso; ao rolar para cima, reaparece deslizando de volta. Não encolhe para versão compacta. No topo, sempre visível. Transição estimada 0,3–0,45s ease-out.
- Mega-menu: a própria pílula expande para baixo virando cartão grande arredondado, mantendo o mesmo vidro, enquanto o resto da página desfoca/escurece levemente. Dentro, links à esquerda e imagem de preview arredondada à direita. Trocar de item troca o preview com crossfade e scale sutil (~0,3s); item ativo ganha fundo em pílula branca e chevron "›". Sair do hover ou Escape recolhe de volta à pílula.
- Hover nos itens: contorno em pílula fina, sem preencher; chevron colorido. CTA com hover discreto: leve elevação/sombra e clareamento, 0,2–0,3s.

### Implementação (paleta Energon)
- Container: `position: fixed; top: 16–24px;` margens laterais; `border-radius: 999px` (mega-menu expandido: 28–36px); padding interno generoso.
- Fundo: `background: linear-gradient(180deg, rgba(255,255,255,.78), rgba(255,255,255,.58));` com `backdrop-filter: blur(18–24px) saturate(160–180%)` e prefixo `-webkit-`. Véu de highlight no topo: `radial-gradient(120% 140% at 50% -40%, rgba(255,255,255,.55), transparent 60%)`.
- Borda e refração de aresta: `border: 1px solid rgba(255,255,255,.65);` sombras inset: highlight superior `inset 0 1px 0 rgba(255,255,255,.9)`, assentamento inferior `inset 0 -1px 0 rgba(11,18,32,.06)`, laterais `inset 1px 0 0 rgba(255,255,255,.35)` e `inset -1px 0 0 rgba(255,255,255,.35)`; sombra externa `0 18px 45px rgba(11,18,32,.12), 0 4px 14px rgba(11,18,32,.08)`.
- Chevrons e destaques em azul `#2563EB`/ciano, nunca verde. CTA em gradiente ciano→azul→violeta.
- Estados: oculto com `transform: translateY(-140%); opacity: 0`, transição 0,35s `cubic-bezier(.22,1,.36,1)`; mostrar ao rolar para cima (limiar de 6–10px, sempre visível perto do topo).
- Mega-menu animando altura e border-radius do mesmo container, não painel separado, para manter a continuidade do vidro. Overlay atrás com `backdrop-filter: blur(6px)` e fundo claro translúcido azulado. Preview com imagens empilhadas em crossfade e scale 1→1,04.
- Fallback sem `backdrop-filter`: fundo branco ~92% opaco. Mobile: blur menor (12–14px) por performance.

## Imagens e ícones, elemento por elemento

### Hero: escultura central e partículas
- O símbolo 3D central gira continuamente em torno do eixo vertical, sozinho, sem depender do scroll, com reflexos mudando. Partículas/bokeh flutuam ao fundo com deriva lenta. Stats entram em fade/subida escalonada.
- Energon: "E" 3D maior e centralizado, rotação idle lenta ou flutuação com leve giro, partículas ciano/violeta discretas, stats 2×2 equilibradas nos cantos alternando com fade.

### Dock flutuante lateral
- Pílula vertical de vidro claro com 3 ícones circulares, fixa a página inteira, inclusive sobre o footer. Hover num ícone expande tooltip/pílula escura para a esquerda com rótulo, e o ícone encolhe levemente (~0,25s). Um dos ícones tem halo pulsante.
- Energon: mesmo comportamento, ícones em azul/gradiente, halo pulsante ciano, rótulos acessíveis, sem cobrir conteúdo no mobile.

### Órbita de logos/prova
- Círculos brancos com sombra em anel ao redor de ícone central, sobre anéis concêntricos tracejados. O conjunto gira lentamente de forma contínua, com os logos permanecendo legíveis e na vertical enquanto orbitam. Entrada com fade/scale escalonado dos círculos.
- Energon: círculos grandes, cheios e sobrepostos com capas reais dos projetos/serviços, "E" central em gradiente com presença, anéis tracejados ciano/violeta, rotação lenta contínua com contra-rotação dos itens.

### Lista gigante de serviços com imagem
- Imagem quadrada arredondada à esquerda com fundo desfocado da própria arte e cartão nítido flutuante no centro com sombra, efeito de profundidade. À direita, lista tipográfica grande: item ativo escuro e levemente deslocado; inativos bem pálidos.
- Hover em outro item troca a imagem com wipe/clip vertical (metade inferior já é a nova arte, com costura horizontal) mais fade, 0,45–0,7s ease-out; o texto escurece e avança alguns px.
- Energon: imagem de cada serviço sincronizada com o item ativo (tela real rotulada; Gestor como ilustração), wipe vertical na troca, inativos pálidos mas legíveis, sem verde.

### Foto de pessoa/fundador
- Foto recortada transbordando o topo do cartão arredondado, cabeça fora do retângulo, criando camadas. Logos em cartões brancos arredondados, chips de credenciais em pílulas. Entrada em fade/subida, sem tilt no hover.
- Energon: foto real do Iago recortada transbordando o cartão, ou telas reais dos sistemas. Nunca foto genérica de banco de imagem.

### Marquee de projetos e de conteúdo
- Cards com imagem de capa, título e métrica deslizando sozinhos em loop horizontal contínuo, velocidade lenta e constante, linear. Hover, foco ou segurar pausa o movimento. Sem zoom forte na imagem; o destaque é a pausa.
- Energon: projetos em marquee vazando da margem, cards completos e sem duplicados, pausa em hover/foco/toque, capas legíveis com recorte pensado.

### Cluster de ícones/bolhas
- Círculos brancos sobrepostos com logos, sombra suave, leve flutuação e escala escalonada na entrada, como bolhas decorativas ao lado do texto.
- Energon: usar para logos dos serviços/ferramentas, flutuação leve dessincronizada entre bolhas.

### Lista de segmentos/públicos com imagem
- Linhas grandes com miniatura arredondada à esquerda, título, descrição e seta circular à direita. A linha ativa pela posição no scroll fica colorida e escura; as demais dessaturadas em grayscale e esmaecidas. Hover numa inativa coloriza a imagem (grayscale→cor) e escurece o texto como preview, sem virar a ativa. Transição de cor/opacidade 0,35–0,5s.
- Energon: aplicar nos públicos dos serviços, ativação por scroll, hover colorizando, seta circular deslizando.

### Diagrama escuro radial (ecossistema)
- Seção escura com grade de pontos, brilho central e nós: círculos brancos com ícone de linha e rótulo em caixa-alta, ligados ao centro. Hover ou scroll ativa um nó e surge cartão de preview branco flutuante perto do nó/centro, imagem no topo, título e texto, entrada fade + scale + subida, 0,35–0,5s. Ícones dos nós estáticos; o movimento é do preview e do brilho de fundo.
- Energon: fundo azul-marinho com asset de circuitos, nós em gradiente ciano→violeta, preview sincronizado com cada nó e sem cobrir o nó ativo nem o centro. Mobile: acordeão.

### Galeria/carrossel de imagem grande
- Imagem grande arredondada com indicadores em pílula/dots de progresso embaixo, avanço automático e troca por fade/slide, dots clicáveis, imagem em `object-fit: cover` sem parallax interno evidente.
- Energon: usar para telas dos sistemas ou bastidores reais, com dots em gradiente.

### Cards de processo/etapas
- Cards em alturas escalonadas, ícone em círculo no topo de cada um, primeiro/ativo destacado e demais pálidos, linha-guia com nós passando em scrub. Entrada escalonada fade+subida.
- Energon: linha em gradiente se desenhando com nós numerados preenchendo em sequência no scroll.

### Depoimentos
- Avatar circular pequeno, aspas gigantes como marca d'água, texto central e setas circulares nas laterais: anterior pálida/desabilitada no primeiro, próxima escura; hover na seta preenche com a cor da marca. Clicar troca o depoimento com fade/slide do bloco inteiro, avatar junto, ~0,4s.
- Energon: só depoimento real confirmado; setas preenchendo em gradiente no hover.

### FAQ
- Perguntas com chevron em círculo à direita, uma já aberta. Hover: texto ganha cor da marca e o círculo do chevron ganha fundo claro colorido. Clique abre em acordeão fechando a anterior: item vira cartão claro arredondado, chevron gira para cima, resposta expande em altura com fade, 0,35–0,5s ease-out.
- Energon: fundo do item aberto azulado claro, chevron em azul, título antes das perguntas.

### CTA final, footer e ícones sociais
- CTA sobre campo de pontos/partículas com a linha-guia terminando num nó. Footer claro com colunas de links: hover ganha cor da marca e um traço "—" surge à esquerda deslocando o link. Cartão de contato claro com ícones em círculos brancos, sociais em círculos pálidos, botão circular de voltar ao topo, wordmark gigante em gradiente cortado na base com orbe/brilho sobreposto, reveal por clip ao chegar ao fim.
- Energon: halftone ciano→azul→violeta no CTA, wordmark "energon" em gradiente cortado na base, ícones em círculos brancos/azulados, contato público padronizado.

## Mobile (inferência da referência, validar em aparelho)

- Navbar vira logo + hambúrguer/CTA mantendo a pílula de vidro com blur menor; mega-menu vira acordeão em tela cheia.
- Dock continua fixo, menor. Órbita encolhe ou vira grade/marquee.
- Listas empilham: imagem acima do texto, ativação por scroll/toque, wipe vira troca por toque ou automática.
- Diagrama escuro vira lista de nós com preview abaixo. Marquees seguem em loop com pausa por toque. Depoimentos com setas/swipe. FAQ idêntico por toque.
- Hovers de cor/zoom viram estados de toque/ativo. Cuidar do custo de `backdrop-filter` e do símbolo 3D em telas pequenas.

## Critérios de aceite

- Nenhum verde de interface; liquid glass legível sobre fundo claro e escuro.
- Toda imagem troca em sincronia com o item ativo, com wipe/crossfade, nunca troca seca nem imagem errada.
- Órbita girando com itens legíveis; marquee pausando em hover/foco/toque; dock com tooltip; FAQ um aberto por vez.
- Linha-guia e barra de progresso acompanhando o scroll sem saltos.
- Vídeo de scroll desktop lento com hover em menu, serviço, nó do ecossistema e dock, mais screenshots mobile.
