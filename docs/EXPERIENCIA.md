# Registro de experiência — QualPraia (Atividade Extensionista II)

> Entradas datadas e curtas. Base honesta para metodologia, resultados e considerações finais do PDF.
> Última atualização: 13/12/2026 (noite), após a primeira versão do MVP e revisão contra `docs/REQUISITOS.md`.

## Decisões

- 13/12/2026 — **Enquadramento do produto:** não é previsão de qualidade da água. É um ranking diário de conforto entre pontos classificados como próprios na última coleta oficial do IMA/SC, ordenados pela previsão do tempo de hoje + 5 dias. A data da coleta aparece sempre.
- 13/12/2026 — **Cruzamento no mesmo ponto de coleta:** o clima é consultado nas coordenadas de cada ponto do IMA, sem média por praia ou por região, porque a classificação sanitária também é por ponto, não pela praia inteira.
- 13/12/2026 — **Solução determinística, zero LLM em produção:** a ideia é uso real, então a operação diária não pode gastar tokens nem depender de um agente. Parser por regras, score por fórmula versionada e testada, Instagram por template. IA só assistiu o desenvolvimento.
- 13/12/2026 — **Pesos do score definidos pelo autor:** qualidade da água 35%, vento e rajadas 35%, chuva 20%, temperatura 5%, nuvens/UV 5%. A temperatura pesa pouco de propósito; esse peso foi redistribuído para água e vento, que são o que realmente decide um dia de praia em Florianópolis.
- 13/12/2026 — **Filtro sanitário duro + subscore:** ponto impróprio nunca entra no Top 5. Entre os próprios, a qualidade da água também pontua (E. coli da última coleta 70% + histórico de 5 coletas 30%, critério Conama 274/2000).
- 13/12/2026 — **Coordenadas do payload do mapa do IMA:** o PDF semanal não publica latitude/longitude, só praia, número do ponto e referência textual. As coordenadas vieram do payload JSON do mapa público (`coord_source: ima_map_payload`), registradas como lidas do marcador — nunca declaradas como coordenadas oficiais publicadas.
- 13/12/2026 — **Fail-closed:** se o parser do IMA falhar, mantém-se o último snapshot válido com aviso de dados desatualizados. Nunca publicar dado adivinhado.
- 13/12/2026 — **Grade meteorológica declarada:** o modelo resolve em ~9–11 km, então pontos vizinhos da mesma praia podem compartilhar a mesma previsão. Isso está declarado na metodologia, no rodapé e na legenda do Instagram, e o desempate não usa decimais fictícios da grade.
- 13/12/2026 — **Site 100% estático a partir de JSON versionado:** sem banco de dados e sem login. O pipeline atualiza os dados 2×/dia (07:00 e 12:00, Brasília) via GitHub Actions, roda os testes e faz commit; a Vercel republica.
- 13/12/2026 — **Instagram semi-automático no MVP:** geração automática de imagem 1080×1350, legenda e texto alternativo por template; publicação manual assistida. API oficial fica como melhoria futura.
- 13/12/2026 — **Quatro idiomas (pt, es, en, ru):** a comunidade externa inclui turistas argentinos, chilenos, anglófonos e russos, além de moradores e pequenos hospedagens.
- 13/12/2026 — **Automação do Instagram também determinística, no cron do repositório:** o post diário roda no GitHub Actions às 07:30 (após o refresh das 07:00), com legenda/texto alternativo por template e imagem gerada pelo site, publicado via Instagram Graph API. Não depende de agente de IA nem de sessão de navegador; é idempotente por dia (`data/instagram-posts.json`) e fail-closed. Depende só de configuração única: conta Criador/Empresa vinculada a Página do Facebook, token de longa duração nos secrets do GitHub e site publicado (a Meta busca a imagem pela URL). Passo a passo em `docs/INSTAGRAM-AUTOMACAO.md`; dry-run validado em 13/12/2026 com o Top 5 real do dia.
- 13/12/2026 — **Relatório depois do MVP:** construir primeiro e completar o informe na quinta-feira (17/12/2026) a partir da experiência real, em vez de escrever metodologia e resultados antes de existirem.
- 13/12/2026 — **Concorrência analisada antes de divulgar:** já existem páginas de balneabilidade em Florianópolis (FloripaTrip, Vai Ter Praia, Salva Praia, entre outras), mas agregam por praia ou apenas espelham o boletim oficial. A diferenciação do QualPraia é o ponto de coleta: 85 pontos com coordenadas, clima consultado em cada ponto, score aberto e reproduzível e Top 5 acionável. Da análise vieram melhorias de conteúdo/SEO (resposta primeiro com contagem de próprios/impróprios e data do relatório, ItemList do Top 5, links entre pontos da mesma praia, conteúdo real no blog) registradas em `docs/SEO-CONCORRENCIA.md`. Não foram copiados perfis de viajante nem características de praia sem fonte verificada.
- 13/12/2026 — **Mar, maré e esportes por ponto:** o pipeline determinístico passou a baixar também dados marinhos da Open-Meteo Marine (ondas, swell, temperatura do mar e nível do mar com maré, modelo de ~8 km declarado como referência, não tábua oficial da Marinha). Cada ponto mostra horários de maré alta/baixa e etiquetas de esporte por regras abertas e testadas (surf: onda 0,5–2,0 m e período ≥ 7 s; kitesurf/windsurf: vento 22–46 km/h; SUP/kayak: onda ≤ 0,5 m e vento ≤ 20 km/h). A pergunta que o produto responde deixou de ser só "próprio ou impróprio" e passou a ser "para qual praia vou hoje, e para fazer o quê".
- 13/12/2026 — **Sustentabilidade do projeto:** espaços publicitários rotulados "Anuncie aqui" com planos mensal/anual via WhatsApp (número só em variável de ambiente, fora do repositório) e projeção de visitas/preços em `docs/PUBLICIDADE.md`, sem promessa de tráfego garantido. Anúncio nunca acima do ranking.

