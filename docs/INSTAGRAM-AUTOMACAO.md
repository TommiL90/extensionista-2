# Automação do post diário no Instagram

Publicação **100% determinística**: nenhum LLM e nenhum agente participam da operação.
O cron roda no próprio repositório (GitHub Actions), não depende de computador ligado
nem de sessão de navegador.

## Como funciona

1. **07:00** (Brasília) — workflow `refresh-data.yml` atualiza IMA + Open-Meteo, roda os
   testes e faz commit dos JSON; a Vercel republica o site (a imagem do dia é gerada no build).
2. **07:30** — workflow `instagram-post.yml` executa `bun run instagram:publish`
   (`scripts/publish-instagram.ts`):
   - legenda e texto alternativo por template (`src/server/instagram.ts`), com data de
     coleta de cada ponto, nota da grade de ~9–11 km e fonte oficial;
   - imagem pública do site: `/api/instagram/pt?d=AAAA-MM-DD` (1080×1350);
   - Instagram Graph API: cria o container, aguarda `FINISHED` e publica;
   - **idempotente**: registra em `data/instagram-posts.json` e nunca repete o mesmo dia;
   - **fail-closed**: Top 5 incompleto ou erro da API ⇒ não publica e o workflow falha
     visível no GitHub; sem secrets configurados, apenas registra o skip.

Teste manual sem publicar: `bun run instagram:publish -- --dry-run`
(ou Actions → "Post diário no Instagram" → Run workflow com dry-run marcado).

## Configuração única (conta e token)

Pré-requisitos: o site precisa estar publicado (a Meta busca a imagem pela URL pública).

1. Conta do Instagram como **Criador de conteúdo ou Empresa**, vinculada a uma Página do Facebook.
2. Criar um app em [developers.facebook.com](https://developers.facebook.com) e adicionar o produto Instagram.
3. Gerar token de usuário com as permissões `instagram_basic`, `instagram_content_publish`,
   `pages_show_list` e `pages_read_engagement` (Graph API Explorer) e trocá-lo por um
   **token de longa duração** (~60 dias; renovar antes de vencer).
4. Descobrir o ID da conta: `GET /me/accounts` → Página → `GET /{page-id}?fields=instagram_business_account`.
5. No GitHub (Settings → Secrets and variables → Actions), cadastrar:
   - secret `INSTAGRAM_ACCESS_TOKEN`
   - secret `INSTAGRAM_USER_ID`
   - variable `NEXT_PUBLIC_SITE_URL` com a URL pública final do site
6. Rodar o workflow manualmente em dry-run, conferir legenda/imagem, e depois sem dry-run
   para o primeiro post real.

Enquanto os secrets não existirem, o cron roda todo dia e sai com "skip" — nada quebra,
mas também nada é publicado. Para a evidência da Atividade Extensionista II, a publicação
manual assistida (imagem + legenda geradas pelo site) já vale; esta automação é a operação
real do produto depois da entrega.
