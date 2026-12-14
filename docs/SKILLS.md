# QualPraia — Skills de agente (UI + editorial + SEO/GEO)

> Para commitear como `docs/SKILLS.md`. Todos los comandos y URLs fueron verificados el 13/12/2026 en las páginas oficiales (skills.sh, shadcn, mapcn, impeccable.style, tasteskill.dev). El CLI `npx skills` acepta `-a <agente>` (p. ej. `-a cursor`), `-s <skill>`, `-y` (sin preguntas) y `--copy`. Requiere Node 22+. Revisar la auditoría de seguridad de cada skill en skills.sh antes de instalar.

## Set recomendado (5 skills + 1 CLI)

> Actualización 13/12/2026: Taste Skill (`design-taste-frontend`) **está instalado** en `.agents/skills/design-taste-frontend`, solo para páginas editoriales/de contenido, respetando `BRAND.md` y `DESIGN-EDITORIAL.md`. Ver sección "Taste Skill" y `AGENTS.md` ("Skills do projeto — quando e como usar").

Desde la raíz del repo, con el proyecto Next.js ya creado (shadcn necesita `components.json`):

```bash
# 1) shadcn/ui — contexto del proyecto, CLI, theming oklch, composición correcta
npx skills add shadcn-ui/ui --skill shadcn -y

# 2) mapcn — mapa MapLibre como componentes shadcn
npx skills add AnmolSaini16/mapcn -y

# 3) Impeccable — diseño: shape / critique / audit / polish / harden (i18n, overflow) / adapt
npx impeccable install
# alternativa solo-skills: npx skills add pbakaus/impeccable

# 4) SEO técnico (hreflang, sitemap, robots, canonical, JSON-LD) — Addy Osmani
npx skills add https://github.com/addyosmani/web-quality-skills --skill seo -y

# 5) SEO para IA / GEO (cómo ser citado por ChatGPT, Gemini, Claude, Perplexity)
npx skills add https://github.com/coreyhaines31/marketingskills --skill ai-seo -y
```

Opcional: `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines -y` (auditoría de accesibilidad/UX por archivo, reglas empaquetadas, sin red).

Tras instalar, en Impeccable: `/impeccable init` (genera `PRODUCT.md`: pegar ahí la audiencia, el tono y las reglas de accesibilidad de BRAND.md) y `/impeccable document` (genera `DESIGN.md` con los tokens de `globals.brand.css`). Para Codex es `$impeccable`.

Orden de trabajo sugerido: **shape** (plan de la pantalla) → construir con shadcn + mapcn → **critique** → **audit** → **harden** (textos largos en ruso, 360 px) → **polish**. Antes de entregar: `ai-seo` + `seo` sobre las plantillas de página.

## Tabla de decisión

| Skill / fuente | Qué hace | Instalación | ¿Usar? | Por qué |
|---|---|---|---|---|
| **shadcn** (shadcn-ui/ui, 185K instalaciones) | Lee `components.json`, ejecuta `shadcn info --json`, conoce CLI, presets, theming oklch y reglas de composición | `npx skills add shadcn-ui/ui --skill shadcn -y` | **Sí** | Es la base de UI; evita APIs de componentes equivocadas |
| **mapcn** (AnmolSaini16/mapcn) | Instala `@mapcn/map` con la CLI de shadcn y conoce las trampas (altura, orden [lng,lat], basemaps, CSP) | `npx skills add AnmolSaini16/mapcn -y` | **Sí** | Mapa de playas en el MVP (home y lista) y comercios en fase 2. Instalar el componente: `npx shadcn@latest add @mapcn/map` |
| **Impeccable** (pbakaus/impeccable, 24 comandos) | Vocabulario de diseño: critique y audit (accesibilidad, i18n, responsive), polish, harden, adapt; detector de "AI slop" por reglas, sin LLM | `npx impeccable install` o `npx skills add pbakaus/impeccable` | **Sí** | Mejor ajuste para una app de utilidad móvil: revisa y endurece más de lo que decora. Ya incluye su propio `frontend-design` |
| **addyosmani/web-quality-skills › seo** | SEO técnico basado en Lighthouse: robots, sitemap, canonical, hreflang, JSON-LD, móvil | `npx skills add https://github.com/addyosmani/web-quality-skills --skill seo -y` | **Sí** | Cubre el 90 % del SEO técnico multilingüe; honesto (no promete rankings) |
| **coreyhaines31/marketingskills › ai-seo** | GEO/AEO: bloques de contenido extraíbles, autoridad (citas, datos), presencia; cubre ChatGPT, Gemini, Claude, Perplexity, AI Overviews; errores comunes (bloquear bots) | `npx skills add https://github.com/coreyhaines31/marketingskills --skill ai-seo -y` | **Sí** | Complementa al técnico con la parte de ser citado. Está orientado a SaaS: aplicar solo los principios |
| coreyhaines31 › schema | Guía de schema.org / JSON-LD | `... --skill schema -y` | Opcional | Útil si el JSON-LD se complica (Dataset, Beach); el skill `seo` ya trae plantillas básicas |
| resciencelab/opc-skills › seo-geo | SEO + GEO en un solo skill (métodos GEO de Princeton) | `npx skills add https://github.com/resciencelab/opc-skills --skill seo-geo -y` | No | Se solapa con `seo` + `ai-seo`; dos fuentes de verdad pueden contradecirse |
| **Taste Skill** (Leonxlnx/taste-skill, `design-taste-frontend` 2.5.1) | Dirección de arte para sitios de empresa: hero, una sección por pantalla, fotos reales, microinteracciones, verificación en navegador a 1440/768/390 px | Si algún día se quiere probar: `bun x skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"` (reinstalar exige re-auditar, ver `SECURITY-NOTES.md`) (verificado en README) | **Sí, solo páginas editoriales** | Sus reglas se activan en cualquier página y reparten paleta/tipografía propias; chocan con la marca, Impeccable y accesibilidad. Las ideas útiles (fotos reales, márgenes iguales, microinteracciones discretas, revisión en navegador) están en `DESIGN-EDITORIAL.md` para blog, recomendaciones, hero y anuncios |
| Anthropic **frontend-design** (anthropics/skills) | Pide "riesgo estético" y estética distintiva | `npx skills add https://github.com/anthropics/skills --skill frontend-design` | **No** | Redundante: Impeccable trae su propio `frontend-design`; instalar ambos duplica y puede contradecir las reglas de accesibilidad |
| vercel-labs › web-design-guidelines | Audita archivos contra las Web Interface Guidelines | ver comando opcional arriba | Opcional | Revisión extra de a11y; no imprescindible si se usa `audit` de Impeccable |