## Dificuldades (mínimo 3)

1. **Prazo curto e já atrasado:** a entrega é quinta-feira 17/12/2026, sem prorrogação, e o tema só foi fechado no domingo 13/12. O cronograma original de 27 dias virou plano de emergência de 4 dias, cortando escopo e nunca evidências.
2. **O IMA não oferece API nem coordenadas no relatório:** o PDF semanal traz condição e referência textual, sem latitude/longitude. Foi preciso encontrar o payload do mapa público para obter as coordenadas dos 85 pontos e registrar a procedência de cada uma.
3. **A previsão do tempo não tem resolução por ponto:** mesmo consultando nas coordenadas exatas de cada coleta, o modelo meteorológico resolve em grade de ~9–11 km. Pontos da mesma praia podem ter vento idêntico, o que exigiu declarar o limite e desenhar desempates honestos (menor E. coli, coleta mais recente, diversidade de zona/praia).
4. **Nem todo ponto próprio tem E. coli numérico simples:** 13 dos 61 pontos próprios do relatório de 11/12/2026 ficaram sem valor no snapshot. Na primeira versão eles recebiam subscore de água 100, vantagem indevida sobre pontos medidos. Investigando na noite de 13/12: o IMA publica resultados censurados com qualificador ("<10", "<20", ">24196") e o parser descartava qualquer texto não numérico, transformando o ponto mais limpo ("<10") e o mais contaminado (">24196") no mesmo "sem dado". Correção (score 1.1.0): o parser preserva o texto original (`e_coli_raw`, exibido no detalhe) e usa o limite como valor ("<10" conta como no máximo 10, com o histórico ainda pontuando); componente realmente ausente/desconhecido vale 50 (neutro), nunca 100. Efeito no snapshot de 13/12 antes do refresh: Itaguaçu (ponto 06, sem valor numérico e com 2.723 no histórico) sai do 1º lugar do Top 5; após o refresh com qualificadores, pontos "<10" voltam a pontuar pelo limite + histórico.
5. **Produto pronto não é aplicação na comunidade:** na revisão da noite de 13/12 o MVP passava em testes, lint, typecheck e build, mas `qualpraia.vercel.app` respondia 404 e o formulário de feedback não estava conectado. Sem URL pública não há feedback, analytics nem evidência de aplicação — o caminho crítico passou a ser deploy + formulário + divulgação, não mais funcionalidades.

## Aprendizados (mínimo 3)

1. **A unidade certa do problema é o ponto de coleta, não a praia:** uma mesma praia pode ter trechos próprios e impróprios (ex.: foz de rio). Rankear por praia inteira esconderia exatamente o risco que o projeto quer evitar.
2. **Determinismo é uma decisão de produto, não só técnica:** para uso real e diário, fórmula auditável e pipeline sem IA custam zero por operação, são reproduzíveis (mesmos dados ⇒ mesmo Top 5) e explicáveis para a comunidade e para o corretor.
3. **Dado ausente também é uma decisão de score:** tratar "sem E. coli numérico" como nota máxima distorce o ranking. Ausência de dado precisa de regra neutra explícita, nunca de um valor inventado ou otimista por omissão.
4. **Evidência se constrói desde o primeiro dia:** vídeo, feedback, analytics e este registro não são burocracia do último dia; sem deploy cedo, não há tempo de acumular uso real da comunidade antes da entrega.
5. **Declarar limites aumenta a confiança:** mostrar data da coleta, fonte oficial, grade de ~9–11 km e o aviso de site não oficial não enfraquece o projeto; é o que permite recomendar praia sem prometer o que o dado não sustenta.

