# Migração segura para Vercel

Esta pasta é uma cópia independente. O Observatório publicado no ChatGPT Sites/Cloudflare continua funcionando e não é alterado por este projeto.

## Arquitetura gratuita

- Aplicação: Next.js na Vercel Hobby.
- Banco: Neon PostgreSQL.
- E-mails: Resend.
- Duas varreduras diárias: GitHub Actions às 08h e 20h de Fortaleza.
- Código: repositório GitHub separado do site institucional do COMETA.

## Preparação

1. Criar um projeto gratuito no Neon e copiar a conexão PostgreSQL.
2. Configurar localmente `DATABASE_URL` a partir de `.env.example`.
3. Executar `npm run db:generate` e `npm run db:migrate`.
4. Criar um repositório privado no GitHub e enviar esta pasta.
5. Importar o repositório na Vercel.
6. Configurar na Vercel: `DATABASE_URL`, `ADMIN_INITIAL_PASSWORD`, `RESEND_API_KEY`, `ALERT_FROM_EMAIL` e `CRON_SECRET`.
7. Configurar no GitHub: `OBSERVATORIO_URL` com a URL da Vercel e o mesmo `CRON_SECRET`.

## Migração de dados

O banco D1 atual permanece como fonte oficial até a homologação. A transferência deve ser executada uma única vez, em janela de corte:

1. exportar `users`, `profiles`, `monitored_sources`, `opportunities`, `notifications`, `scan_runs` e `email_outbox`;
2. importar no Neon preservando IDs e hashes de senha;
3. ajustar as sequências PostgreSQL para o maior ID importado;
4. validar contagens e uma amostra de registros;
5. testar login, perfil, fontes, varredura, notificações e e-mail;
6. somente depois direcionar o domínio futuro para a Vercel.

Nunca versionar exportações do banco, senhas, hashes, chaves do Resend ou arquivos `.env`.
