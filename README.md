# Observatório de Editais de Fomento

Aplicação web para monitorar fontes oficiais, identificar editais e oportunidades ainda abertos, organizar informações relevantes para submissão e avisar usuários cadastrados quando surgirem novidades.

**Produção provisória:** https://observatorio-fomento.vercel.app

Este guia explica como obter o código, preparar o ambiente, executar localmente, alterar o projeto, atualizar o banco, publicar uma nova versão e planejar uma hospedagem paga.

---

## 1. O que o sistema faz

- Consulta fontes oficiais de fomento e bolsas.
- Abre as páginas específicas das oportunidades encontradas.
- Confirma se o prazo de submissão ainda está aberto.
- Extrai título, agência, categoria, área, publicação, prazo, valor, documentos e PDF oficial.
- Organiza oportunidades de fomento, nacionais e internacionais.
- Permite cadastro e autenticação de usuários.
- Mantém interesses, preferências e alertas no perfil.
- Restringe o gerenciamento de usuários e fontes aos administradores.
- Cria notificações internas para oportunidades novas.
- Envia alertas por e-mail somente para usuários ativos que aceitaram recebê-los.
- Executa duas varreduras automáticas por dia.

## 2. Tecnologias utilizadas

### Aplicação web

- **Next.js 16 (App Router):** páginas, rotas de API e execução no servidor.
- **React 19:** interface e componentes.
- **TypeScript 5:** tipagem e maior segurança durante alterações.
- **Tailwind CSS 4:** estilos e responsividade.
- **Base UI, Radix UI, shadcn, Lucide e Sonner:** componentes, ícones, diálogos e mensagens.
- **React Hook Form e Zod:** formulários e validação.

### Banco de dados

- **PostgreSQL:** banco relacional.
- **Neon:** PostgreSQL gerenciado utilizado na versão publicada.
- **Drizzle ORM:** consultas tipadas e definição das tabelas.
- **Drizzle Kit:** geração e aplicação de migrações.
- **postgres.js:** conexão entre a aplicação e o PostgreSQL.

### Hospedagem e automação

- **Vercel:** hospedagem da aplicação Next.js e implantação automática.
- **GitHub:** versionamento e armazenamento do código.
- **GitHub Actions:** varreduras às 08h e 20h no horário de Fortaleza.
- **Resend:** envio de e-mails transacionais.

## 3. Arquitetura resumida

![Arquitetura da solução do Observatório de Editais de Fomento](public/arquitetura-observatorio.svg)

O diagrama representa os componentes atualmente utilizados e os principais fluxos entre eles:

1. O navegador acessa a aplicação Next.js.
2. As rotas em `app/api` consultam e atualizam o PostgreSQL.
3. O Neon armazena usuários, perfis, fontes, oportunidades, notificações, sessões, varreduras e fila de e-mails.
4. O GitHub Actions chama o endpoint protegido de varredura.
5. A varredura consulta as fontes ativas, valida cada página e atualiza o banco.
6. O Resend envia os alertas que foram incluídos na fila.

## 4. Pré-requisitos

Instale antes de começar:

- **Git:** https://git-scm.com/downloads
- **Node.js 22.13 ou superior:** https://nodejs.org/
- **npm:** instalado junto com o Node.js.
- **Editor recomendado:** Visual Studio Code — https://code.visualstudio.com/
- Acesso ao repositório privado no GitHub.
- Um banco PostgreSQL de desenvolvimento. Recomenda-se criar uma branch separada no Neon.

Confirme as instalações:

```bash
git --version
node --version
npm --version
```

O comando `node --version` deve mostrar a versão 22.13.0 ou mais recente.

## 5. Como baixar o projeto

### Opção A — Git pelo terminal

```bash
git clone https://github.com/michaellopes16/observatorio-fomento.git
cd observatorio-fomento
```

Como o repositório é privado, o GitHub solicitará autenticação. Utilize o navegador, uma chave SSH ou um Personal Access Token. Não use a senha comum da conta como senha do Git.

### Opção B — GitHub Desktop

