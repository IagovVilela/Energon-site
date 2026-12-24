# Comparativo detalhado: referência (Healthus) × página atual da Energon — 22/12/2026, 23h27

> Cole para o agente responsável. Objetivo: igualar UX, motion, animações, fluidez e interações da referência, mantendo conteúdo e identidade da Energon (azul-marinho profundo, gradiente ciano→azul→violeta, branco/prata). Não copiar textos, imagens, logos nem a cor verde da referência.

## Leitura geral

A estrutura já está perto: hero com escultura central e stats, órbita de prova, lista gigante de serviços, seção estratégica, benefícios, projetos, ecossistema escuro radial, processo, depoimento, FAQ, CTA manifesto, formulário e footer com wordmark. O que separa da referência hoje não é estrutura, é **acabamento, coerência de cor e qualidade do motion**. A referência parece uma peça única e fluida; a Energon ainda parece seções coladas, com vazamento de verde e previews desencontrados.

## Problemas críticos (corrigir primeiro)

### 1. Verde vazando por toda a página
É o erro mais grave, porque quebra a identidade corrigida pelo Iago.
- Bordas verdes arredondadas em volta de quase todas as seções, parecendo wireframe/caixa de seleção.
- Barrinhas verdes nos cards de stats do hero (+50, 100%, 24h).
- Destaque verde atrás de "e seja referência" e de "você" nos títulos.
- Seção do ecossistema em verde-petróleo escuro com nós verdes, em vez de azul-marinho com nós em gradiente ciano→azul→violeta.
- Círculos da órbita e selos com verde (Gringotell, Aprenda Aqui) sem tratamento.
Correção: trocar todo verde de interface por ciano/azul/violeta da paleta v2. Verde só pode existir dentro de screenshot real de projeto, nunca como cor de UI, borda, destaque ou fundo de seção. Remover as bordas de seção por completo: na referência as seções se separam por respiro e pela linha-guia, não por caixa contornada.

### 2. Previews desencontrados do item ativo
- Em "Serviços da casa", ao ativar GESTOR DE CONSULTAS o painel mostra imagem de outro projeto ("Aprenda a programar") com texto da Enerpages sobreposto.
- No ecossistema, o preview de "Presença online que converte" mostra o portfólio pessoal; o de "Clareza para decidir" mostra outro projeto; o card cobre o nó central e os vizinhos.
Correção: cada item tem imagem, título e descrição próprios e sincronizados; conferir os 4 serviços e os 6 nós um por um. Preview nunca cobre o nó ativo nem o centro; fechar ao sair do hover/foco.

### 3. Órbita de prova pequena e apagada
Na referência os círculos são grandes, cheios, sobrepostos e legíveis. Na Energon estão pequenos, espaçados, com o "E" central pálido sobre círculo claro e nomes miúdos embaixo.
Correção: aumentar os círculos, aproximar e sobrepor, usar recortes pensados para o círculo, "E" central em gradiente da marca com presença, nomes legíveis ou removidos. Se não houver imagem boa, trocar por faixa de cards de projetos.

### 4. Fotos genéricas de banco de imagem
"Mais que código", "Como posso ajudar você" e "Como Trabalhamos" usam fotos stock de pessoas/laptop que não são o Iago nem a Energon. Na referência as fotos são da própria empresa/fundador.
Correção: substituir por foto real do Iago, telas reais dos sistemas ou assets da marca. Nunca pessoa genérica fingindo ser a equipe.

### 5. Depoimento e números sem confirmação
Depoimento atribuído a "Rafael Mendes, CEO · Voltex" e stats +50 projetos / 100% clientes satisfeitos / 24h precisam de confirmação do Iago. Se não forem reais e comprováveis, remover ou trocar por conteúdo real. Não inventar prova social.

## UX e interações: o que falta para igualar a referência

