# Documento de requisitos — Atividade Extensionista II

**Proyecto:** Praia Boa Hoje Floripa: ranking acessível de praias próprias para banho com previsão do tempo
**Disciplina:** Atividade Extensionista II — Escola Superior Politécnica, Uninter
**Profesora:** Mariane Gavioli Bergamini Fernandes
**Estado:** alcance aprobado en sustancia por Tomi (2026-12-13), con ajuste de pesos del score. **Entrega: jueves 17/12/2026** — estamos atrasados, rige el plan de emergencia de la sección 11. El RU lo agrega Tomi después. Los ítems marcados `[DEFINIR]` están pendientes.
**Principio rector:** solución lo más determinista posible, pensada para uso real. Cero LLM en producción: la IA asiste el desarrollo, nunca la operación diaria.

---

## 1. Problema y comunidad

Florianópolis es una ciudad turística y la información oficial de balneabilidad del IMA/SC existe, pero está dispersa en informes por punto de colecta y no se cruza con las condiciones del día (viento, lluvia, temperatura). Moradores y turistas terminan eligiendo playa sin saber si el punto está propio para baño ni si el viento va a arruinar el día.

- **Comunidad externa:** moradores y turistas de Florianópolis/SC; secundariamente, pequeños negocios de hospedaje que orientan huéspedes.
- **Beneficio social:** decisión informada y segura de dónde bañarse, con información accesible y gratuita.
- **ODS:** 3 (Salud y bienestar), 11 (Ciudades y comunidades sostenibles), 14 (Vida submarina). Máximo 3 en el AVA.
- **Inclusión digital / Diseño Universal:** ver sección 9.

## 2. Alcance

### Incluye (MVP)

1. Web pública con Top 5 de puntos recomendados del día.
2. Lista completa de los 83 puntos de colecta de Florianópolis con su condición.
3. Detalle por punto/playa con previsión de hoy + 5 días.
4. Página de metodología, fuentes, límites y disclaimer.
5. Generador determinista de post de Instagram (imagen + caption + texto alternativo).
6. Formulario/canal de feedback de la comunidad.
7. Pipeline automático de datos: parser IMA + consulta Open-Meteo + caché.

### No incluye

- Previsión de calidad del agua: la condición sanitaria es siempre la de la última colecta oficial, con fecha visible.
- Publicación automática en Instagram vía API en el MVP (generación automática, publicación manual asistida; API como mejora futura).
- Cuentas de usuario, login, base de datos, app móvil nativa.
- Otras ciudades de SC en el MVP (solo Florianópolis).
- Ningún componente de IA/LLM en runtime.

## 3. Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-01 | Mostrar Top 5 diario de puntos **próprios** ordenados por score de confort, máximo 1 punto por playa. |
| RF-02 | Mostrar lista completa de puntos con playa, número de punto, referencia textual y condición Próprio/Impróprio escrita (nunca solo color). |
| RF-03 | Detalle por punto: condición sanitaria, fecha de colecta, E. coli si el informe lo trae, y previsión de hoy + 5 días. |
| RF-04 | Cruzar cada punto con el clima consultado **en las coordenadas del propio punto de colecta**, sin promedios por playa ni zona. |
| RF-05 | Explicar el score: qué variables entran, con qué peso, y por qué un punto quedó en esa posición. |
| RF-06 | Mostrar fecha de colecta IMA y fecha/hora de actualización del clima en todas las vistas. |
| RF-07 | Generar imagen Instagram 1080×1350 con el Top 5 del día, caption y alt text por plantilla. |
| RF-08 | Recoger feedback de la comunidad (formulario) y registrar accesos para evidencia de aplicación. |
| RF-09 | Enlazar siempre la fuente oficial del IMA y declarar que el sitio no es oficial. |

## 4. Datos

### 4.1 Balneabilidad (IMA/SC)

- Fuente: https://balneabilidade.ima.sc.gov.br/ — informe PDF semanal (oct–mar) / mensual (abr–sep).
- 83 puntos en Florianópolis (61 propios y 22 impropios en el informe del 11/12/2026). Puntos 94 y 96 suspendidos por obras.
- No hay API ni CSV oficial documentado: parser determinista del PDF + snapshot JSON versionado.
- El PDF no publica lat/lon: solo playa, número de punto y referencia textual.
- Snapshot sanitario separado del dataset de puntos: `point_id`, `collection_date`, `condition`, `e_coli` (si existe), `report_date`, URL fuente.

### 4.2 Coordenadas de puntos