1. Instale o GitHub Desktop.
2. Entre na conta que possui acesso ao repositório.
3. Selecione **File > Clone repository**.
4. Escolha `michaellopes16/observatorio-fomento`.
5. Defina a pasta local e clique em **Clone**.

### Opção C — arquivo ZIP

1. Abra o repositório no GitHub.
2. Clique em **Code > Download ZIP**.
3. Extraia o arquivo.

O ZIP é adequado apenas para consulta ou alterações isoladas. Para publicar mudanças com histórico, prefira Git ou GitHub Desktop.

## 6. Instalação das dependências

Dentro da pasta do projeto, execute:

```bash
npm install
```

Esse comando lê o `package.json` e instala as dependências em `node_modules`. Essa pasta não deve ser enviada ao GitHub.

Para reproduzir exatamente as versões registradas no arquivo de lock em ambientes automatizados, pode-se usar:

```bash
npm ci
```

Use `npm install` durante o desenvolvimento normal e `npm ci` em CI/CD ou instalações limpas.

## 7. Variáveis de ambiente

Copie o modelo:

### Linux, macOS ou Git Bash

```bash
cp .env.example .env
```

### Windows PowerShell

```powershell
Copy-Item .env.example .env
```

Edite o arquivo `.env`:

```dotenv
DATABASE_URL=postgresql://usuario:senha@host/banco?sslmode=require
ADMIN_INITIAL_PASSWORD=defina-uma-senha-temporaria-forte
RESEND_API_KEY=re_xxxxxxxxx
ALERT_FROM_EMAIL=onboarding@resend.dev
CRON_SECRET=gere-um-segredo-longo-e-aleatorio
```

### Significado das variáveis

| Variável | Finalidade |
| --- | --- |
| `DATABASE_URL` | Conexão PostgreSQL. Use um banco de desenvolvimento, nunca o banco de produção durante testes. |
| `ADMIN_INITIAL_PASSWORD` | Senha usada somente para criar o primeiro administrador quando ele ainda não existe. |
| `RESEND_API_KEY` | Chave secreta do Resend para envio de mensagens. |
| `ALERT_FROM_EMAIL` | Remetente dos alertas. Enquanto não houver domínio verificado, use o remetente de testes autorizado pelo Resend. |
| `CRON_SECRET` | Segredo longo usado para impedir que terceiros executem a varredura. |

### Regras de segurança

- Nunca envie `.env`, senhas, URLs privadas ou chaves para o GitHub.
- O `.gitignore` já ignora arquivos `.env*`, exceto o modelo `.env.example`.
- Não reutilize o banco de produção para desenvolvimento.
- Se uma chave for exposta, substitua-a imediatamente no respectivo serviço.
- Mantenha o mesmo `CRON_SECRET` na aplicação publicada e nos GitHub Actions Secrets.

## 8. Preparação do banco de desenvolvimento

### Alternativa recomendada — branch de desenvolvimento no Neon

1. Entre no painel do Neon.
2. Abra o projeto do Observatório.
3. Crie uma nova branch, por exemplo `development`.
4. Copie a string de conexão dessa branch.
5. Coloque-a em `DATABASE_URL` no arquivo `.env`.

Isso isola testes e migrações dos dados reais.

### Gerar uma migração após alterar o esquema

```bash
npm run db:generate
```

### Aplicar as migrações pendentes

```bash
npm run db:migrate
```

As tabelas principais são:

- `users`: contas, funções e estado dos usuários;
- `profiles`: interesses e preferências;
- `sessions`: sessões autenticadas;
- `monitored_sources`: páginas monitoradas;
- `opportunities`: oportunidades confirmadas;
- `notifications`: notificações internas;
- `scan_runs`: histórico das varreduras;
- `email_outbox`: fila e estado dos e-mails.

## 9. Executar localmente

```bash
npm run dev
```

Acesse:

```text
http://localhost:3000
```

O Next.js recarrega a página automaticamente quando o código é salvo.

Para encerrar, pressione `Ctrl+C` no terminal.

## 10. Comandos disponíveis

