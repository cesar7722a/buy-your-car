# DECISIONS.md — Decisões e notas de implementação

## Parte 0 (Contexto)
- Gestor de pacotes alterado de **pnpm para npm** (pedido do utilizador antes da Parte 1).

## Parte 1 (Configuração e mapa de rotas)

### shadcn/ui preset
- Usado o preset **Nova** (Lucide + Geist) com base UI `base`. O preset `base-nova` não existe como argumento — os presets disponíveis são: `nova`, `vega`, `maia`, `lyra`, `mira`, `luma`, `sera`, `rhea`.
- Fonte Geist incluída pelo shadcn init; substituída por **Inter Variable** (corpo) + **Manrope Variable** (headings) conforme o pedido do projecto. A dependência `@fontsource-variable/geist` foi removida na Parte 9.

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
- Ambos instalados (`motion@14.14.0` e `framer-motion@14.14.0`) pois são o mesmo pacote (aliases). Usar `motion` como import preferencial. Na Parte 9 ambos foram removidos; as animações passaram a CSS.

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

## Parte 4 (Layout público e páginas públicas)

### Meta e Open Graph
- Criado `pageMeta()` em `app/lib/meta.ts` para centralizar título, descrição, `og:*` e `twitter:*`; as rotas públicas passaram a devolver meta própria, incluindo imagem quando existe activo.
- Página 404 e `ErrorBoundary` global usam a identidade do site através de `PublicErrorBoundary`, com acções para voltar ao início ou tentar novamente.

### Formulários públicos
- Mantido o padrão do login: `<Form>` do React Router + `action` no servidor + `schema.safeParse` + `toFieldErrors`. Apesar de o stack prever React Hook Form, esta abordagem garante SSR e funcionamento sem JavaScript nos formulários públicos.
- Criados `FormErrorSummary` e `FormSuccess` em `app/components/forms/FormStatus.tsx` para estados de erro e sucesso consistentes.
- Test drive, contacto e pós-venda usam mensagens em português, estados de submissão e preservação de valores após erro.
- Telemóvel angolano normalizado e validado como 9 dígitos começados por 9; aceita espaços, hífenes e prefixo `+244`.
- Datas usam `formatDateInput`/`parseDateInput` para evitar desvios UTC; `DatePicker` foi estendido com `minDate` e locale `pt`.

### Filtros e parâmetros de URL
- Catálogo usa `q`, `categoria`, `combustivel`, `transmissao`, `precoMin`, `precoMax` e `ordenar`; a filtragem e ordenação são aplicadas no loader e os filtros são partilháveis por URL.
- Filtros mobile usam `Sheet`; desktop usa coluna fixa. A contagem de filtros activos é calculada no loader.
- Comparador usa `?m=slug1,slug2,slug3`, limitado a três modelos, com remoção/adição sem perder os restantes parâmetros.
- Concessionários usam `?provincia=`; o mapa é um bloco provisório até integração de um serviço de mapas.

### Compra simulada
- O detalhe do veículo permite escolher versão e cor, actualiza esses valores na URL (`versao`, `cor`), consulta stock e envia para `/checkout/:slug` com os parâmetros seleccionados.
- O botão de favoritos exige sessão e redirecciona para login com `redirectTo`; após autenticação o pedido de favorito deve ser repetido (sem persistência temporária do intent).
- Simulador calcula prestação pelo método francês com entrada, prazo e taxa; valores meramente informativos.

### Pós-venda
- O formulário de pós-venda cria uma `ContactMessage` com assunto e corpo descritivos (serviço, veículo, concessionário, data e observações), reutilizando `createMessage`.
- Test drives e pós-venda não exigem login; quando existe sessão, o test drive fica associado ao utilizador.

### Conteúdo provisório
- Sobre, termos e privacidade foram preenchidos com texto de demonstração. Termos e privacidade estão explicitamente marcados como provisórios.
- FAQ passou de `<details>` para o `Accordion` Base UI.

## Pendente
- Mapa de concessionários por integrar (bloco provisório na página pública).
- Textos legais (termos e privacidade) são provisórios.
- Persistir o intent de favorito após login (actualmente o utilizador tem de repetir a acção).
- Formulários administrativos e páginas de conteúdo continuam provisórios.

## Parte 5 (Autenticação, checkout e gestão de pedidos)

