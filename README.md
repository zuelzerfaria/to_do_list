# Tarefas

Aplicação pessoal de lista de tarefas (web + PWA instalável), com login, categorias e suporte a metas diárias para subdividir tarefas grandes.

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind v4 · Supabase (Postgres + Auth) · Vercel.

## Funcionalidades

- **Página principal** com tarefas marcadas como "principais"
- **Categorias**: Trabalho, Faculdade, Pessoal
- **Metas diárias**: subdivida uma tarefa grande (ex: "ler livro", 10 páginas/dia, total 300) — aparece como um único card com check do dia e contador de progresso
- **Concluídas só amanhã**: ao marcar concluída, a tarefa fica riscada no feed até virar o dia (sentimento de produtividade no fim do dia) e só migra para a aba "Concluídas" no dia seguinte
- **PWA**: instalável no celular pelo Chrome/Safari
- **Login** com email + senha (Supabase Auth)

## Setup inicial

### 1. Criar projeto no Supabase

1. Crie uma conta grátis em [supabase.com](https://supabase.com)
2. Crie um novo projeto (pode dar qualquer nome e senha)
3. Aguarde alguns minutos enquanto o banco é provisionado
4. Abra **SQL Editor → New query**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**
5. Vá em **Authentication → Sign In / Up** e (opcional) desative "Confirm email" durante o desenvolvimento
6. Em **Project Settings → Data API → Project URL & API keys**, copie:
   - `Project URL` (vai em `NEXT_PUBLIC_SUPABASE_URL`)
   - `anon public` key (vai em `NEXT_PUBLIC_SUPABASE_ANON_KEY`)

### 2. Configurar variáveis locais

Copie `.env.local.example` para `.env.local` e cole as duas credenciais:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### 3. Rodar local

```bash
npm install   # se ainda não rodou
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) e crie sua conta na tela de login.

## Como usar

- **Criar tarefa**: clique em **+ Nova** no topo. Marque "Mostrar na página principal" para ela aparecer no feed principal. Se for uma tarefa grande, ative "Subdividir em meta diária" e informe unidade, meta por dia e total opcional.
- **Concluir tarefa simples**: clique no checkbox. Ela fica riscada até virar o dia, depois migra para **Concluídas**.
- **Bater meta diária**: clique no botão quadrado da tarefa com meta. Ele soma a meta diária no progresso e desabilita até o dia seguinte. Quando o total for atingido, a tarefa conclui automaticamente.

## Deploy grátis no Vercel

1. Faça push deste repositório para o GitHub
2. Em [vercel.com/new](https://vercel.com/new), conecte o repositório
3. Em **Environment Variables**, adicione `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Clique em **Deploy**

A cada `git push` no `main`, o Vercel re-publica automaticamente.

No celular, abra a URL pública no Chrome/Safari e use **Adicionar à tela inicial** — a app se comporta como um aplicativo nativo (PWA).

## Estrutura

```
app/
  page.tsx              página principal (tarefas com show_on_main=true)
  trabalho/             feed por categoria
  faculdade/
  pessoal/
  concluidas/           tarefas concluídas de dias anteriores
  nova/                 formulário de criação
  login/                login + signup
  layout.tsx            layout raiz (NavBar + SW register)
components/
  NavBar.tsx
  TaskCard.tsx          variantes: checkbox simples ou check de meta diária
  TaskList.tsx
  NewTaskForm.tsx
  CategoryPage.tsx      shared por trabalho/faculdade/pessoal
  SwRegister.tsx        registra service worker (PWA)
lib/
  supabase/
    client.ts           cliente browser
    server.ts           cliente server (cookies)
    middleware.ts       refresh de sessão no proxy
  tasks.ts              queries + server actions (única fonte de verdade)
  date.ts               helpers de timezone (start of today, etc)
  types.ts              tipos compartilhados
supabase/
  schema.sql            schema do banco (rodar no SQL Editor)
proxy.ts                proxy de autenticação (Next 16)
public/
  manifest.json         manifest PWA
  icon.svg              ícone PWA (substituir por algo melhor depois)
  sw.js                 service worker
```

## Próximos passos sugeridos

- **App mobile nativo**: como o backend é Supabase, basta criar um projeto Expo/React Native que usa o mesmo SDK — os dados sincronizam automaticamente.
- **Ícones PNG**: gerar ícones 192x192 e 512x512 reais (ex: [realfavicongenerator.net](https://realfavicongenerator.net)) e atualizar `manifest.json`.
- **Modo offline**: o service worker atual é mínimo (cache passivo). Para sincronização offline robusta, considerar [Serwist](https://serwist.pages.dev/) ou Workbox.
- **Lembretes/notificações**: Supabase Edge Functions + Web Push.

## Comandos úteis

```bash
npm run dev      # desenvolvimento
npm run build    # build de produção
npm run start    # rodar build local
npm run lint     # ESLint
```
