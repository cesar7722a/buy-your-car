# Hyundai Angola

Aplicação web de demonstração para catálogo, compra online e acompanhamento de veículos Hyundai em Angola. Inclui área de cliente e painel de administração, com dados simulados e sem serviços externos.

## Requisitos

- Node.js 22 ou superior
- npm

## Instalação e execução

```bash
npm install
npm run dev
```

A aplicação fica disponível em `http://localhost:5173`. Se a porta estiver ocupada, o Vite indica o endereço alternativo.

### Produção

```bash
npm run build
npm run start
```

### Verificações

```bash
npm run typecheck
npm run lint
npm run build
```

## Contas de demonstração

Todas usam a palavra-passe `Demo@1234`.

| Papel | Email | Acesso |
|-------|-------|--------|
| Cliente | `cliente@exemplo.ao` | `/conta` |
| Administrador | `admin@exemplo.ao` | `/admin` |
| Operador | `operador@exemplo.ao` | `/admin/pedidos`, `/admin/test-drives`, `/admin/mensagens` |

Também é possível criar uma conta de cliente em `/registar`. Os dados são guardados apenas em memória e são perdidos ao reiniciar o servidor. A reposição do estado inicial está disponível em `/admin/definicoes`, com confirmação.

## Funcionalidades

- Catálogo com pesquisa, filtros, ordenação, comparação, simulador de financiamento e favoritos.
- Detalhe de veículo com versões, cores, equipamento, stock e concessionários.
- Compra em três passos, reserva de stock e pagamento por transferência bancária simulada.
- Área de cliente com pedidos, detalhe, envio/reenvio de comprovativo, cancelamento, test drives e perfil.
- Administração de veículos, stock, pedidos, test drives, mensagens, clientes, utilizadores, concessionários, conteúdo e definições.
- Permissões por papel em todos os `loader` e `action`, não apenas na navegação.
- Formulários com React Hook Form e Zod; validação repetida no servidor.
- Interface mobile-first, em modo claro e em português de Angola.

## Stack

- React Router 8 em modo framework, com SSR
- React 19 e TypeScript strict
- Vite e Tailwind CSS 4
- shadcn/ui com Base UI
- TanStack Table 9
- React Hook Form, Zod e `@hookform/resolvers`
- Lucide React, animações CSS (`tw-animate-css`) e Recharts

## Estrutura

```text
app/
  routes/         Rotas públicas, autenticação, checkout, conta e administração
  components/     ui/, layout/, cars/, forms/, data-table/ e shared/
  data/           Dados simulados, seed e catálogo de imagens
  services/       Acesso a dados, sessão, stock, pedidos e definições
  schemas/        Validação Zod
  types/          Tipos TypeScript
  lib/            Formatação, constantes, metas e utilitários
```

A configuração de rotas está em `app/routes.ts`.

## Dados simulados

- Os dados iniciais estão em `app/data/demo-seed.ts`, `cars.ts`, `dealerships.ts`, `content.ts` e `users.ts`.
- O estado é mantido em memória através de `app/services/store.server.ts`.
- `resetDemoData()` repõe o seed completo. A interface equivalente está em `/admin/definicoes`.
- Preços, IBAN, moradas, pessoas e contactos são fictícios. Nunca devem ser usados para transferências reais.

## Imagens e identidade visual

- As imagens actuais são placeholders gerados por `placehold.co` e estão centralizadas em `app/data/images.ts`.
- Os loaders usam `app/services/images.server.ts` (`getImageAsset`/`getImageAssets`).
- Para trocar uma imagem, altere o URL no ID correspondente em `app/data/images.ts`. Também são aceites URLs absolutas `http://` ou `https://`.
- O inventário e as dimensões recomendadas estão em `IMAGES.md`.
- O logótipo provisório é um componente textual em `app/components/shared/Logo.tsx`.
- Os tokens de cor, tipografia e raio estão em `app/app.css`. O azul principal é `#002C5F` e o acento é `#00AAD2`.
- Não são usados logótipos ou fotografias oficiais da Hyundai.

## Ligação a serviços reais

A camada de serviços concentra o acesso aos dados. Para uma integração real, substituir principalmente:

- `app/services/session.server.ts`: autenticação e sessão.
- `app/services/users.server.ts`: contas, perfis e palavras-passe.
- `app/services/cars.server.ts`, `stock.server.ts` e `dealerships.server.ts`: catálogo e inventário.
- `app/services/orders.server.ts`: pedidos, transições e histórico.
- `app/services/test-drives.server.ts`, `messages.server.ts` e `content.server.ts`: interacções e conteúdos.
- `app/services/settings.server.ts`: configuração persistente.
- `app/routes/checkout/order-payment.tsx`: upload do comprovativo. Actualmente o ficheiro é convertido para `data:` em memória e deve passar a usar armazenamento de ficheiros.

Os componentes e as rotas devem continuar a consumir os serviços, evitando acesso directo ao armazenamento.

## Limitações conhecidas

- Sem base de dados: os dados são perdidos ao reiniciar o servidor.
- Sem pagamentos reais, email, SMS ou verificação de email.
- Comprovativos guardados em memória, apenas para demonstração.
- Sem dark mode, multi-idioma ou activos oficiais.
- As permissões distinguem `admin`, `operator` e `customer`, mas não existe uma matriz granular por módulo para operadores.
