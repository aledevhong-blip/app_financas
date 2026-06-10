# Finanças Pessoais

App de gestão financeira pessoal — registre receitas e despesas, visualize o dashboard e exporte relatórios em CSV.

## Stack

- **Next.js 16** (App Router) + TypeScript
- **Tailwind CSS** + **shadcn/ui**
- **Recharts** — gráficos de pizza por categoria
- **Supabase** — Auth (e-mail/senha) + PostgreSQL com Row Level Security

## Setup

### 1. Criar projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um projeto
2. No **SQL Editor**, execute o conteúdo de `supabase-schema.sql`
3. Vá em **Project Settings → API** e copie a **Project URL** e a **anon public key**

### 2. Variáveis de ambiente

Edite o arquivo `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
```

### 3. Rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000)

## Deploy na Vercel

1. Suba o projeto no GitHub
2. Importe no [Vercel](https://vercel.com)
3. Adicione as variáveis de ambiente (`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy!

## Funcionalidades

- Login e cadastro com e-mail/senha (Supabase Auth)
- Dashboard com cards de Receitas, Despesas e Saldo
- Gráfico de pizza por categoria (Recharts)
- CRUD completo de transações (criar, editar, excluir)
- Categorias: Alimentação, Transporte, Moradia, Lazer, Saúde, Educação, Salário, Freelance, Outros
- Filtros por mês/ano, tipo (receita/despesa), categoria e busca por descrição
- Exportação em CSV das transações filtradas
- Layout responsivo para desktop e mobile
