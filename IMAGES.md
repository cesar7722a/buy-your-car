# IMAGES.md — Inventário de imagens

> Todas as imagens actuais são provisórias (`placehold.co`) e centralizadas em `app/data/images.ts`.
> Não usar fotografia ou símbolo oficiais da Hyundai até entrega dos activos oficiais.
> Nenhuma URL de imagem deve ser escrita directamente nos componentes ou rotas.
> Os loaders obtêm os activos através de `app/services/images.server.ts` (`getImageAsset` ou `getImageAssets`).

## Como substituir imagens

1. Abra `app/data/images.ts` e localize o ID do activo (por exemplo `tucson-card`).
2. Substitua o `url` por um caminho local em `public/` ou por uma URL absoluta `https://...`.
3. Mantenha `alt`, `width` e `height` coerentes com a imagem real para evitar deslocamentos de layout.
4. Actualize este inventário se forem adicionados ou removidos IDs.
5. O logótipo provisório está em `app/components/shared/Logo.tsx` e não usa imagem.

As imagens dos comprovativos enviados pelo cliente são dados de utilização e não pertencem a este catálogo; não devem ser adicionadas a `images.ts`.

## Proporções e dimensões recomendadas

| Tipo | Proporção | Dimensões (px) | Carregamento |
|------|-----------|----------------|--------------|
| Hero / Banner | 16:9 | `1600 × 900` | Eager (sem `loading="lazy"`) |
| Cartão de veículo | 4:3 | `800 × 600` | `loading="lazy"` |
| Galeria de detalhe | 3:2 | `1200 × 800` | `loading="lazy"` |
| Miniatura / Comparador | 1:1 | `400 × 400` | `loading="lazy"` |

## Aparência dos placeholders

- Fundo azul da marca `#002C5F` com texto branco, excepto:
  - galeria interior dos veículos: fundo `#0B1B2B`;
  - banner Creta: fundo `#0B1B2B`;
  - banner pós-venda: fundo `#00AAD2`.
- Texto central com o nome do modelo ou campanha. Todas as imagens usam formato WebP gerado pelo `placehold.co`.
- Imagens de cartão são 4:3; hero/banner 16:9; galeria 3:2; miniatura 1:1.

## Banners (1600 × 900 · 16:9)

| ID | Descrição | Onde aparece |
|----|-----------|--------------|
| `banner-tucson` | Novo Hyundai Tucson em destaque | Hero da página inicial (`/`) |
| `banner-creta` | Hyundai Creta — Pronto para Luanda | Carrossel de destaques (`/`) |
| `banner-pos-venda` | Assistência Oficial Hyundai Angola | Secção / Banner pós-venda (`/`, `/pos-venda`) |

## Veículos (cada modelo tem 7 activos: `card`, `hero`, `gallery-1..4`, `thumb`)

| Modelo | IDs registados | Onde aparecem |
|--------|----------------|---------------|
| Grand i10 | `grand-i10-card`, `grand-i10-hero`, `grand-i10-gallery-1..4`, `grand-i10-thumb` | Catálogo (`/carros`), Detalhe (`/carros/grand-i10`), Comparador, Checkout, Admin |
| i20 | `i20-card`, `i20-hero`, `i20-gallery-1..4`, `i20-thumb` | Catálogo (`/carros`), Detalhe (`/carros/i20`), Comparador, Checkout, Admin |
| Accent | `accent-card`, `accent-hero`, `accent-gallery-1..4`, `accent-thumb` | Catálogo (`/carros`), Detalhe (`/carros/accent`), Comparador, Checkout, Admin |
| Elantra | `elantra-card`, `elantra-hero`, `elantra-gallery-1..4`, `elantra-thumb` | Catálogo (`/carros`), Detalhe (`/carros/elantra`), Comparador, Checkout, Admin |
| Creta | `creta-card`, `creta-hero`, `creta-gallery-1..4`, `creta-thumb` | Catálogo (`/carros`), Detalhe (`/carros/creta`), Comparador, Checkout, Admin |
| Kona | `kona-card`, `kona-hero`, `kona-gallery-1..4`, `kona-thumb` | Catálogo (`/carros`), Detalhe (`/carros/kona`), Comparador, Checkout, Admin |
| Tucson | `tucson-card`, `tucson-hero`, `tucson-gallery-1..4`, `tucson-thumb` | Catálogo (`/carros`), Detalhe (`/carros/tucson`), Comparador, Checkout, Admin |
| Santa Fe | `santa-fe-card`, `santa-fe-hero`, `santa-fe-gallery-1..4`, `santa-fe-thumb` | Catálogo (`/carros`), Detalhe (`/carros/santa-fe`), Comparador, Checkout, Admin |
| Palisade | `palisade-card`, `palisade-hero`, `palisade-gallery-1..4`, `palisade-thumb` | Catálogo (`/carros`), Detalhe (`/carros/palisade`), Comparador, Checkout, Admin |
