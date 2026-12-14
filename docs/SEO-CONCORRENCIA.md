# SEO e concorrência — análise de 13/12/2026

## Quem já captura a busca

- **FloripaTrip** (floripatrip.com/praias) — concorrente mais forte: guia editorial
  longo (42 praias em tabela, 15 detalhadas), nota do dia, mar, balneabilidade por
  praia agregada ("7 de 8 pontos"), guarda-vidas/bandeiras CBM-SC, trânsito ao vivo,
  perfis de viajante (família, casal, surf), fotos com crédito, links internos para
  onde ficar/roteiros/o que fazer. Fraqueza: agrega por praia, fórmula da nota não
  é aberta, só 15 praias com nota.
- **Vai Ter Praia** (vaiterpraia.com.br/balneabilidade/sc) — espelho completo do
  boletim IMA de todo SC: resumo por cidade em tabela, todos os pontos com referência,
  fonte e datas no topo, tábua de maré por cidade. Fraqueza: sem ranking, sem clima,
  sem recomendação — é consulta, não decisão.
- **floripa.today** — páginas por praia em inglês (e russo) com pontos IMA + ondas/vento
  Open-Meteo. Forte no turista estrangeiro; sem ranking diário.
- **Salva Praia** — boletim nacional + bot de WhatsApp; dado de SC atrasado uma semana
  na consulta de 13/12.
- **IMA oficial + app CBMSC Cidadão + imprensa local** (lista semanal).

## O que eles fazem bem e adotamos

1. **Resposta primeiro, com números e datas no topo** (Vai Ter Praia): home agora
   mostra contagem próprios/impróprios + nº e data do relatório IMA junto ao Top 5.
2. **Página-índice com intenção de busca** (FloripaTrip "/praias"): /praias ganhou
   título "Balneabilidade em Florianópolis: todos os pontos" e intro explicando que
   a classificação é por trecho, nos 4 idiomas.
3. **Dados estruturados do ranking**: ItemList JSON-LD do Top 5 na home.
4. **Links internos por entidade**: página do ponto lista os outros pontos da mesma
   praia com a condição de cada um.
5. **Conteúdo editorial real** em vez de exemplos: posts deixaram de ser "sample";
   novo "Top 10 coisas para fazer em Floripa além da praia" (4 idiomas) captura a
   busca de dia de chuva/vento e linka de volta ao Top 5.
6. **Keyword no title da home**: "Balneabilidade" entrou no metaTitle.

## Diferenciação que mantemos

Ponto de coleta (85, com coordenadas e clima no ponto) em vez de praia agregada;
score com pesos publicados e testes; Top 5 com no máximo 1 ponto por praia;
4 idiomas; Instagram diário automático; dados abertos JSON + llms.txt.

## Próximos passos pós-deploy

- Google Search Console + Bing Webmaster: verificar domínio e enviar sitemap.
- sameAs do Instagram no JSON-LD quando a conta existir.
- Imagem OG 1200×630 dedicada (hoje usa a vertical do Instagram).
- Conteúdo por perfil (famílias, surf, mar calmo) só com dado real do ranking —
  nunca inventar característica de praia sem fonte.

## Mar, maré e esportes (13/12/2026)

Salva Praia cobre balneabilidade + vento com bot de WhatsApp, mas com cara de
conteúdo gerado e dado de SC atrasado. Diferencial adotado: seção "Mar, maré e
esportes hoje" no detalhe de cada ponto, com Open-Meteo Marine no mesmo pipeline
determinístico — ondas (altura/período), swell, temperatura do mar e maré modelada
(horários de preamar/baixamar derivados do nível do mar; modelo ~8 km, declarado
como referência, não tábua oficial). Regras abertas em `src/server/marine.ts`:
surf 0,5–2,0 m com período ≥ 7 s; kite/windsurf vento 22–46 km/h; SUP/caiaque
onda ≤ 0,5 m e vento ≤ 20 km/h. Contexto local: Joaquina/Mole são os beach breaks
de surf, Lagoa da Conceição é o centro de kite/windsurf de água lisa, vento
nordeste predomina na temporada e a maré de Florianópolis é semidiurna com
amplitude geralmente < 1 m.
