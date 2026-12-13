# Trânsito — MVP e fase 2

## MVP (custo zero)
- Botões **Como chegar** no detalhe do ponto e no popup do mapa: Waze (`https://waze.com/ul?ll=LAT,LNG&navigate=yes&utm_source=qualpraia`) e Google Maps (`https://www.google.com/maps/dir/?api=1&destination=LAT,LNG&travelmode=driving`, com `origin` se o usuário compartilhou a localização).
- "Usar minha localização": `navigator.geolocation`, guardado só em `sessionStorage`; nunca vai ao servidor nem a analytics.
- `data/traffic-peaks.json`: horários típicos de pico por corredor (SC-401, SC-405/Rio Tavares, Lagoa/Joaquina, pontes). **Estimativas** de curadoria manual, exibidas como orientação geral, não tempo real.
- Nenhuma API paga. Google Directions descartada: os termos proíbem exibir seus dados sobre mapa que não seja do Google.

## Fase 2
- Mapbox Directions `driving-traffic` com `depart_at`, pré-calculado 1x/dia via GitHub Actions: 5 bairros base × ~15 zonas de praia × faixas horárias ≈ 76 mil requisições/mês (dentro das 100 mil gratuitas).
- Resultado em JSON versionado → "melhor horário para ir e voltar" por praia.
- Pesquisa de APIs (Google, TomTom, HERE, Mapbox, Waze) em 13/12/2026.