- **Header**: na referência o header em pílula some no scroll e resta barra fina de progresso; o mega-menu expande o próprio header com preview limpo. Na Energon o header some e volta de forma brusca e o preview do menu tinha texto sobreposto. Suavizar entrada/saída (translateY + fade), manter progresso fino em gradiente e preview do menu só com imagem, título e uma linha.
- **Dock flutuante**: existe e está bom; garantir que só aparece depois do hero, com tooltip/rótulo acessível e sem cobrir conteúdo no mobile.
- **Linha-guia**: na referência uma linha contínua atravessa a página com nós que acendem e ponto viajante acompanhando o scroll. Na Energon ela aparece só em trechos. Tornar contínua do hero ao footer, em gradiente ciano→violeta, com nó por seção.
- **Lista gigante (serviços e benefícios)**: o foco sequencial já funciona. Falta: imagem trocando em sincronia perfeita com o item ativo, inativos com contraste legível (hoje somem em verde-água pálido) e transição de imagem com clip-path/scale, não troca seca.
- **Projetos**: hoje é grade estática com filtros longos e cards duplicados (BARBERNEGON, Gestor e Review WEB aparecem duas vezes). Na referência é marquee lento vazando da margem, pausável. Trocar para marquee com cards completos (capa legível, título, categoria, seta), filtros curtos ou nenhum, sem duplicar projeto.
- **Ecossistema escuro**: fundo azul-marinho com glow e circuitos (asset v2), nós em pílula branca/gradiente com ícone, linhas conectando ao centro, preview lateral sem cobrir nós. No mobile, virar acordeão.
- **Processo**: na referência a linha se desenha com nós preenchendo. Na Energon é lista estática ao lado de foto stock. Implementar linha em gradiente com progresso no scroll e nós numerados acendendo em sequência.
- **Depoimento**: um por vez com setas já existe; adicionar transição suave entre depoimentos e só manter depoimento real confirmado.
- **FAQ**: título "Dúvidas na hora de contratar" aparece depois das primeiras perguntas no scroll. Reordenar: eyebrow, título, depois acordeão um-aberto-por-vez com animação de altura suave.
- **CTA e formulário**: CTA manifesto está bom. Formulário e footer exibem e-mail pessoal e WhatsApp (12) 99637-3335, diferente do número público da Energon no Instagram, (12) 98700-2929. Padronizar com o contato que o Iago confirmar, em header, dock, CTA, formulário e footer.

## Motion e fluidez: especificação para igualar a referência

- **Scroll suave** com inércia leve (ex.: Lenis) e reveals sincronizados: fade + translateY 24–56px, cards scale 0.96→1, duração 0,6–0,9s, easing expo-out, cascata de 60–100ms entre itens.
- **Títulos** com máscara por linha (translateY 105%→0) e blur ciano atrás do trecho em destaque, sem marca-texto verde.
- **Imagens** entrando com clip-path de baixo para cima e scale 1.16→1; parallax sutil, sem pin longo nem parallax agressivo.
- **Hero**: "E" 3D maior e centralizado, flutuação leve contínua, stats 2×2 equilibradas nos cantos alternando com fade, sparkles discretos em ciano/violeta.
- **Scroll-scrubbed**: linha-guia, nós, foco das listas e progresso do header acompanham o scroll de forma contínua, sem saltos entre seções.
- **Hover**: setas deslizando, cards subindo ~6px com sombra suave, botões com gradiente deslizando. Tudo 200–300ms.
- **Marquees** lentos e pausáveis em hover/foco/toque.
- **Acessibilidade**: `prefers-reduced-motion` desliga inércia e reveals; foco visível de teclado em menu, acordeões, marquee e dock; conteúdo nunca preso em opacity 0 se o JS falhar.
- **Mobile 360/390px**: hero empilhado com stats 2×2, listas com imagem acima do item ativo, ecossistema em acordeão, dock reduzido, sem overflow horizontal.

## Ordem de execução sugerida

1. Eliminar todo o verde de UI e as bordas de seção; ecossistema em azul-marinho.
2. Sincronizar previews (serviços, ecossistema, mega-menu) e impedir cobertura de nós.
3. Órbita maior e legível; hero com "E" maior e stats equilibradas.
4. Trocar fotos stock e confirmar/remover depoimento e stats.
5. Projetos em marquee sem duplicados; processo com linha animada; FAQ reordenado.
6. Motion completo: scroll suave, reveals, linha-guia contínua, hovers, reduced-motion.
7. Padronizar contato público e conferir mobile.

## Entrega esperada

Vídeo de scroll desktop lento (hero ao footer, com hover no menu, num serviço e num nó do ecossistema) + screenshots mobile das seções principais, listando o que foi corrigido item a item.