### Autenticação e controlo de acesso
- Login, registo, recuperação e redefinição usam React Hook Form + Zod no cliente e voltam a validar com Zod no `action` do servidor.
- Após login, utilizadores com sessão são redireccionados para o destino do papel: `admin`/`operator` → `/admin`, `customer` → `/conta`; utilizadores internos em `/conta` são redireccionados para `/admin`.
- `redirectTo` continua a ser usado para clientes, mas apenas se for um caminho interno, seguro e acessível ao papel; caso contrário aplica-se o destino por defeito.
- `admin` e `operator` têm acesso às rotas de administração nesta fase, porque ainda não existe matriz granular de permissões por módulo.
- 403 usa `statusText` específico e `PublicErrorBoundary` mostra uma página “Sem permissão” com retorno ao painel do papel.

### Registo e perfil
- O BI é validado no formato fictício `9 dígitos + 2 letras + 3 dígitos` (ex.: `123456789LA001`).
- O NIF tem exactamente 9 dígitos e o telemóvel é normalizado no formato angolano (9 dígitos começados por 9, com suporte para espaços, hífenes e prefixo `+244`).
- O registo exige aceitação explícita dos termos; as contas criadas ficam com papel `customer`.

### Checkout e pagamento
- O checkout tem três passos: configuração e concessionário, dados do comprador e confirmação.
- O rascunho fica num cookie de sessão separado (`__hyundai_checkout`) com validade de 2 horas; só é aceite se pertencer ao mesmo modelo.
- A criação do pedido volta a validar stock, versão, cor, concessionário e acessórios no servidor antes de reservar stock.
- As referências seguem o formato `HA-AAAA-NNNNNN`; os preços, IBAN e demais dados bancários continuam fictícios.
- O comprovativo aceita PDF, JPG ou PNG até 5 MB. Para esta fase é convertido para `data:<mime>;base64,...` em memória; em produção deve ser substituído por armazenamento de ficheiros.
- A rejeição do comprovativo permite novo envio pelo cliente; o cancelamento e a confirmação de pagamento libertam a reserva de stock apenas uma vez através de `stockReserved`.

### Estados do pedido
- Estados: `created`, `awaiting_payment`, `proof_submitted`, `payment_confirmed`, `ready_for_delivery`, `completed`, `rejected`, `cancelled`.
- Cada transição registada em histórico inclui acção, estado anterior, estado novo, nota, autor e data.
- O cliente pode cancelar pedidos em `awaiting_payment`, `proof_submitted` ou `rejected`; não pode alterar pedidos já confirmados, prontos, concluídos ou cancelados.

### Pendente
- Substituir comprovativos em memória por um serviço de armazenamento real.
- Definir permissões granulares entre `admin` e `operator`.
- Persistir o intent de favorito/test drive após login quando aplicável.
- Formulários administrativos e páginas de conteúdo continuam provisórios.
- Ligar a camada de serviços a base de dados, autenticação e pagamentos reais numa fase posterior.

## Parte 6 (Tabelas reutilizáveis)

### TanStack Table v9
- Implementado com a API v9 (`tableFeatures`, `useTable`, `table.FlexRender`, `createColumnHelper` não usado por simplicidade; colunas declaradas como `ColumnDef[]`). Sem APIs v8 (`useReactTable`, `getCoreRowModel`, etc.).
- `DataTableFeatures` (`app/components/data-table/data-table-features.ts`) regista ordenação, filtro por coluna, paginação, visibilidade de colunas e selecção de linhas, com row models (`createSortedRowModel`, `createFilteredRowModel`, `createPaginatedRowModel`).
- Para ordenação numérica foi usada `sortFn_basic` (a build v9 instalada não expõe `sortFn_number`).

### Componentes
- `DataTable` (`components/data-table/data-table.tsx`): pesquisa por coluna, toolbar/filtros, acções em lote, menu de colunas, estados vazio/carregamento (skeleton), scroll horizontal e paginação.
- `DataTableColumnHeader`, `DataTablePagination`, `DataTableViewOptions` em `components/data-table/`.

### Demonstração
- `/admin/pedidos` usa `<DataTable />` com dados reais de `listOrders()`: pesquisa por referência, filtro por estado, ordenação, paginação, visibilidade de colunas, selecção de linhas e acção em lote (“Limpar selecção”).
- Coluna “Data” fica oculta por omissão em ecrãs pequenos (`mobileHiddenColumnIds`); acções permanecem sempre visíveis.

## Parte 7 (Área de cliente)

### Layout da conta
- `DashboardLayout` passou a mostrar breadcrumb derivado dos itens de navegação: Início → área → página actual, com “Detalhe do pedido” em rotas mais profundas. O nome do utilizador continua no cabeçalho através de `SessionHeaderActions`.
- A barra lateral mantém o comportamento `Sheet` no telemóvel e ícones com tooltip quando colapsada.

