# QualPraia — Qual praia hoje?

Ranking diário e acessível das **praias próprias para banho em Florianópolis/SC**, cruzando o relatório oficial de balneabilidade do **IMA/SC** com a previsão do tempo da **Open-Meteo** consultada **nas coordenadas de cada ponto de coleta**. Disponível em português, espanhol, inglês e russo.

> Site não oficial. A condição da água é a da última coleta do IMA/SC, sempre exibida com data — não é previsão de qualidade da água.

Projeto da **Atividade Extensionista II** (Uninter — Escola Superior Politécnica).

## Comunidade e ODS
- **Comunidade externa:** moradores e turistas de Florianópolis (inclusive turistas argentinos, chilenos, anglófonos e russos) e pequenos hospedagens que orientam hóspedes.
- **ODS:** 3 (Saúde e bem-estar), 11 (Cidades e comunidades sustentáveis), 14 (Vida na água).
- **Desenho universal:** estado sempre escrito (nunca só cor), contraste WCAG AA, alvos de toque ≥ 44 px, navegação por teclado, funciona em 360 px, respeita `prefers-reduced-motion`, PWA com último ranking offline.

## Funcionalidades
- Top 5 do dia (só pontos **próprios**, máx. 1 ponto por praia) com nota, vento, rajadas e chuva.
- Lista e mapa (mapcn/MapLibre) dos 85 pontos de Florianópolis (83 do programa + 2 suspensos), filtro por zona.
- Detalhe por ponto: condição, data da coleta, E. coli, histórico de 5 coletas, hoje + 5 dias, por que está nessa posição, **Como chegar** (Waze/Google Maps) e horários típicos de trânsito (estimativa).
- Metodologia, fontes e FAQ; gerador de post de Instagram (imagem 1080×1350, legenda e texto alternativo por template, sem IA); página de feedback; blog e dicas (conteúdo de exemplo); espaços publicitários rotulados.
- SEO/GEO: páginas estáticas por idioma, hreflang + x-default, sitemap, robots com bots de IA liberados, `/llms.txt`, dados abertos `/data/top5.json` e `/data/pontos.json`, JSON-LD (WebSite, Organization, Dataset, Beach, BreadcrumbList, FAQPage, BlogPosting).
- `/api/health`: última coleta processada, último refresh do clima e erros do pipeline.

## Regras do projeto (não negociáveis)
1. Zero LLM/IA em produção: parser por regras, score por fórmula, Instagram por template.
2. Clima consultado nas coordenadas de cada ponto (sem média por praia).
3. Ponto impróprio nunca entra no Top 5.
4. Fail-closed: se o parser do IMA falhar, mantém o último snapshot válido e mostra aviso de dados desatualizados.
5. Grade de ~9–11 km declarada na metodologia, no rodapé e na legenda.

## Score (versão 2.0.0, `src/server/score.ts`)
Perfil de banho em família. Detalhes, orientação das praias e falhas: [docs/SCORE-FAMILIA.md](docs/SCORE-FAMILIA.md).

| Componente | Peso |
|---|---|
| Qualidade da água (E. coli da última coleta 70% + % das últimas 5 coletas ≤ 800 NMP 30%) | 30% |
| Ondas (altura e período, Open-Meteo Marine, grade ~8–9 km) | 25% |
| Vento médio (60%) e rajada máxima (40%), considerando a direção em relação à praia, 9h–17h | 20% |
| Chuva (mm e probabilidade) | 15% |
| Sensação térmica (ideal 24–30 °C) | 7% |
| Nuvens e UV | 3% |

Resultados censurados do IMA ("<10", "<20", ">24196") entram pelo limite, com o texto original preservado no servidor em `e_coli_raw` e usado para exibir o detalhe do ponto; esse campo não é incluído nos JSON abertos `/data/top5.json` e `/data/pontos.json`. Componente de água sem valor numérico vale 50 (regra neutra), nunca nota máxima.

Nota inteira 0–100. Desempates: nota → menor E. coli → coleta mais recente → zona ainda não representada → número do ponto. Testes com casos dourados em `tests/`.