## Números reais

- Pontos processados: **85** (83 do programa + 2 suspensos por obras, pontos 94 e 96), todos com coordenadas do payload do mapa do IMA.
- Relatório IMA vigente no snapshot: nº 2, de **11/12/2026** — **61 próprios, 22 impróprios, 2 suspensos**. Coletas entre 07/12 e 09/12/2026.
- Clima: 85 pontos × 6 dias (hoje + 5), última atualização do snapshot em 13/12/2026 23:40 UTC, pipeline IMA e clima com sucesso (`data/status.json`).
- Correção de E. coli censurado publicada e refresh executado na noite de 13/12/2026: 15 pontos com "<10" e 1 com ">24196" preservados como texto original. Top 5 corrigido do dia: Daniela, Jurerê Internacional, Forte, Sambaqui e Jurerê, todos nota 88.
- Qualidade: **33/33 testes** passando (score, parser IMA incluindo qualificadores de E. coli, coleta, regras de mar/esportes), lint, typecheck e build aprovados na noite de 13/12/2026.
- Acessos / usuários (data e hora): **ainda nenhum** — site não publicado em 13/12/2026 (`qualpraia.vercel.app` respondeu 404 na revisão). Preencher após o deploy, com prints do Vercel Web Analytics.
- Feedbacks recebidos: **ainda nenhum** — formulário não conectado em 13/12/2026 (`NEXT_PUBLIC_FEEDBACK_FORM_URL` vazia). Preencher após conectar o Google Form e divulgar.
- LinkedIn (curtidas / comentários): **ainda não publicado**. Preencher após a publicação do projeto funcionando.

## Prints para evidências

- [ ] Web publicada (home com Top 5 e data da coleta visível)
- [ ] Detalhe de um ponto (condição escrita, E. coli, histórico, hoje + 5 dias)
- [ ] Post de Instagram gerado (imagem + legenda + texto alternativo)
- [ ] Publicação no LinkedIn com curtidas/comentários
- [ ] Feedbacks da comunidade (Google Forms/WhatsApp, com data e hora)
- [ ] Analytics de acessos (usuários, data e hora)
- [ ] Testes e pipeline verdes (CI / atualização automática de dados)

## Pendências até a entrega (quinta 17/12/2026)

1. Deploy público + variáveis de ambiente (URL do site, formulário de feedback e WhatsApp de anúncios) + ativar Analytics/Speed Insights + Search Console/Bing com o sitemap.
2. Criar a conta de Instagram (`@qualpraia.floripa`, kit em `docs/INSTAGRAM-CONTA.md`) e commitar `.github/workflows/instagram-post.yml` (existe só local: a app de Muse não tem permissão de workflows no GitHub).
3. Divulgação e aplicação na comunidade: LinkedIn, Instagram e feedback real, com prints por dia.
4. Vídeo de apresentação de até 5 minutos, PDF de evidências no template, campos do AVA (inclui RU e nº de pessoas impactadas) e subida com margem.

## 28/12/2026 — Score 2.0.0 para famílias

- Pesos rebalanceados para turistas e famílias, incluindo ondas e direção do vento em relação à praia. Orientação aproximada derivada do OpenStreetMap. Ver docs/SCORE-FAMILIA.md.

## 01/01/2027 — Leitura do ranking e acessibilidade

- Com o filtro de pontos próprios, a Lagoa da Conceição passava de 6/9 para 6/6. A lista agora mantém o total da praia e permite consultar a situação e a coleta dos nove pontos.
- O ponto 74 teve 83/100 de conforto mesmo com probabilidade máxima de chuva de 99%. A ficha passou a explicar os pesos e a estimativa pelo vento nas lagoas. As trovoadas ganharam aviso separado. Os pesos da versão 2.0.0 foram mantidos.
- Em tela de 320 px, o seletor de idioma ficava parcialmente fora da tela. Após o ajuste, a página inicial coube nos 320 px nos quatro idiomas. No mapa, testamos a navegação com setas, Enter e Escape em navegador de desktop com emulação de tela pequena.
- As prévias de compartilhamento passaram a identificar o ponto, a condição e a data disponível. O sitemap passou a incluir cada URL de idioma e suas alternativas.
