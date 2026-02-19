# Gestao de Membros

Aplicacao administrativa para gestao de membros e geracao automatica de termo de voluntariado.

## Stack

- Next.js 14 (App Router)
- TypeScript
- Supabase (Auth + Database + Storage)
- TailwindCSS

## Configuracao

1. Crie um projeto no [Supabase](https://supabase.com).

2. Execute o SQL no Supabase (SQL Editor > New query):
   - Cole o conteudo de `supabase/migrations/001_initial.sql` e execute.

3. Crie o bucket de Storage:
   - Storage > New bucket > Nome: `termos` (privado).
   - Policies: permitir leitura/escrita para usuarios autenticados ou use a service role na API (recomendado).

4. Variaveis de ambiente:
   - Copie `.env.example` para `.env.local`.
   - Preencha:
     - `NEXT_PUBLIC_SUPABASE_URL` (Settings > API no painel Supabase)
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
     - `SUPABASE_SERVICE_ROLE_KEY` (Settings > API > service_role)

5. Crie um usuario para login:
   - Supabase > Authentication > Users > Add user (e-mail e senha).

6. Instale e rode:
```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` e faca login.

## Deploy na Vercel

### Opção A: Via Git (recomendado)
1. Crie um repositório no GitHub/GitLab/Bitbucket e faça push do código.
2. Crie um projeto no [Vercel](https://vercel.com) e conecte o repositório.
3. Configure as variáveis de ambiente em **Settings > Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL` – URL do seu projeto Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` – chave anon do Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` – chave service_role do Supabase (Settings > API no painel Supabase)

4. Antes do deploy, execute todas as migrations no Supabase (SQL Editor):
   - `supabase/migrations/001_initial.sql`
   - `supabase/migrations/002_template_termo.sql`
   - `supabase/migrations/003_email_data_encerramento.sql`
   - `supabase/migrations/004_layout_termo.sql`
   - `supabase/migrations/005_template_reembolso.sql`
   - `supabase/migrations/006_diretora_financeira.sql`

5. Crie o bucket `termos` no Storage do Supabase (privado) e configure as policies.

6. Clique em **Deploy**. O framework Next.js é detectado automaticamente.

### Opção B: Via Vercel CLI
1. Instale a CLI: `npm i -g vercel`
2. Na pasta do projeto: `vercel`
3. Siga o assistente e configure as variáveis quando solicitado ou em **vercel.com** > projeto > Settings > Environment Variables.

## Estrutura

- `app/` - Rotas e layouts
- `components/` - UI
- `lib/supabase/` - Cliente Supabase (browser, server, admin)
- `services/` - Membros e configuracoes
- `utils/` - PDF e formatacao
- `types/` - TypeScript

## Funcionalidades

- Login e logout (Supabase Auth)
- Dashboard, CRUD de membros, filtros e paginacao
- Geracao de termo de voluntariado (PDF no Storage)
- Configuracoes (presidente e organizacao)
- Download e regeracao do termo