### Visão geral
- O resumo conta pedidos activos (exclui concluídos e cancelados), o próximo test drive futuro (pendente ou confirmado) e o total de favoritos.
- É destacado o primeiro pedido que exige acção do cliente (`awaiting_payment` ou `rejected`), com atalho directo para o envio/reenvio de comprovativo.
- Os favoritos recentes são ordenados pela data em que foram guardados (`listFavoriteCarsDetailed`), mostrando uma lista compacta com imagem.

### Pedidos e detalhe
- `/conta/pedidos` usa `<DataTable />` com pesquisa por referência, filtro por estado, ordenação, paginação, visibilidade de colunas e acções por linha (ver detalhe, pagar/reenviar, copiar referência).
- O detalhe inclui dados do comprador, acessórios com preços, linha do tempo visual do histórico, motivo de rejeição e acções condicionais ao estado. O botão muda de “Enviar comprovativo” para “Reenviar comprovativo” quando o pedido foi rejeitado.

### Test drives e favoritos
- A lista de test drives mostra estado, datas e permite cancelar marcações pendentes ou confirmadas através de acção `POST`; marcações já concluídas/canceladas não têm acção.
- Os favoritos usam `<CarCard />` numa grelha, com botão de remoção sobre o cartão e confirmação por estado de sucesso.

### Perfil
- Edição de dados pessoais e alteração de palavra-passe usam React Hook Form + Zod no cliente e validação equivalente no `action`.
- O email de acesso é apenas de leitura nesta demonstração. A alteração de palavra-passe confirma a palavra-passe actual e guarda a nova apenas em memória (`updateProfile`/`changePassword`).
- As mensagens de sucesso usam parâmetros de URL (`?perfil=1`, `?palavra-passe=1`) para sobreviver ao redirect e evitar reenvio do formulário.

### Seed de demonstração
- A conta `cliente@exemplo.ao` recebeu também pedidos em `awaiting_payment` e `rejected` para demonstrar os atalhos de acção e o reenvio de comprovativo.

### Pendente
- Notificações por email/SMS para mudanças de estado.
- Upload de comprovativos em armazenamento real (continua em memória).
- Edição do email de acesso e verificação de email.

## Parte 8 (Painel de administração)

### Papéis e permissões
- `admin` acede a todos os módulos; `operator` acede apenas a Pedidos, Test drives e Mensagens. A navegação é filtrada no `AdminLayout` e cada `loader`/`action` volta a validar o papel com `requireRole`.
- O resumo (`/admin`) é exclusivo de `admin`; um `operator` é redireccionado para `/admin/pedidos`.
- Criada uma conta `operator` de demonstração (`operador@exemplo.ao` / `Demo@1234`) para testar as restrições sem criar utilizadores.
- O sistema impede que um administrador remova o próprio papel, desactive a própria conta ou elimine o último administrador activo.

### Feedback e confirmações
- Mutações redireccionam para `?sucesso=...` ou `?erro=...`; `ActionToast` lê os parâmetros, mostra o toast e remove-os do URL com `navigate(..., { replace: true })`.
- `Toaster` (Base UI) foi integrado no `root.tsx`; o feedback aparece apenas dentro da área administrativa através do `AdminLayout`.
- Ações destrutivas usam `ConfirmSubmit`/`ConfirmForm` com `AlertDialog`. Campos adicionais no diálogo usam o `formId` gerado e submetem o formulário externo, evitando formulários aninhados.

### Formulários complexos
- Veículos, concessionários, conteúdo e definições submetem JSON através de `useSubmit(..., { encType: "application/json" })`; o `action` detecta `content-type: application/json` e valida novamente com Zod.
- Formulários de ações simples (stock, pedidos, test drives, mensagens e confirmações) continuam com `FormData` e `Form` do React Router.
- IDs de novas versões, cores, imagens e acessórios são gerados no servidor (`loader`) para evitar diferenças de hidratação.
- `carAdminFormToInput` converte linhas de texto (`grupo | etiqueta | valor`) no modelo `Car`; a validação final usa também `carSchema`.

### Veículos, stock e imagens
- A listagem calcula preço base e stock no `loader`, evitando importar serviços `.server` no código cliente.
- Veículos podem ser arquivados individualmente ou em lote e reactivados; ao editar versões/cores, o stock é sincronizado (remove combinações inválidas e cria entradas a zero para novas combinações).
- `getImage()` aceita IDs internos ou URLs absolutas (`http://`/`https://`), permitindo usar imagens externas nos formulários sem alterar o seed.

