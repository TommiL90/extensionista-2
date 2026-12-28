# Score 2.0.0 — banho em família (28/12/2026)

Aprovado por Tomi em 28/12/2026. O público principal são turistas, famílias e praticantes ocasionais de esporte. Substitui os pesos da versão 1.1.0 (água 35%, vento 35%, chuva 20%, temperatura 5%, nuvens/UV 5%).

| Componente | Peso | Motivo |
|---|---:|---|
| Qualidade da água | 30% | Continua sendo o maior componente; impróprio nunca entra no Top 5. |
| Ondas | 25% | Principal dificuldade para crianças e quem não conhece o mar. |
| Vento, direção e rajadas | 20% | O mesmo vento pode agitar uma praia e deixar outra protegida. |
| Chuva | 15% | Afeta o passeio e a qualidade da água. |
| Sensação térmica | 7% | Importa para famílias ficarem na praia. |
| Nuvens e UV | 3% | Um dia nublado ainda pode ser bom para nadar. |

Os limiares são regras editoriais do QualPraia, não limites oficiais de segurança.

## Orientação da praia

- Arquivo: `src/server/shore-orientations.json`, por ponto, marcado como aproximado. Fica fora de `data/` porque a atualização do IMA reescreve `data/points.json`.
- Fonte: OpenStreetMap (© OpenStreetMap contributors, ODbL), vias `natural=coastline` e relações da Lagoa da Conceição e da Lagoa do Peri, baixadas em 28/12/2026.
- Método: projeção local em metros; encontra o trecho mais próximo de cada ponto; amostra a costa a cada ~25 m até 1,2 km desse trecho; calcula a normal voltada para a água e faz a média vetorial ponderada pelo comprimento e por `exp(-(d/600)²)`. No OSM, a terra fica à esquerda e a água à direita no sentido da via costeira. Nas lagoas, o lado da água é determinado por teste de ponto no polígono.
- Conferência visual de uma amostra de pontos. Alguns pontos ficam em extremidades curvas da praia, perto de canais; a orientação local pode diferir da orientação geral da praia.
- Se o IMA mover um ponto mais de 300 m ou mudar sua praia, a orientação antiga é ignorada.
- Reprodução: `scripts/derive-shore-orientation.py`.

## Vento

Open-Meteo `wind_direction_10m` informa de onde o vento vem; `wind_gusts_10m` informa rajadas. A direção diária (9h–17h) é a média circular ponderada pela velocidade.

Com θ = direção do vento − orientação da praia:
- componente do mar = velocidade × cos θ (positivo: do mar para a terra; negativo: da terra para o mar);
- componente lateral = velocidade × |sen θ|.

Classificação: calmo abaixo de 8 km/h; do mar se cos θ ≥ 0,5; da terra se cos θ ≤ −0,5; caso contrário, lateral.

Vento médio e rajadas são multiplicados por `1 + 0,25 × cos θ` (cos θ ≥ 0) ou `1 + 0,35 × cos θ` (cos θ < 0). Depois, o vento médio vale 100 até 10 km/h e 0 a partir de 35 km/h; a rajada vale 100 até 20 km/h e 0 a partir de 55 km/h, com interpolação linear. Nota do vento = 60% média + 40% rajadas. Vento muito forte da terra também reduz a nota. Sem direção ou orientação, usa-se só a força.

## Ondas

`scripts/refresh-data.ts` consulta `wave_height` e `wave_period` na Open-Meteo Marine para cada ponto, no servidor, com o mesmo timeout de 30 s e validação zod. Guarda o máximo entre 6h e 19h.

- Até 0,5 m: 100; a partir de 2 m: 0; linear entre os dois.
- Período acima de 10 s aumenta a altura efetiva em até 15% (máximo a partir de 15 s).
- Lagoas (Conceição e Peri): o modelo marinho devolve ondas do oceano vizinho. Essas ondas não são exibidas; o componente de ondas usa a nota do vento local como aproximação.

## Falha da previsão marinha

Se a API marinha falhar (rede, timeout, resposta inválida ou nenhuma onda), o pipeline mantém o último snapshot em disco e registra `status.marine.ok = false`. O restante da atualização continua.

No site, se a atualização marinha falhou ou tem mais de 20 horas, as ondas antigas não são exibidas nem usadas. O mesmo vale para um ponto ou dia sem altura de onda: o pipeline marca `wave_available = false` em vez de interpretar a ausência como mar calmo. Nesses casos, o componente de ondas recebe 50 (neutro), e uma falha geral mostra aviso na barra de atualização. Quando a previsão marinha falha, está desatualizada ou não há ondas em nenhuma praia naquele dia, as lagoas também recebem 50 no componente de ondas. Com previsão marinha válida, as lagoas continuam usando a nota do vento local. O ranking continua apenas com pontos próprios. Se o clima falhar, mantém-se o comportamento anterior.

## Grades

- Clima: ~9–11 km.
- Mar: ~8–9 km; as células recebidas estão separadas por cerca de 0,083° (MeteoFrance MFWAM: 0,08°, ~8 km). Outros modelos combinados pela Open-Meteo Marine chegam a ~25 km. Fonte: https://open-meteo.com/en/docs/marine-weather-api
