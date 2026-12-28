# Handoff — Construir el MVP (Atividade Extensionista II)

> **Para el agente que tome esta tarea:** este documento es autocontenido. Lee también `docs/REQUISITOS.md` (requisitos completos) y los documentos académicos en `docs/` (roteiro, template de evidencias, guía del AVA). Tomi aprobó construir el MVP ahora y completar el informe el jueves en base a la experiencia real de construirlo y aplicarlo.

## 1. Contexto en una línea

Web pública para Florianópolis que cruza la balneabilidad oficial del IMA/SC **por punto de colecta** con viento/clima consultado **en las coordenadas de cada punto**, rankea las mejores playas del día (Top 5) con previsión de 5 días, y genera el post de Instagram del Top 5 por plantilla. Es la Atividade Extensionista II de Uninter (Escola Superior Politécnica, Profa. Mariane Gavioli Bergamini Fernandes) y además un producto de uso real.

- **Entrega académica: jueves 17/12/2026, sin prórroga. Estamos atrasados.**
- Título: *Praia Boa Hoje Floripa: ranking acessível de praias próprias para banho com previsão do tempo*
- Comunidad externa: moradores y turistas de Florianópolis/SC (+ pequeños hospedajes que orientan huéspedes).
- ODS: 3, 11 y 14.
- El RU lo agrega Tomi después. Equipo individual/grupo: sin confirmar, preguntar solo si bloquea.

## 2. Reglas no negociables

1. **Determinista, cero LLM en producción.** La IA asiste el desarrollo; la operación diaria corre sola sin gastar tokens. Parser con reglas, score con fórmula, Instagram por plantilla.
2. **Cruce en los mismos puntos de colecta.** Clima consultado en las coordenadas de cada punto IMA. Nada de promedios por playa ni zona.
3. **Filtro sanitario duro:** punto impróprio jamás entra al Top 5. La condición es la de la última colecta oficial, siempre con fecha visible. No es previsión de calidad del agua.
4. **Fail-closed:** si el parser IMA falla, se mantiene el último snapshot válido con aviso de desactualización. Nunca inventar datos (ni E. coli, ni coordenadas "oficiales").
5. **Honestidad de grilla:** el modelo de clima resuelve en ~9–11 km; puntos cercanos pueden compartir previsión. Declararlo en metodología y caption.
6. **Accesibilidad:** nunca solo color (Próprio/Impróprio escrito), contraste, botones grandes, alt text, celular básico.
7. **Recortar alcance, nunca evidencias** (ver orden de recortes en §7).

## 3. Score (definido por Tomi)

> **Actualización 28/12/2026 (score 2.0.0):** pesos vigentes para baño en familia: agua 30%, olas 25%, viento y dirección 20%, lluvia 15%, temperatura 7%, nubosidad/UV 3%. Ver [SCORE-FAMILIA.md](SCORE-FAMILIA.md). Lo siguiente registra la versión inicial.

| Componente | Peso |
|---|---|
| Calidad del agua | 35% |
| Viento y ráfagas | 35% |
| Precipitación (cantidad + probabilidad) | 20% |
| Temperatura / sensación térmica | 5% |
| Nubosidad y UV | 5% |

- Calidad del agua: filtro duro + subscore dentro de los propios (menor E. coli / mejor histórico de 5 semanas = mejor). Criterio Conama 274/2000: propio = ≥80% de muestras ≤800 E. coli/100 mL; impropio si >20% supera 800 o la última colecta supera 2.000. Si el E. coli numérico no está en la fuente, subscore igual para todos los propios y decide el viento.
- Función pura, versionada, con tests y casos dorados: mismos datos ⇒ mismo Top 5.
- Top 5 máximo 1 punto por playa. Desempates: menor E. coli → colecta más fresca → diversidad de playas.

## 4. Datos — lo ya verificado