- Ruta 1: extraer coordenadas del payload del mapa oficial del portal, validándolas contra el PDF.
- Ruta 2: curaduría manual única de los 83 marcadores, contrastada con la referencia textual.
- Cada punto guarda procedencia: `coord_source` (`ima_map_payload` \| `ima_map_manual` \| `reference_geocoded`), `coord_precision_m`, `coord_reviewed_at`, `coord_notes`.
- Nunca declarar "coordenadas oficiales publicadas" si salieron de leer el marcador.
- Dataset por punto: `point_id`, `beach_id`, `beach_name`, `reference`, `municipality`, `latitude`, `longitude`, `status` + campos de procedencia.
- Validaciones: bounding box de Florianópolis, sin duplicados, alerta si un `point_id` del PDF no existe en el dataset (o viceversa).

### 4.3 Clima (Open-Meteo)

- Consulta multi-coordenada (listas separadas por coma, respuesta en el mismo orden), en 2 lotes de ~42 puntos.
- Variables: `temperature_2m`, `apparent_temperature`, `wind_speed_10m`, `wind_direction_10m`, `wind_gusts_10m`, `precipitation`, `precipitation_probability`, `cloud_cover`, `uv_index`, `weather_code`.
- Costo: ~83 llamadas ponderadas por actualización; límite gratuito 10.000/día. Caché en servidor, refresco cada 3–6 h `[DEFINIR: frecuencia exacta]`.
- Atribución CC BY 4.0 visible en metodología.
- **Matiz de grilla (declarar siempre):** el modelo resuelve en ~9–11 km; puntos cercanos de una misma playa pueden compartir previsión idéntica. Guardar la celda devuelta (`grid_latitude`, `grid_longitude`) y evaluar `cell_selection=nearest` vs `land`.

## 5. Score de confort y ranking

> **Actualización 28/12/2026 (score 2.0.0):** pesos vigentes para baño en familia: agua 30%, olas 25%, viento y dirección 20%, lluvia 15%, temperatura 7%, nubosidad/UV 3%. Ver [SCORE-FAMILIA.md](SCORE-FAMILIA.md). Lo siguiente registra la versión inicial.

- Filtro duro: solo puntos **próprios** en la última colecta entran al Top 5. Los impropios se muestran en la lista completa, marcados, nunca recomendados.
- Score 0–100 por función pura, versionada y testeada. Pesos definidos por Tomi (2026-12-13): la temperatura pesa poco y ese peso se reparte entre calidad del agua y viento:
  - **Calidad del agua: 35%** — dentro de los puntos próprios, mejor puntaje para menor E. coli en la última colecta y mejor histórico de 5 semanas (criterio Conama 274/2000: propio = ≥80% de muestras ≤800 E. coli/100 mL; impropio si >20% supera 800 o la última colecta supera 2.000). Si el valor numérico de E. coli no está disponible en la fuente, todos los propios reciben el mismo subscore de calidad y decide el viento; nunca inventar el valor.
  - **Viento y ráfagas: 35%**
  - Precipitación (cantidad + probabilidad): 20%
  - Temperatura / sensación térmica: 5%
  - Nubosidad y UV: 5%
- Desempates por regla explícita, en orden: menor E. coli → colecta más fresca → diversidad de playas. Nunca desempatar con decimales ficticios de la grilla.
- Top 5 con máximo 1 punto por playa; si hay menos de 5 playas propias, completar y declararlo.
- Mismos datos de entrada ⇒ mismo ranking de salida, siempre (tests con casos dorados).

## 6. Requisitos no funcionales — determinismo y operación real

| ID | Requisito |
|---|---|
| RNF-01 | Cero LLM/IA en producción. Costo de tokens por día de operación: 0. |
| RNF-02 | Parser IMA con validación de esquema y *fail-closed*: si el parseo falla, se mantiene el último snapshot válido y se marca desactualizado. Nunca publicar datos adivinados. |
| RNF-03 | Idempotencia: hash del snapshot; si el Top 5 del día ya se generó, no se regenera ni se repostea. |
| RNF-04 | Web estática/ISR (Next.js + TypeScript), sin base de datos ni login. Hosting en tier gratuito `[DEFINIR: Vercel u otro, dominio]`. |
| RNF-05 | Frescura visible: fechas de colecta y de clima siempre a la vista; banner si los datos están vencidos. |
| RNF-06 | Logs del pipeline y chequeo de salud: última colecta procesada, último refresco de clima, errores de parseo. |
| RNF-07 | Todo el código, datasets y snapshots versionados en GitHub (evidencia de desarrollo). |
| RNF-08 | Rendimiento: páginas livianas, aptas para celular con conexión lenta (turista en la playa). |

## 7. Instagram