Dónde quedan los archivos: `npx skills add` crea `.agents/skills/` (enlazado a la carpeta de cada agente, p. ej. `.cursor/skills/` o `.claude/skills/`); `--copy` copia en vez de enlazar. Commitear `skills-lock.json` para poder restaurar con `npx skills install`.

## SEO / GEO: checklist que el build debe cumplir

Nota honesta: nadie puede garantizar que ChatGPT, Gemini o Claude recomienden el sitio. Lo que sí se controla es que sea **rastreable, entendible y citable**. `llms.txt` no está confirmado como señal por los grandes buscadores de IA, pero cuesta minutos.

### Rastreo e indexación
- [ ] HTML **renderizado en el servidor** (SSG/ISR): el Top 5, la fecha y las fuentes están en el HTML inicial, no solo tras JavaScript.
- [ ] URLs por idioma con prefijo siempre visible: `/pt`, `/es`, `/en`, `/ru` (next-intl, `localePrefix: "always"`); sin redirección automática por IP.
- [ ] `<link rel="alternate" hreflang>` para `pt-BR`, `es`, `en`, `ru` y `x-default` (→ pt), reciprocos y con `canonical` autorreferente (Next: `alternates.languages` en `generateMetadata`).
- [ ] `app/sitemap.ts` con todas las URLs (inicio, `/praias`, cada punto, metodología) y `alternates.languages` por entrada; `lastModified` real (fecha de colecta / refresco).
- [ ] `app/robots.ts`: `Allow: /` y enlace al sitemap. Declarar explícitamente los bots de IA como permitidos: **OAI-SearchBot, GPTBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended**. Aclaración: `Google-Extended` solo controla el uso para IA de Google; Google Search y AI Overviews usan Googlebot.
- [ ] En Vercel, desactivar cualquier bloqueo de "AI bots" del Firewall; probar con `curl -A "GPTBot" -I https://dominio/pt` que responde 200.
- [ ] `/llms.txt` (resumen del sitio + enlaces a metodología, Top 5 de hoy, datos JSON y fuentes) y opcional `/llms-full.txt`.
- [ ] Datos abiertos citables: `/data/top5.json` y `/data/pontos.json` públicos con fecha (la fuente de verdad del ranking, ya versionada en el repo).

### Metadatos y social
- [ ] `<title>` y `<meta description>` únicos por página e idioma, con el nombre de marca y la pregunta: "QualPraia — Qual praia hoje em Florianópolis? Top 5 de praias próprias" (≤ 60 / ≤ 155 caracteres).
- [ ] `<html lang="pt-BR|es|en|ru">` correcto; un solo `<h1>` por página; jerarquía de encabezados.
- [ ] Open Graph + Twitter Card por idioma (`og:locale`, `og:locale:alternate`) y `opengraph-image` dinámica por idioma (reutilizar el generador de Instagram 1080×1350).
- [ ] `manifest`, favicon SVG (`assets/favicon.svg`) y `theme-color` claro/oscuro.