- **IMA/SC** (https://balneabilidade.ima.sc.gov.br/): 83 puntos en Florianópolis (61 propios, 22 impropios, informe 11/12/2026); puntos 94 y 96 suspendidos por obras. Informe PDF semanal oct–mar / mensual abr–sep. Sin API ni CSV oficial. El PDF trae playa, número de punto y referencia textual, **sin lat/lon**.
- **Coordenadas:** el portal mapea los puntos (ej. Campeche Ponto 35: -27.68986, -48.48183). Ruta 1: extraer del payload del mapa y validar contra el PDF. Ruta 2: curaduría manual de marcadores contra la referencia textual. Guardar `coord_source`, `coord_precision_m`, `coord_reviewed_at`, `coord_notes` por punto. Dataset de puntos versionado y separado del snapshot sanitario semanal.
- **Open-Meteo:** multi-coordenada por listas separadas por coma, respuesta en el mismo orden; 2 lotes de ~42. ~83 llamadas ponderadas por refresco vs límite gratuito 10.000/día; caché servidor cada 3–6 h; atribución CC BY 4.0. Variables: `temperature_2m`, `apparent_temperature`, `wind_speed_10m`, `wind_direction_10m`, `wind_gusts_10m`, `precipitation`, `precipitation_probability`, `cloud_cover`, `uv_index`, `weather_code`. Guardar celda devuelta (`grid_latitude/longitude`); evaluar `cell_selection=nearest` vs `land`.

## 5. Alcance MVP

**Incluye:** Top 5 del día · lista completa de puntos con condición escrita · detalle por punto con hoy + 5 días · página de metodología/fuentes/disclaimer · generador Instagram (imagen 1080×1350 + caption + alt text por plantilla, publicación manual asistida) · feedback de la comunidad + analytics · pipeline automático (parser IMA + Open-Meteo + caché).

**No incluye:** previsión de calidad del agua · API de Instagram (mejora futura) · login/base de datos/app nativa · otras ciudades · IA en runtime.

Stack sugerido: Next.js + TypeScript, estático/ISR, sin base de datos, hosting gratuito (Vercel o similar; dominio por definir con Tomi).

## 6. Plan día a día

| Día | Foco | Salida |
|---|---|---|
| Lun 14/12 | Datos | Coordenadas de los 83 puntos, parser IMA + snapshot, Open-Meteo por punto |
| Mar 15/12 | Producto | Score + tests, web publicada, analytics + feedback activos |
| Mié 16/12 | Aplicación | Instagram generado, publicación LinkedIn + Instagram, difusión, feedback recolectado |
| Jue 17/12 | Entrega | Video ≤5 min, PDF de evidencias, campos AVA, subida con margen |

## 7. Orden de recortes si hay atraso

1. Detalle por punto simplificado.
2. Instagram como imagen generada por script, sin UI.
3. Lista completa sin filtros.

Nunca recortar: filtro sanitario, fecha de colecta visible, video, evidencia de aplicación, PDF.

## 8. Registro de experiencia (para el informe del jueves)

El informe se completa el jueves **en base a la experiencia real**. Por eso, durante la construcción, mantener `docs/EXPERIENCIA.md` con entradas fechadas y breves:

- Decisiones tomadas y por qué (ej. ruta de coordenadas elegida, pesos del score).
- Dificultades reales encontradas y cómo se resolvieron (mínimo 3 para consideraciones finales).
- Aprendizajes (mínimo 3 entre aprendizajes/dificultades).
- Números reales: puntos procesados, tiempos, feedback recibido, accesos, likes/comentarios.
- Capturas/prints útiles para evidencias: web, Instagram, LinkedIn, analytics, feedback.

Sin este registro, el jueves no hay material honesto para metodología, resultados ni consideraciones finales.

## 9. Entrega académica (jueves 17/12)

Un solo PDF en AVA Univirtus → Trabalhos → Trabalho Final, nombre `RU_NomeAluno_evidencias.pdf`, desde el template `docs/RETIFICADO_Atividade_Extensionista_II_Evidencias (1).docx` sin alterar su estructura (sin portada/introducción agregadas, en negro, sin textos de instrucción).

| Sección | Peso | Requisito |
|---|---|---|
| Identificación | 10% | Curso, nombre + RU de cada integrante, profesora |
| Metodología / cronograma | 30% | Mínimo 8 tareas secuenciales, **cada una con duración en días** (sin días = 0). Registrar duraciones reales, no inventar fechas pasadas |
| Resultados esperados | 40% | **Ambas** comprobaciones o reprobado directo (abajo) |
| Consideraciones finales | 10% | Mínimo 3 aprendizajes y/o dificultades (del registro de experiencia) |
| Formato ABNT / estructura | 10% | Template intacto; referencias no exigidas |

Evaluación binaria por criterio (atende 100% / não atende 0), mínimo 70 puntos.

**Comprobaciones obligatorias:**
1. Desarrollo: video de Tomi ≤5 min apareciendo y presentándose, explicando proyecto y funcionalidades + link GitHub + link web funcionando. Sin prototipos; todos los links deben abrir sin login.
2. Aplicación en comunidad externa (plan: combinar I + III): I) publicación en LinkedIn del proyecto funcionando (evalúan comentarios/likes); III) prints de feedback (Forms/WhatsApp) + prints de flujo de datos/analytics (usuarios, fecha, hora). Alternativas: II) fotos presenciales o grabación de reunión; IV) declaración firmada y timbrada.

**Campos del AVA:** título, local (Florianópolis/SC), nº de personas impactadas (solo número, con método de estimación), tipo de actividad (Projeto), iniciativa, ODS 3/11/14, resumen 1.000–2.000 caracteres (qué, dónde, a quién benefició, problema, acción, resultados).

**Texto de metodología listo (PT):**

> Cada ponto de coleta do IMA/SC é cruzado com a previsão do tempo consultada nas coordenadas do próprio ponto, sem média por praia ou por região. A condição de balneabilidade é a da coleta oficial mais recente, sempre exibida com sua data. A previsão meteorológica, fornecida pela Open-Meteo, é calculada em uma grade de aproximadamente 9 a 11 km; por isso, pontos próximos da mesma praia podem apresentar a mesma previsão de vento, chuva e temperatura. O ranking recomenda apenas pontos classificados como próprios e ordena esses pontos pelo conforto previsto para o dia.

## 10. Pendientes de Tomi

- RU (lo agrega él) · individual o equipo · nombre exacto del curso en el template.
- Hosting/dominio · cuenta de Instagram · canal de feedback y analytics · estimación de personas impactadas.

## 11. Criterios de aceptación

- [ ] 83 puntos con condición y fecha de colecta correctas contra el informe IMA vigente.
- [ ] Ningún impropio en el Top 5, nunca.
- [ ] Clima consultado en las coordenadas de cada punto (verificable en logs/caché).
- [ ] Mismo snapshot + mismo clima ⇒ mismo Top 5 (test automatizado).
- [ ] Parser caído ⇒ web en pie con último snapshot + aviso.
- [ ] Instagram (imagen + caption + alt text) generado sin IA ni intervención manual.
- [ ] Links del PDF abren sin login; PDF subido al AVA el jueves con nombre correcto.