| Comando | Uso |
| --- | --- |
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run build` | Compila a aplicação como produção e identifica erros. |
| `npm run start` | Inicia uma compilação de produção já criada. |
| `npm run lint` | Verifica padrões e possíveis problemas no código. |
| `npm run db:generate` | Gera migração após mudança em `db/schema.ts`. |
| `npm run db:migrate` | Aplica migrações no banco indicado por `DATABASE_URL`. |

Antes de publicar uma alteração:

```bash
npm run lint
npm run build
```

## 11. Estrutura do projeto

```text
observatorio-fomento/
├── app/                         páginas, componentes e APIs do Next.js
│   ├── api/                     autenticação, perfil, fontes, usuários e varredura
│   ├── admin/                   páginas exclusivas do administrador
│   └── perfil/                  páginas do perfil do usuário
├── db/
│   ├── schema.ts                definição das tabelas
│   └── index.ts                 conexão com o PostgreSQL
├── drizzle-pg/                  migrações PostgreSQL
├── public/                      logos, imagens e arquivos públicos
├── .github/workflows/           automações do GitHub Actions
├── .env.example                 modelo de configuração
├── drizzle.config.ts            configuração do Drizzle Kit
├── package.json                 scripts e dependências
└── README.md                    este guia
```

## 12. Onde alterar cada funcionalidade

- **Página inicial e componentes principais:** `app/page.tsx`.
- **Estilos globais e responsividade:** arquivos CSS dentro de `app`.
- **Login, cadastro, logout e senha:** `app/api/auth/`.
- **Perfil e interesses:** `app/perfil/` e `app/api/profile/`.
- **Fontes monitoradas:** `app/admin/fontes/` e `app/api/sources/`.
- **Usuários administrados:** `app/admin/usuarios/` e `app/api/users/`.
- **Varredura, filtros, extração e e-mails:** `app/api/opportunities/route.ts`.
- **Estrutura do banco:** `db/schema.ts`.
- **Agendamento:** `.github/workflows/scan-opportunities.yml`.
- **Imagens e logos:** `public/`.

## 13. Fluxo recomendado para fazer alterações

1. Atualize sua cópia local:

```bash
git switch main
git pull origin main
```

2. Crie uma branch:

```bash
git switch -c ajuste/nome-da-alteracao
```

3. Execute o sistema:

```bash
npm install
npm run dev
```

4. Faça e teste a alteração.
5. Verifique:

```bash
npm run lint
npm run build
```

6. Registre a mudança:

```bash
git status
git add .
git commit -m "Descrição objetiva da alteração"
git push -u origin ajuste/nome-da-alteracao
```

7. Abra um Pull Request no GitHub.
8. Revise a prévia criada pela Vercel.
9. Faça merge somente após a validação.

Alterações enviadas à branch `main` geram automaticamente um deployment de produção.

## 14. Como testar as partes principais

### Teste básico

- página inicial abre sem rolagem horizontal no celular;
- abas de fomento, nacionais e internacionais funcionam;
- pesquisa e filtros funcionam;
- cards abrem a página específica e o PDF correto;
- cadastro, login, logout e alteração de senha funcionam;
- perfil e preferências são salvos;
- usuário comum não acessa páginas administrativas;
- administrador gerencia fontes e usuários.

### Teste da API pública

```bash
curl http://localhost:3000/api/opportunities
```

### Teste protegido da varredura

```bash
curl -H "Authorization: Bearer SEU_CRON_SECRET" \
  "http://localhost:3000/api/opportunities?refresh=1&force=1&run=teste-local"
```

Nunca coloque o segredo em arquivos versionados, capturas de tela ou mensagens públicas.

### Teste de e-mail

- Use uma chave de testes do Resend.
- Com `onboarding@resend.dev`, o Resend normalmente restringe os destinatários à conta autorizada.
- Verifique a situação no painel do Resend: delivered, bounced, failed ou suppressed.
- Não crie oportunidades falsas no banco de produção para testar.

## 15. Varreduras automáticas

O arquivo `.github/workflows/scan-opportunities.yml` possui:

```yaml
schedule:
  - cron: "0 11,23 * * *"
