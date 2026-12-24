# Correções da página da Energon — estado atual em 22/12/2026 (vídeo de 51s)

> Cole este documento para o agente responsável. Ele complementa o prompt do redesign e a paleta v2 (azul-marinho, ciano→azul→violeta). A implementação já avançou bem; agora é acabamento e correção de furos, sem refazer o que está certo.

## O que já está certo (não mexer)

- Paleta corrigida aplicada: gradiente ciano→azul→violeta, fundos claros azulados, seção escura azul-marinho.
- Hero com "E" 3D novo, stats rotacionando nos cantos, H1 com pesos mistos, CTAs em pílula.
- Mega-menu de Serviços expandindo o header, dock flutuante de contato, linha-guia lateral com nó.
- "Serviços da casa" em tipografia gigante com foco sequencial e assinatura "um serviço ENERGON".
- Halftone do "E" na seção estratégica, lista de benefícios com item aceso, diagrama escuro radial com preview ao passar o mouse, processo em 4 cards, depoimento centralizado, FAQ, CTA final com fundo halftone, formulário e footer escuro com wordmark vazado.

## Correções obrigatórias, em ordem de prioridade

### 1. Seção orbital de prova está vazia e quebrada
No vídeo, os círculos ao redor do "E" aparecem quase todos brancos/vazios, um círculo preto sem conteúdo e miniaturas ilegíveis cortadas. Isso passa impressão de página quebrada logo depois do hero.
- Preencher cada círculo com capa real de projeto/serviço, recorte pensado para o círculo (não screenshot inteiro espremido), tamanhos variados e sobreposição como na referência.
- Se não houver imagens boas o suficiente, substituir a seção por uma faixa de prova mais simples e cheia (cards de projetos) em vez de círculos vazios.
- Título e texto da seção precisam estar visíveis junto da órbita, não só "resultados reais" solto no topo.

### 2. Mega-menu: preview com texto sobreposto
No preview do Gestor de Consultas, o nome "Iago Vilela Ventura" aparece sobreposto ao título do serviço, ilegível.
- Preview deve mostrar imagem/tela do serviço + título + uma linha de descrição, sem nome pessoal sobreposto.
- Conferir os 4 itens do menu (BARBERNEGON, Gestor, Enerpages, Sistemas sob medida) um por um.

### 3. "Serviços da casa": painel de preview sem imagem
O painel à esquerda mostra só texto sobre fundo azulado vazio, com selo "ilustração" pequeno.
- Cada serviço precisa de imagem real (tela do sistema ou página de exemplo rotulada) ocupando o painel, trocando junto com o item ativo no scroll.
- Item inativo está pálido demais a ponto de sumir; subir o contraste dos inativos mantendo a hierarquia.

### 4. Hero: "E" pequeno e stats desequilibrados
Comparado à referência, o "E" está pequeno e alto, sobrando vazio no centro; as stats ficam 1 à esquerda e 2 à direita, desequilibradas.
- Aumentar o "E" (ele é a escultura central do hero), centralizar verticalmente e equilibrar as stats 2×2 nos cantos.
- Adicionar blur ciano atrás da última linha do H1 e sparkles discretos, como especificado.

### 5. Projetos: filtros confusos e cards cortados
Os chips de filtro têm textos longos e quebrados ("Sistema de Gerenciamento de Consultas Médicas" etc.) e os cards do marquee aparecem cortados na base, com capas ilegíveis.
- Filtros curtos (Todos, Barbearia, Saúde, Educação, Pessoal...) ou remover filtros e deixar só o marquee.
- Card completo visível: capa com recorte legível, título do projeto, categoria e seta circular. Marquee pausando em hover/foco/toque.

### 6. Diagrama escuro: preview cobre os nós e título some
O card de preview abre sobre o centro cobrindo nós e linhas; o título "Serviços" fica pequeno no canto.
- Preview posicionado sem cobrir o nó central nem o nó ativo; fechar ao sair do hover.
- Título da seção no padrão das outras (grande, condensado, branco com blur ciano) e nós com ícone em círculo branco, como especificado.

### 7. Processo: linha e nós quase invisíveis
Os 4 cards estão corretos, mas a linha que se desenha e os nós numerados mal aparecem.
- Linha em gradiente com nós preenchendo em sequência conforme o scroll, ponto brilhante viajando, título da seção visível acima dos cards.

### 8. Contato: conferir número e e-mail exibidos
O formulário mostra e-mail pessoal e um WhatsApp diferente do número público da Energon no Instagram ((12) 98700-2929).
- Confirmar com o Iago qual número/e-mail devem aparecer publicamente e padronizar em header, dock, CTA final, formulário e footer.

### 9. Acabamento geral
- Espaçamentos verticais mais generosos entre seções (referência: 140–220px) onde estiver apertado.
- Eyebrows `{ Rótulo }` nas seções que ainda não têm.
- Conferir mobile 360/390px: hero empilhado com stats 2×2, diagrama virando acordeão, sem overflow horizontal, dock reduzido.
- `prefers-reduced-motion` e foco visível de teclado em menu, acordeões e marquee.
- Nenhum número, cliente ou depoimento novo sem confirmação; manter só conteúdo real.

## Entrega esperada

Screenshots desktop + mobile de cada seção corrigida e um vídeo curto de scroll, listando o que foi corrigido item a item desta lista.
