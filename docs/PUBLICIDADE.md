# Publicidade no QualPraia — projeção de visitas e preços

Estimativas honestas para negociar planos mensal/anual de logo. Não prometer tráfego
garantido ao anunciante; vender como patrocínio local com relatório mensal de acessos
(Vercel Web Analytics).

## Base da projeção

- Florianópolis projeta ~3 milhões de turistas na temporada 2025/2026 (15/11–15/05),
  com pico entre dezembro e fevereiro e população da cidade mais que dobrando
  (Prefeitura de Florianópolis, Operação Verão).
- Público-alvo do site: turista e morador decidindo a praia do dia — intenção local
  alta, exatamente o público de pousadas, restaurantes, beach clubs, aluguel de
  equipamentos e passeios.
- Canais: busca orgânica (Google/Gemini/ChatGPT, páginas por ponto), Instagram diário,
  compartilhamento. Site novo: os primeiros meses são rampa de indexação.

## Cenários de visitas/mês

| Fase | Visitas/mês | Premissa |
|---|---|---|
| Lançamento (mês 1–2) | 1.000–3.000 | Divulgação própria + Instagram; Google ainda indexando |
| Verão com SEO funcionando | 10.000–30.000 | Top 10 em buscas de balneabilidade/praia própria + IG diário |
| Verão seguinte (maduro) | 30.000–80.000 | Autoridade acumulada, retorno de usuários, citações em chats de IA |
| Fora de temporada | 20–30% do pico | Moradores e planejamento de viagem |

Impressões do espaço da home ≈ visitas (1 espaço por página; blog/dicas somam pouco
no início). Páginas por visita estimadas: ~1,6.

## Preço sugerido

Referência: patrocínio local fixo equivale a CPM de R$ 15–40 pela intenção alta.
Com 10 mil impressões/mês, isso dá R$ 150–400/mês por espaço.

- **Fundador (primeiros anunciantes, enquanto não há histórico):** R$ 149/mês ou
  R$ 1.490/ano — trava o preço por 12 meses em troca de entrar cedo.
- **Padrão (com analytics comprovando 10 mil+ visitas/mês):** R$ 299/mês na temporada
  ou R$ 1.990/ano.
- **Exclusivo home (só um logo, sem rotatividade):** R$ 499/mês na temporada.

Regras: logo com link, rótulo "Patrocinado" sempre visível, relatório mensal de
visitas/impressões/cliques, sem promessa de tráfego mínimo no plano fundador.
Reajustar só na renovação, com os números reais na mão.

## Implementação

Espaço "Anuncie aqui" na home e nos posts, cartão inteiro clicável para WhatsApp
(`NEXT_PUBLIC_ADS_WHATSAPP` na Vercel, número fora do repositório) com mensagem
pré-preenchida pedindo os planos mensal e anual, nos 4 idiomas.