### Pedidos, test drives e mensagens
- O detalhe do pedido permite confirmar/rejeitar comprovativo, marcar pronto para entrega, concluir e cancelar, com motivo obrigatório na rejeição.
- A listagem de pedidos filtra por estado e intervalo de datas via URL e permite cancelamento em lote com confirmação.
- Test drives podem ser confirmados, concluídos, reagendados e cancelados; mensagens podem ser marcadas em tratamento, resolvidas ou reabertas.

### Utilizadores, conteúdo e definições
- Utilizadores internos são criados com papel `admin` ou `operator`, palavra-passe inicial e validação de email único.
- Concessionários, banners e FAQ têm CRUD completo; a edição usa parâmetros de URL (`?editar=`, `?editar-banner=`, `?editar-faq=`) para manter o formulário preenchido sem estado adicional.
- `AppSettings` inclui taxa anual do simulador e textos legais. O simulador público usa a taxa configurada.
- A reposição de dados de demonstração (`resetDemoData()`) exige confirmação e restaura o seed completo.

### Seed de demonstração
- Pedidos, test drives e mensagens passaram a escolher apenas utilizadores com papel `customer`; a inclusão do operador não desloca os clientes dos dados simulados.

### Pendente
- Persistência real em base de dados e armazenamento de ficheiros.
- Notificações por email/SMS quando o estado de pedidos, test drives ou mensagens muda.
- Auditoria detalhada de ações administrativas (autor, IP, antes/depois) além do histórico de pedidos.

## Parte 9 (Revisão final)

### Limpeza e consistência
- Removida a rota temporária `/estilos` e o respectivo ficheiro. Rotas inexistentes passam a responder com HTTP 404 através do `loader` da rota `*`.
- Removidas dependências directas não usadas (`framer-motion`, `motion` e `@fontsource-variable/geist`). `isbot` foi mantido como dependência directa porque o React Router o volta a adicionar durante o `typegen`. `shadcn` foi movido para `devDependencies`, por ser ferramenta de desenvolvimento.
- A animação dos cartões passou de Motion para CSS (`tw-animate-css`), reduzindo o JavaScript enviado às páginas públicas; o `MotionConfig` foi removido do `root`.
- Traduzidos textos de acessibilidade herdados dos componentes shadcn (carrossel, sidebar, paginação, toast, breadcrumb, diálogo e sheet).
- O `DashboardLayout` passou a incluir `RouteProgress`, link “Saltar para o conteúdo principal” e `main` focável. O `PublicLayout` também recebeu foco programático no conteúdo principal.
- O detalhe de veículo passou a usar `formatKz` em vez de `toLocaleString` manual.
- A lista de test drives da conta passou a usar `DataTable`, com pesquisa, ordenação, paginação e ocultação de colunas em mobile.

### Imagens e desempenho
- Imagens de catálogo, comparador, detalhe e comprovativos têm `width`/`height` explícitos; as miniaturas da galeria também foram corrigidas.
- `getImage()` usa dimensões coerentes (`800 × 600`) para URLs externas.
- O inventário `IMAGES.md` foi actualizado com instruções de substituição e distinção entre imagens de catálogo e comprovativos.

### Validação
- Testado por HTTP o fluxo completo: registo, compra de Grand i10, envio de comprovativo, rejeição, reenvio, confirmação de pagamento, pronto para entrega e conclusão.
- Testado o cancelamento pelo cliente e a libertação de stock: a quantidade passou de 2 para 1 ao criar o pedido e voltou a 2 após o cancelamento.
- Confirmado que `/estilos` e outras rotas inexistentes respondem com 404.
- `README.md` reescrito com instalação, contas demo, funcionalidades, estrutura, imagens, tema, integração real e limitações.


## Correcção de bugs — ciclo 1

### Detalhe administrativo de pedidos
- O detalhe de pedido na administração passou a exportar um `ErrorBoundary` próprio (`AdminErrorBoundary`), que mantém a barra lateral e o cabeçalho administrativos caso ocorra um erro de carregamento ou de acção. Antes, qualquer erro era apanhado pelo `ErrorBoundary` global e apresentado com o layout público, o que parecia a página inicial do site.
- A alteração de estado continua a usar o padrão post-redirect-get para a mesma rota (`/admin/pedidos/:id?sucesso=...`), de forma a que o feedback seja apresentado pelo `ActionToast` sem reapresentar o formulário. O redireccionamento é sempre interno à área administrativa.