- Generación automática diaria: imagen 1080×1350 + caption + alt text, todo por plantilla con variables (sin texto generado por IA).
- Caption incluye: Top 5, fecha de colecta IMA, nota de grilla ~9–11 km, disclaimer y enlace a la fuente oficial.
- MVP: publicación manual asistida `[DEFINIR: cuenta de Instagram a usar]`. API oficial de Instagram como mejora futura, fuera del alcance académico.

## 8. Accesibilidad (Diseño Universal)

- Nunca comunicar solo con color: Próprio/Impróprio siempre escrito.
- Contraste suficiente, botones y textos grandes, navegación por teclado, alt text en imágenes (incluida la de Instagram).
- Lenguaje simple en portugués; fechas y fuentes visibles sin buscarlas.
- Funcionar bien en celular básico.

## 9. Texto de metodología (listo para web e informe)

> Cada ponto de coleta do IMA/SC é cruzado com a previsão do tempo consultada nas coordenadas do próprio ponto, sem média por praia ou por região. A condição de balneabilidade é a da coleta oficial mais recente, sempre exibida com sua data. A previsão meteorológica, fornecida pela Open-Meteo, é calculada em uma grade de aproximadamente 9 a 11 km; por isso, pontos próximos da mesma praia podem apresentar a mesma previsão de vento, chuva e temperatura. O ranking recomenda apenas pontos classificados como próprios e ordena esses pontos pelo conforto previsto para o dia.

---

## 10. Entrega académica — qué hay que entregar

Una sola entrega, un solo archivo, sin prórroga:

- **PDF de evidencias**: template `Atividade_Extensionista_II_Evidencias.docx` completado sin alterar su estructura (sin portada ni introducción agregadas, en negro, sin textos de instrucción), guardado como PDF con nombre `RU_NomeAluno_evidencias.pdf`.
- **Dónde:** AVA Univirtus → Trabalhos → Trabalho Final. **Fecha límite: jueves 17/12/2026.**
- **Equipo:** individual o hasta 3 alumnos de la misma turma, curso y oferta; sube uno solo, pero se agregan los RU de todos en el AVA `[DEFINIR]`.

### Contenido del PDF y pesos (evaluación binaria: atende = 100%, não atende = 0; mínimo 70 puntos)

| Sección | Peso | Qué debe contener |
|---|---|---|
| Identificación | 10% | Curso, nombre completo + RU de cada integrante, profesora. |
| Metodología / cronograma | 30% | Mínimo 8 tareas secuenciales en orden lógico, **cada una con duración en días** (sin días = 0 en el criterio). |
| Resultados esperados | 40% | **Ambas** comprobaciones; si falta una, reprobado directo. Ver abajo. |
| Consideraciones finales | 10% | Mínimo 3 aprendizajes y/o dificultades. |
| Formato ABNT / estructura | 10% | Template intacto; referencias no exigidas según la profesora. |

### Comprobaciones obligatorias (40%)

1. **Desarrollo:** video de Tomi de **máx. 5 minutos**, apareciendo y presentándose, explicando el proyecto y sus funcionalidades + link de GitHub con el código y link de la web funcionando. Sin prototipos: debe correr sin errores y todos los links deben abrir.
2. **Aplicación en comunidad externa** (una o más vías; plan: combinar I + III):
   - I. Publicar el proyecto funcionando en LinkedIn (evalúan comentarios y likes).
   - II. Fotos presenciales usando el proyecto con la gente, o grabación de reunión online.
   - III. Para site/app: prints de feedback (WhatsApp o Google Forms) + prints de flujo de datos (usuarios, fecha y hora de acceso / analytics).
   - IV. Declaración firmada y timbrada de institución/ONG/empresa.

### Campos del AVA al subir

Título, local (Florianópolis/SC), nº de personas impactadas (solo el número) `[DEFINIR: estimación y método]`, tipo de actividad (Projeto), iniciativa, ODS (3, 11, 14) y resumen de 1.000–2.000 caracteres (qué se hizo, dónde, a quién benefició, problema, acción y resultados; borrador en portugués ya redactado).

## 11. Cronograma de emergencia — entrega jueves 17/12/2026

El cronograma original de 27 días ya no cabe: quedan 4 días. Se recorta alcance, nunca evidencias. Prioridad absoluta: web funcionando + aplicación comprobable + PDF + video.