```

O GitHub utiliza UTC. Portanto, 11h e 23h UTC correspondem a 08h e 20h em Fortaleza.

Configure em **GitHub > Settings > Secrets and variables > Actions**:

| Secret | Valor |
| --- | --- |
| `OBSERVATORIO_URL` | URL pública, por exemplo `https://observatorio-fomento.vercel.app`. |
| `CRON_SECRET` | O mesmo segredo configurado no ambiente da aplicação. |

A varredura também pode ser iniciada manualmente pela aba **Actions**, utilizando **Run workflow**.

## 16. Publicação atual na Vercel

1. Importe ou conecte o repositório na Vercel.
2. Selecione **Next.js** como Framework Preset.
3. Deixe Root Directory como `./`.
4. Não defina manualmente Output Directory.
5. Configure as variáveis:
   - `DATABASE_URL`;
   - `ADMIN_INITIAL_PASSWORD`;
   - `RESEND_API_KEY`;
   - `ALERT_FROM_EMAIL`;
   - `CRON_SECRET`.
6. Use `main` como Production Branch.
7. Faça o deployment.
8. Configure `OBSERVATORIO_URL` e `CRON_SECRET` no GitHub.

Após alterar uma variável na Vercel, faça um novo deployment para que a versão publicada receba o novo valor.

## 17. Backup e recuperação

Antes de mudanças importantes:

- crie uma branch no Git;
- crie uma branch ou snapshot no Neon;
- exporte o banco quando necessário;
- confira se as migrações podem ser aplicadas primeiro no ambiente de desenvolvimento;
- não apague deployments estáveis;
- mantenha documentado quais variáveis existem, sem registrar seus valores.

Em caso de falha:

1. reverta o commit ou faça rollback na Vercel;
2. restaure a branch/snapshot do Neon, se o banco tiver sido alterado;
3. confira Runtime Logs da Vercel;
4. confira Actions no GitHub;
5. confira Logs no Resend.

## 18. Hospedagem paga

### Recomendação principal: Vercel Pro + Neon pago

É a opção mais recomendada para este projeto porque mantém a arquitetura atual e exige a menor quantidade de manutenção.

Vantagens:

- implantação automática pelo GitHub;
- HTTPS, CDN, funções e previews já configurados;
- rollback e observabilidade;
- banco PostgreSQL gerenciado separadamente;
- não exige administrar Linux, firewall ou atualizações do servidor;
- migração simples do plano gratuito para um plano pago.

Ao profissionalizar a operação:

1. migre a Vercel para o plano adequado;
2. escolha um plano Neon com capacidade, retenção e backup compatíveis;
3. verifique o domínio institucional no Resend;
4. configure um domínio próprio;
5. habilite alertas de custo e disponibilidade;
6. separe Production, Preview e Development;
7. faça testes de restauração do banco;
8. documente responsáveis técnicos e credenciais institucionais.

A documentação oficial da Vercel informa que o plano Pro possui cobrança mensal por plataforma, assentos e uso. Consulte os preços atuais antes da contratação: https://vercel.com/docs/plans/pro-plan

### Alternativa gerenciada: Railway ou Render

Essas plataformas podem hospedar aplicações Node.js e serviços agendados. Para migrar:

- conectar o repositório;
- definir o comando de build como `npm ci && npm run build`;
- definir o comando de início como `npm run start`;
- configurar todas as variáveis;
- usar o Neon ou um PostgreSQL gerenciado;
- configurar um job agendado para chamar o endpoint protegido;
- configurar domínio e HTTPS;
- validar limites de tempo das requisições de varredura.

Essa alternativa pode ser interessante quando se deseja manter aplicação e tarefas agendadas no mesmo provedor.

### Alternativa com maior controle: VPS

Exemplos incluem AWS Lightsail, DigitalOcean, Hetzner ou uma máquina virtual institucional.

Seria necessário:

- servidor Linux atualizado;
- Node.js 22 ou contêiner Docker;
- usuário sem privilégios de root para a aplicação;
- Nginx ou Caddy como proxy reverso;
- domínio e certificado TLS;
- serviço `systemd`, Docker Compose ou gerenciador equivalente;
- firewall permitindo somente 80/443 e acesso administrativo restrito;
- cron para chamar a varredura duas vezes ao dia;
- backups externos e monitoramento;
- PostgreSQL gerenciado ou Neon;
- processo de atualização e rollback.

Fluxo básico sem contêiner:

```bash
git clone URL_DO_REPOSITORIO
cd observatorio-fomento
npm ci
npm run build
npm run start
```

Para produção real, não execute o processo diretamente no terminal. Use `systemd`, Docker Compose ou outro supervisor. Coloque Nginx/Caddy à frente do Next.js e nunca exponha o arquivo `.env`.

### Qual escolher?

- **Menor esforço e maior compatibilidade:** Vercel Pro + Neon pago.
- **Tudo em uma plataforma gerenciada:** Railway ou Render.
- **Maior controle e responsabilidade operacional:** VPS.
- **Ambiente institucional:** infraestrutura definida pela TI do IFCE, preferencialmente com PostgreSQL gerenciado, HTTPS, backup e monitoramento.

## 19. Checklist antes de uma publicação

- [ ] Trabalhei em uma branch separada.
- [ ] Usei um banco de desenvolvimento.
- [ ] Não incluí segredos no commit.
- [ ] Executei `npm run lint`.
- [ ] Executei `npm run build`.
- [ ] Testei login e permissões.
- [ ] Testei a página no celular.
- [ ] Testei links específicos e PDFs.
- [ ] Revisei migrações do banco.
- [ ] Validei a prévia da Vercel.
- [ ] Confirmei que a varredura não enviará alertas indevidos.
- [ ] Tenho uma forma de rollback.

## 20. Solução de problemas

### `DATABASE_URL não configurada`

Confirme a existência do arquivo `.env`, reinicie `npm run dev` e verifique a variável no provedor de hospedagem.

### Erro de conexão PostgreSQL

Confira usuário, senha, host, banco, `sslmode=require`, permissões e se a branch Neon está ativa.

### Página 404 na Vercel

Confirme Framework Preset **Next.js**, Root Directory `./`, Output Directory vazio e conexão com a branch `main`.

### Varredura retorna 401

O `CRON_SECRET` enviado não corresponde ao da aplicação, ou está ausente.

### Varredura termina sem oportunidades

Confira:

- se a fonte está ativa;
- se a página responde sem bloqueio;
- se os links são páginas específicas;
- se o prazo foi reconhecido;
- se o edital está realmente aberto;
- os registros em `scan_runs`;
- os logs da função.

### E-mail não chega

Confira:

- `RESEND_API_KEY`;
- `ALERT_FROM_EMAIL`;
- domínio verificado;
- consentimento do usuário;
- usuário ativo;
- existência de oportunidade realmente nova;
- total superior a duas oportunidades abertas;
- estado em `email_outbox`;
- logs do Resend e pasta de spam.

## 21. Referências oficiais

- Next.js: https://nextjs.org/docs
- React: https://react.dev/
- Node.js: https://nodejs.org/docs/latest/api/
- TypeScript: https://www.typescriptlang.org/docs/
- Tailwind CSS: https://tailwindcss.com/docs
- Drizzle ORM: https://orm.drizzle.team/docs/overview
- PostgreSQL: https://www.postgresql.org/docs/
- Neon: https://neon.com/docs
- Vercel: https://vercel.com/docs
- Vercel Pro: https://vercel.com/docs/plans/pro-plan
- GitHub Actions: https://docs.github.com/actions
- Resend: https://resend.com/docs

## 22. Observação final

O repositório não contém os valores reais das credenciais. Para restaurar o sistema em outra máquina ou hospedagem, será necessário obter as variáveis com o responsável técnico ou criar novas credenciais nos respectivos serviços.

Antes de qualquer alteração importante, crie uma branch no GitHub e uma branch de desenvolvimento no Neon. Essa separação reduz significativamente o risco de afetar usuários ou oportunidades já cadastradas.
