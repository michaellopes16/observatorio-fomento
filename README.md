# Observatório de Editais — versão Vercel

Cópia independente do Observatório de Editais de Fomento, preparada para Next.js na Vercel, PostgreSQL no Neon, e-mail pelo Resend e varreduras gratuitas pelo GitHub Actions.

## Desenvolvimento

```bash
cp .env.example .env.local
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

O projeto exige Node.js 22 ou superior. Consulte `MIGRACAO.md` para a publicação e a transferência segura dos dados atuais.

## Garantia de isolamento

Esta cópia não contém a configuração de hospedagem do ChatGPT Sites nem o vínculo com o banco Cloudflare D1. Alterações aqui não modificam o Observatório atualmente publicado.

## Hospedagem provisória

A cópia independente está preparada para implantação contínua na Vercel, mantendo a versão atual em funcionamento durante a migração.

A publicação da branch `main` é realizada automaticamente pela integração entre GitHub e Vercel, usando o preset oficial do Next.js.
