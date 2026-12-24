# Energon — paleta de cores e assets para as animações (v2, corrigida)

Paleta da identidade atual da Energon no Instagram (@energontech): fundo azul-marinho profundo, emblema "E" de circuito em gradiente ciano → azul → violeta, texto branco/prata. A estrutura clara da referência healthus.ai é mantida, mas **toda cor verde da referência foi substituída** por esta paleta. Passe este arquivo junto com o prompt do redesign e com a pasta de imagens v2.

## Paleta principal

| Papel | Hex | Onde usar |
|---|---|---|
| Azul-marinho profundo | `#0B1220` | Fundo escuro (diagrama, footer), texto principal nas seções claras |
| Azul-marinho superfície | `#121A2E` | Cards sobre fundo escuro, header escuro |
| Ciano | `#22D3EE` | Início do gradiente da marca, destaques, linha-guia, nós, sparkles |
| Ciano claro | `#A5F3FC` | Glow, blur atrás do título, bevel claro |
| Azul elétrico | `#2563EB` | Meio do gradiente, botões primários, links, item ativo |
| Azul hover | `#1D4ED8` | Hover de botão/link |
| Violeta | `#7C3AED` | Fim do gradiente, acentos, nós secundários |
| Fundo base claro | `#F5F8FC` | Fundo geral das seções claras, hero |
| Fundo suave | `#EEF3FA` | Seções alternadas claras |
| Superfície azulada | `#E3EDFB` | Cards claros, faixas de destaque |
| Azul pálido | `#D6F3FB` | Chips, item ativo, blur de título, hover |
| Borda | `#C7D5E8` | Bordas finas, filetes |
| Texto secundário | `#5B6B82` | Parágrafos de apoio, legendas |
| Branco/prata | `#FFFFFF` / `#E8EDF5` | Texto sobre escuro, cards, header em pílula |

Gradiente da marca (assinatura): `linear-gradient(135deg, #22D3EE 0%, #2563EB 50%, #7C3AED 100%)` — usar no "E", na linha-guia, em botões primários, nós ativos e palavra destacada do título. Não usar verde em nenhum elemento da página da Energon (verde só dentro da identidade própria de um serviço, se for o caso).

Regras de uso:
- Seções claras predominam (como a referência), com **uma seção escura azul-marinho** (diagrama) e footer escuro.
- Sombras difusas com tinta azul (ex.: `0 24px 60px rgba(37,99,235,.16)`).
- Item inativo em lista tipográfica: `#D6F3FB`/`#C7D5E8`; ativo: `#0B1220` com acento em gradiente.
- Sobre fundo escuro: texto `#E8EDF5`, apoio `#94A7C4`, acentos ciano/violeta.

## Variáveis CSS (colar no projeto)

```css
:root {
  --navy: #0B1220;
  --navy-surface: #121A2E;
  --cyan: #22D3EE;
  --cyan-light: #A5F3FC;
  --blue: #2563EB;
  --blue-hover: #1D4ED8;
  --violet: #7C3AED;
  --bg: #F5F8FC;
  --bg-soft: #EEF3FA;
  --surface: #E3EDFB;
  --pale: #D6F3FB;
  --border: #C7D5E8;
  --text-muted: #5B6B82;
  --text: #0B1220;
  --white: #FFFFFF;
  --silver: #E8EDF5;
  --gradient-brand: linear-gradient(135deg, #22D3EE 0%, #2563EB 50%, #7C3AED 100%);
  --shadow-soft: 0 24px 60px rgba(37, 99, 235, .16);
  --radius-card: 20px;
  --radius-image: 24px;
  --radius-pill: 999px;
}
```

## Assets gerados v2 (pasta `assets-v2/`)

1. **`energon-e-3d-hero.webp`** (1600×1600) — "E" 3D com trilhas de circuito, gradiente ciano→azul→violeta sobre `#F5F8FC`. Centro do hero, float/parallax sutil, stats orbitando.
2. **`energon-e-halftone.webp`** (1600×1600) — "E" em halftone, violeta na base virando ciano no topo. Seção "Por que empresas escolhem a Energon", reveal por máscara/clip-path.
3. **`energon-fundo-escuro-ecossistema.webp`** (2048×1152) — azul-marinho com glow azul-violeta central e circuitos ciano/violeta nas bordas, centro livre. Atrás do diagrama radial.
4. **`energon-fundo-fechamento-halftone.webp`** (2048×1152) — halftone ciano→azul→violeta subindo da base, linha em gradiente com nó brilhante, topo livre. CTA final/manifesto.

Observações: `object-fit: cover` nos fundos, `contain` nos dois "E"; animar por cima sem distorcer; a versão verde anterior (pasta `assets/`) está descartada, não usar.