| Día | Foco | Resultado del día |
|---|---|---|
| Dom 13/12 (noche) | Requisitos, score y decisiones | Este documento cerrado; RU pendiente de Tomi |
| Lun 14/12 | Datos | Coordenadas (payload del mapa o curaduría priorizada), parser IMA, snapshot, Open-Meteo por punto |
| Mar 15/12 | Producto | Score + ranking con tests, web publicada (Top 5, lista, detalle, metodología), analytics + feedback activos |
| Mié 16/12 | Aplicación | Generador Instagram, publicación LinkedIn + Instagram, difusión y recolección de feedback |
| Jue 17/12 | Entrega | Video ≤5 min, PDF de evidencias, campos del AVA, subida con margen de horas |

Recortes si algo se atrasa, en este orden: detalle por punto simplificado → Instagram como imagen generada por script sin UI → lista completa sin filtros. Nunca recortar: filtro sanitario, fecha de colecta visible, video, evidencia de aplicación, PDF.

Para el informe, el cronograma académico (mínimo 8 tareas con duración en días) se registra con la duración real de cada tarea, sin inventar fechas pasadas.

## 12. Qué falta definir

| # | Decisión | Impacto si se demora |
|---|---|---|
| 1 | RU de Tomi (lo agrega él) | Bloquea identificación, nombre del PDF y subida al AVA. |
| 2 | ~~Fecha límite en el AVA~~ Resuelto: jueves 17/12/2026 | Rige el plan de emergencia; sin prórroga. |
| 3 | Individual o equipo (nombres + RU, misma turma) | Identificación y postagem en el AVA. |
| 4 | Nombre exacto del curso en el template | Identificación (10%). |
| 5 | Aprobación de este alcance y del título del proyecto | Bloquea el inicio del desarrollo. |
| 6 | ~~Pesos del score~~ Resuelto: agua 35%, viento 35%, lluvia 20%, temperatura 5%, nubosidad/UV 5% | — |
| 7 | Hosting y dominio (ej. Vercel + subdominio gratuito) | Link público para evidencias y difusión. |
| 8 | Cuenta de Instagram y frecuencia de publicación | Evidencia de aplicación y uso real. |
| 9 | Canal de feedback (Google Forms / WhatsApp) y herramienta de analytics | Prints de feedback y flujo de datos (vía III). |
| 10 | Estimación de personas impactadas y método | Campo obligatorio del AVA. |
| 11 | Frecuencia de refresco del clima (3 h o 6 h) | Operación y costo (ambas dentro del límite gratuito). |
| 12 | ¿Difusión también presencial (ej. hospedajes) para fotos vía II? | Refuerza la evidencia de aplicación, suma tiempo. |

## 13. Entregables

**Producto (uso real):**
- Web pública funcionando con datos reales y actualización automática.
- Repositorio GitHub con código, datasets, snapshots y este documento.
- Cuenta de Instagram con posts Top 5 generados por plantilla.

**Académico (tarea):**
- PDF único de evidencias en el AVA (`RU_NomeAluno_evidencias.pdf`).
- Video ≤5 min de Tomi presentando el proyecto (link dentro del PDF).
- Evidencias de aplicación: publicación LinkedIn + feedback + analytics (prints dentro del PDF).
- Campos del AVA completos, incluido el resumen de 1.000–2.000 caracteres.

## 14. Criterios de aceptación

- [ ] Los 83 puntos aparecen con condición y fecha de colecta correctas contra el informe IMA vigente.
- [ ] Ningún punto impropio aparece en el Top 5, nunca.
- [ ] El clima de cada punto se consulta en sus coordenadas (verificable en logs/caché).
- [ ] Mismo snapshot + mismo clima ⇒ mismo Top 5 (test automatizado).
- [ ] Si el parser IMA falla, la web sigue en pie con el último snapshot y aviso de desactualización.
- [ ] Imagen, caption y alt text de Instagram se generan sin intervención manual ni IA.
- [ ] Todos los links del PDF de evidencias abren sin login.
- [ ] PDF entregado en el AVA antes de la fecha límite, con nombre correcto.

## 15. Riesgos

| Riesgo | Mitigación |
|---|---|
| El IMA cambia el formato del PDF | Parser con validación + fail-closed + snapshot anterior. |
| Coordenadas no extraíbles del mapa | Curaduría manual presupuestada (+2–3 días) desde el inicio. |
| Puntos cercanos con clima idéntico (grilla) | Declararlo en metodología; desempates por E. coli/frescura/diversidad. |
| Feedback insuficiente de la comunidad | Difusión temprana (LinkedIn + Instagram + hospedajes), no la última semana. |
| Fecha límite del AVA más corta que el cronograma | Recortar alcance (ej. Instagram manual) antes que sacrificar evidencias. |
| Links caídos al momento de la corrección | Hosting estable, chequeo de links antes de entregar. |