## Dados
| Arquivo | Origem | Observação |
|---|---|---|
| `data/ima-snapshot.json` | PDF oficial do IMA (`relatorio/downloadPDF/<data>`) + análises por ponto (`relatorio/analisesPonto`) | condição e data do PDF; E. coli das últimas 5 coletas |
| `data/points.json` | payload JSON do mapa público do IMA (`relatorio/mapa`) | `coord_source: ima_map_payload` — lidas do marcador, **não** são coordenadas oficiais publicadas |
| `data/weather.json` | Open-Meteo (CC BY 4.0), 2 lotes multi-coordenada, `cell_selection=sea` | guarda a célula da grade devolvida |
| `data/status.json` | pipeline | sucesso/erro de cada etapa |
| `data/traffic-peaks.json` | curadoria manual | **estimativas** de horários de pico |

## Stack
Next.js 16 (App Router, SSG) + TypeScript · Tailwind CSS v4 + shadcn/ui · mapcn (MapLibre, tiles CARTO) · next-intl · Vitest · **Bun** (runtime e gerenciador de pacotes) · Vercel.

> Cache Components (`cacheComponents`) foi desligado de propósito: o site é 100% estático, gerado a partir de JSON versionado; o pipeline faz commit dos dados e a Vercel publica de novo.

## Como rodar (Bun)
Requisitos: [Bun](https://bun.sh) 1.4+ (`curl -fsSL https://bun.sh/install | bash`).

```bash
bun install
bun run dev            # bun --bun next dev  → http://localhost:3000 (redireciona / pelo idioma do navegador)
bun run test           # Vitest (score, ranking, parser IMA, frescor)
bun run lint && bun run typecheck
bun run build && bun run start   # bun --bun next build / start
```

Next.js roda sobre o runtime do Bun (`bun --bun`) em dev, build e start.

## Atualizar os dados
```bash
bun run data:refresh               # IMA + clima
bun --conditions=react-server scripts/refresh-data.ts --only=weather
```
Automático: `.github/workflows/refresh-data.yml` roda duas vezes por dia, às 07:00 e às 12:00 (horário de Brasília, UTC-3; crons 0 10 * * * e 0 15 * * * em UTC), executa os testes e faz commit de `data/` se algo mudou (a Vercel publica a nova versão).

## Deploy na Vercel
1. Importar o repositório `TommiL90/extensionista-2` em vercel.com (plano Hobby, gratuito).
2. O `vercel.json` já define `bunVersion: "1.x"` (runtime Bun da Vercel), `bun install` e `bun run build`.
3. Variáveis de ambiente: `NEXT_PUBLIC_SITE_URL` (URL final) e `NEXT_PUBLIC_FEEDBACK_FORM_URL` (Google Form).
4. **Firewall → Bot Management:** desativar o bloqueio de "AI bots" para que ChatGPT, Claude, Gemini e Perplexity possam ler o site. Testar: `curl -A "GPTBot" -I https://SEU-DOMINIO/pt` deve responder 200.
5. **Analytics:** depois do primeiro deploy, ativar **Web Analytics** e **Speed Insights** no dashboard do projeto na Vercel (aba Analytics e aba Speed Insights, botão Enable). O código já inclui os componentes de Analytics e Speed Insights; o service worker não intercepta as rotas /_vercel/.
6. Depois de publicar: Google Search Console e Bing Webmaster Tools com o `/sitemap.xml` (veja [docs/INDEXACAO.md](docs/INDEXACAO.md)).

## Registro de acessos (evidência III)
Não há persistência própria (sem banco, sem login). Para prints de fluxo de dados use o Vercel Web Analytics ou o painel do Google Forms; ver `docs/EXPERIENCIA.md`.

## Skills de agente
Instaladas em `.agents/skills` (shadcn, mapcn, impeccable, design-taste-frontend / Taste Skill, seo, ai-seo) — guia de uso em `AGENTS.md`; ver também `docs/SKILLS.md`. Direção visual: `docs/BRAND.md` e `docs/DESIGN-EDITORIAL.md` (só hero, blog, dicas e anúncios).

## Créditos
Balneabilidade: IMA/SC. Clima: [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0). Mapa: © OpenStreetMap, © CARTO.
