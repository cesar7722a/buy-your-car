# DECISIONS.md — Decisões e notas de implementação

## Parte 0 (Contexto)
- Gestor de pacotes alterado de **pnpm para npm** (pedido do utilizador antes da Parte 1).

## Parte 1 (Configuração e mapa de rotas)

### shadcn/ui preset
- Usado o preset **Nova** (Lucide + Geist) com base UI `base`. O preset `base-nova` não existe como argumento — os presets disponíveis são: `nova`, `vega`, `maia`, `lyra`, `mira`, `luma`, `sera`, `rhea`.
- Fonte Geist incluída pelo shadcn init; substituída por **Inter Variable** (corpo) + **Manrope Variable** (headings) conforme o pedido do projecto. A dependência `@fontsource-variable/geist` mantém-se no `package.json` mas não é importada no CSS.

### `date-picker` não existe no registo shadcn Base UI
- O componente `date-picker` não existe na registry `base-nova` (HTTP 404). Criado manualmente em `app/components/ui/date-picker.tsx` combinando `Calendar` + `Popover` + `Button`.

### `"use client"` em componentes shadcn
- O registo base-nova gera alguns componentes com `"use client"` (directiva Next.js). Removida de todos os ficheiros gerados em `app/components/ui/`, pois React Router v7 não a reconhece.

### Versão do react-router
- O `create-react-router` instalou a versão `8.5.3`, que é a publicação estável de React Router v7 no canal `latest` (o esquema de versões do pacote npm subiu para v8 internamente).

### TanStack Table
- Versão `9.3.1` instalada (major 9 ✔).

### Zod + @hookform/resolvers
- Zod `4.6.7` instalado. Os `@hookform/resolvers` suportam `zod: "^3.25.0 || ^4.0.0"` ✔.

### motion vs framer-motion
- Ambos instalados (`motion@14.14.0` e `framer-motion@14.14.0`) pois são o mesmo pacote (aliases). Usar `motion` como import preferencial.

### ESLint
- Configuração flat config (`eslint.config.js`) com `typescript-eslint` + `eslint-plugin-react-hooks`.

### Rotas
- `/admin/veiculos/novo` declarado **antes** de `/admin/veiculos/:id` para evitar que "novo" seja tratado como ID.
- Wildcard `*` mapeado para `routes/not-found.tsx`.
- Rota `/` mapeia para `routes/public/home.tsx` (index).
- Ficheiro `routes/home.tsx` gerado pelo template mantido (não apagado; pode ser removido depois).

## Parte 2 (Identidade visual e sistema de design)

### Cores em OKLCH
- As cores definidas em hex (`#002C5F`, `#00AAD2`, `#FFFFFF`, `#F4F6F9`, `#E3E8EF`, `#0B1B2B`, `#5B6B7C`, `#16A34A`, `#F59E0B`, `#DC2626`, `#2563EB`) foram convertidas para `oklch` em `app/app.css`, mantendo o modo claro exclusivo.
- Componentes usam apenas variáveis/tokens de tema; foi adicionado `--destructive-foreground` para texto sobre erro.

### Modo claro exclusivo
- O Tailwind v4 passou a usar variante `dark` baseada em classe (`@custom-variant dark (&:where(.dark, .dark *))`). Como a aplicação nunca aplica `.dark`, as variantes `dark:` dos componentes gerados ficam inertes e não seguem `prefers-color-scheme`.

### Base UI sem `asChild`
- Confirmado nos ficheiros em `app/components/ui/`: `Button` usa a propriedade `render` com `nativeButton={false}` quando o elemento renderizado é `<Link>`; `SidebarMenuButton` usa `render` em vez de `asChild`.

### Layout Cliente e Admin
- Criado `DashboardLayout` (`app/components/layout/DashboardLayout.tsx`) reutilizável para ambas as áreas (`/conta` e `/admin`) usando `Sidebar` do shadcn Base UI (colapsável em `Sheet` no telemóvel).

### Alvos de toque e raios
- Botões, campos, ligações de navegação e itens de menu usam alvo mínimo de 44 px. Botões e campos usam raio de 8 px (`--radius-md`), superfícies base 10 px e cartões 12 px (`--radius-xl`).

### Rota temporária `/estilos`
- Registada em `app/routes.ts` e implementada em `app/routes/public/styles.tsx` com placeholder provisório nos cartões de veículo (sem cores fixas) e secção de forma/espaçamento; a remover na Parte 9.

## Parte 3 (Dados simulados, imagens e sessão)

### Camada de dados
- Seed centralizado em `app/data/` (`cars.ts`, `images.ts`, `users.ts`, `dealerships.ts`, `content.ts` e `demo-seed.ts`).
- Estado mutável guardado em `globalThis.__hyundaiDemoStore` para sobreviver ao HMR; `resetDemoData()` repõe o seed.
- Toda a leitura passa por `app/services/*.server.ts`; nenhuma rota importa `app/data/` directamente.
- Operações de dados usam latência simulada de 150–400 ms através de `withLatency`.
- Saídas de utilizadores omitem `demoPassword`; autenticação compara a palavra-passe simulada apenas no servidor.

### Sessão e autenticação
- Usado `createCookieSessionStorage` de `react-router`, com cookie `__hyundai_session`, `httpOnly`, `sameSite: "lax"` e segredo via `SESSION_SECRET` (default de desenvolvimento).
- Helpers em `app/services/session.server.ts`: `getUser`, `requireUser` e `requireRole`.
- Sem sessão, as rotas protegidas redireccionam para `/entrar?redirectTo=…`; papel incorrecto devolve 403 com “Sem permissão”.
- Login demo em `/entrar` e logout via POST `/sair`. Contas: `cliente@exemplo.ao` e `admin@exemplo.ao`, palavra-passe `Demo@1234`.

### Imagens
- URLs de imagens permanecem apenas em `app/data/images.ts`; os loaders obtêm os activos via `app/services/images.server.ts`.

### Páginas provisórias com dados
- Público: início, catálogo, detalhe de veículo, concessionários, FAQ, contacto e test drive.
- Área de cliente: resumo, pedidos, detalhe do pedido, test drives, favoritos e perfil.
- Administração: resumo, veículos, stock, pedidos, test drives, mensagens, clientes, utilizadores, concessionários, conteúdo e definições.
- Checkout e pagamento já exigem sessão; os formulários completos ficam para as partes seguintes.

## Pendente
- Rota `/conta/pedidos/:id/pagamento` partilha prefixo com `/conta/pedidos/:id` — estrutura de layouts aninhados a definir nas partes seguintes.
- Formulários de registo, contacto, test drive, checkout e gestão administrativa ainda são provisórios.