### Datos estructurados (JSON-LD, en el HTML del servidor)
- [ ] `WebSite` (con `name: "QualPraia"`, `inLanguage`, `publisher`/`Organization`) en el inicio.
- [ ] `WebPage`/`Article` con `dateModified` real en el Top 5 del día.
- [ ] Punto de colecta: `Beach` (subtipo de `Place`) con `name`, `geo` (GeoCoordinates), `containedInPlace` (Florianópolis, SC, BR), `url`, y `description` con el estado sanitario y su fecha. No marcar nada que no esté visible en la página.
- [ ] `Dataset` para el informe del IMA procesado (`creator` IMA/SC, `temporalCoverage`, `distribution` → JSON, licencia/atribución Open-Meteo CC BY 4.0).
- [ ] `FAQPage` en metodología/inicio (¿Qué significa "própria"? ¿Cada cuánto se actualiza? ¿Es oficial? ¿Qué es la grilla?). Google ya no muestra rich results de FAQ para casi todos los sitios, pero sigue siendo contenido estructurado que los asistentes pueden citar.
- [ ] `BreadcrumbList` en detalle de punto. Validar con el Rich Results Test y validator.schema.org.

### Contenido citable (lo que hace que una IA te elija)
- [ ] **Respuesta primero**: el primer párrafo visible dice "Hoy (13/12/2026) las mejores playas aptas de Florianópolis son X, Y, Z…" en frase completa, generado por plantilla (sin LLM).
- [ ] Cada afirmación con **fecha y fuente** a la vista: "Colecta IMA/SC del 11/12/2026", "Clima: Open-Meteo, actualizado 18:00", enlaces a la fuente oficial.
- [ ] Página de **metodología** completa (fórmula, pesos 35/35/20/5/5, grilla de 9–11 km, límites) y página "Acerca de" con quién lo hace y para qué (proyecto de extensión Uninter): señales de confianza.
- [ ] Una página por punto de colecta con texto único (playa, referencia del IMA, estado, historial, previsión 5 días) en los 4 idiomas, sin traducir mal por máquina: revisar es/en/ru.
- [ ] `<time datetime>` en todas las fechas; tablas HTML reales para el ranking (no imágenes); textos alternativos.
- [ ] Mismo nombre de entidad ("QualPraia") y la misma descripción en LinkedIn, Instagram y GitHub `README`; enlazar entre ellos (`sameAs` en JSON-LD). Las menciones externas ayudan más a las IA que cualquier etiqueta.

### Rendimiento (también es SEO)
- [ ] Páginas estáticas/ISR en CDN, LCP < 2.5 s en 4G lento, CLS < 0.1, INP < 200 ms; fuentes con `display: swap`; mapa cargado de forma diferida (`dynamic`, solo en la vista de mapa).
- [ ] Lighthouse SEO/Accesibilidad/Mejores prácticas ≥ 95 en móvil en las plantillas clave; correr `impeccable audit` y el skill `seo`.

### Después de publicar
- [ ] Alta en Google Search Console y Bing Webmaster Tools; enviar `sitemap.xml`.
- [ ] Prueba manual: preguntar a ChatGPT, Gemini, Claude y Perplexity "¿Qué playa de Florianópolis está apta para bañarse hoy?" y anotar si citan el sitio (insumo para el informe). La indexación tarda días: no esperar resultados antes del jueves 17/12.

## Taste Skill: decisión y alcance

**Decisión (actualizada 13/12/2026):** instalado en `.agents/skills/design-taste-frontend` para blog, recomendaciones, guías, `/instalar` y futuras páginas de comercio/anuncios; no se usa en el núcleo informativo. Sus resultados usan los tokens de marca y se revisan con Impeccable. Decisión original: **Adaptar** sus ideas en `DESIGN-EDITORIAL.md`, que el agente lee solo al trabajar en superficies editoriales o comerciales.

**Seguridad (13/12/2026):** la copia del repo está auditada y reducida (sin el hook `Stop`, sin `assets/` y solo con `scripts/copy-lint.mjs`; 40 MB → 596 KB). Detalle en `.agents/skills/design-taste-frontend/SECURITY-NOTES.md`.

Por qué no instalarlo, según su propio `SKILL.md` (v2.5.1):
- Se declara para usar "whenever you build, design, redesign, restyle, polish or review" una landing o sitio, así que se activaría también en Top 5, lista y mapa.
- `scripts/start.mjs` reparte una paleta y un par de Google Fonts propios, y parte de `assets/starter.html`: pisa la marca aprobada y los tokens de shadcn.
- Regla de "una sección por pantalla" y prohibición de pies de foto: malas para móvil, accesibilidad y créditos de licencia.
- Trae un hook de fin (`gate.mjs`) que retiene la entrega hasta pasar su verificador.

Qué se adapta (detalle en `DESIGN-EDITORIAL.md`): fotos reales de Floripa con licencia y crédito; márgenes iguales; titulares con carácter usando Onest; una acción principal por pantalla; microinteracciones discretas respetando movimiento reducido; revisión visual a 1440/768/390/360.

**Reparto de responsabilidades:** Impeccable manda en todo el diseño (shape, critique, audit, polish). `DESIGN-EDITORIAL.md` agrega dirección visual solo para blog, recomendaciones, hero y anuncios. Si más adelante se instala Taste Skill para una landing comercial aislada, sus resultados se revisan con Impeccable y deben usar los tokens de marca.
