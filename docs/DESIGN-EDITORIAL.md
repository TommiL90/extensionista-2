# QualPraia — Dirección visual editorial (ideas adaptadas de Taste Skill)

> Para commitear como `docs/DESIGN-EDITORIAL.md` (o como regla de proyecto). Alcance: **solo superficies editoriales y comerciales**: hero de la home, blog, recomendaciones, páginas de comercio y espacios publicitarios. **No aplica** al núcleo informativo (Top 5, lista de puntos, detalle, mapa, metodología), que sigue las reglas de accesibilidad de BRAND.md e Impeccable.
> Fuente: Taste Skill 2.5.1 (`design-taste-frontend`, Leonxlnx/taste-skill, MIT), leído el 13/12/2026. Aquí se adaptan sus ideas. **Actualización 13/12/2026:** el skill ahora está instalado en `.agents/skills/design-taste-frontend` solo para páginas editoriales; este documento tiene precedencia sobre sus paletas y tipografía (ver `AGENTS.md`).

## Decisión
**Actualización 13/12/2026:** Taste Skill está instalado, solo para páginas editoriales y con este documento por encima de sus reglas. Decisión original: no instalar Taste Skill. Su descripción lo activa "whenever you build, design, redesign, restyle, polish or review" una página, así que se cargaría también en el núcleo de datos. Además reparte su propia paleta y tipografía (`start.mjs`), parte de `assets/starter.html`, impone "una sección por pantalla" y prohíbe pies de foto. Eso choca con la marca aprobada, con shadcn/Impeccable y con la accesibilidad. Las ideas útiles quedan en este archivo, que el agente lee cuando trabaja en páginas editoriales.

## Ideas que sí adaptamos
1. **Fotos reales de Floripa**, con licencia conocida (propias o Wikimedia Commons con autor y licencia). Nada de ilustraciones genéricas ni fotos de stock que no sean de la isla. Peso: AVIF/WebP, `width`/`height` o `aspect-ratio` declarados, `sizes` correcto, `priority` solo en la imagen del hero.
2. **Pies de foto y créditos sí van** (a diferencia de Taste Skill): ayudan a accesibilidad, SEO y a cumplir licencias.
3. **Un sistema visual único:** tokens de BRAND.md (Mar, Espuma, Sol, Arena; Onest; Unbounded solo para números y logotipo). No se reparten paletas ni fuentes nuevas.
4. **Márgenes izquierdo y derecho iguales**, grilla consistente, nada pegado al borde en 360 px.
5. **Titulares con carácter:** Onest 800 grande en el hero y en los títulos de artículo; una idea por bloque.
6. **Una acción principal por pantalla** (CTA claro); las secundarias, en estilo secundario.
7. **Microinteracciones discretas:** tarjeta enlazada sube 2 px, foto hace zoom 1.02 dentro de su marco, botón responde al presionar. Siempre con `prefers-reduced-motion`. Sin carruseles automáticos, sin tilt, sin pestañas temporizadas.
8. **Sin shaders, WebGL ni escenas de scroll.** Taste Skill los reserva para páginas tech/gaming; para un sitio de playa usa foto, tipografía y color plano.
9. **Copy simple y con voz propia**, sin relleno; cada artículo responde algo concreto y cita fuente y fecha.
10. **Revisión visual en navegador** a 1440, 768 y 390 px (y 360): márgenes, texto cortado, imágenes vacías, contraste. Con Impeccable: `critique` y `audit`.

## Ideas que no adaptamos
- "Una sección por pantalla": en móvil y en contenido de datos esconde información.
- Reparto de paleta y tipografía propias.
- Prohibición de pies de foto.
- Efectos, escenas y fondos oscuros de "sitio premiado".

## Patrones

### Hero de la home
- Arriba: pregunta "Qual praia hoje?" (h1) + fecha + fechas de colecta y clima.
- Enseguida el **Top 5** (la respuesta), sin que el hero lo empuje fuera de la primera pantalla en móvil.
- Debajo: mapa (MVP), luego enlaces a recomendaciones y blog, y un espacio publicitario **después** del contenido útil.
- Foto de fondo solo si no reduce el contraste del texto (usar velo o foto al lado en desktop).

### Blog (índice y artículo)
- Índice: grilla de tarjetas con foto 16:9, categoría, título, fecha y tiempo de lectura.
- Artículo: categoría → h1 → fecha de publicación y actualización + autor → foto principal con pie y crédito → resumen "En 30 segundos" → cuerpo (máx. ~70 caracteres por línea, 17–18 px) → espacio publicitario después del primer bloque → "Sigue leyendo".
- JSON-LD `BlogPosting` con `datePublished`, `dateModified`, `author`, `image`; `hreflang` por idioma.

### Recomendaciones
- Filtros como chips (≥ 44 px de alto) y tarjetas horizontales en móvil: foto cuadrada, título, metadatos, "Leer →".
- Las recomendaciones editoriales son independientes del ranking sanitario: si mencionan una playa, muestran su estado actual escrito y enlazan al punto.
- Una recomendación pagada usa el mismo formato de tarjeta, con la etiqueta "Patrocinado" visible.

## Espacios publicitarios
| Regla | Detalle |
|---|---|
| Etiqueta | Siempre visible arriba a la izquierda: **Publicidade** (pt) · **Publicidad** (es) · **Ad** (en) · **Реклама** (ru); "Anúncio" como alternativa en pt. "Patrocinado" para contenido o comercios patrocinados. |
| Color | Hibisco (`--patrocinio*`), nunca los colores de estado (verde própria, rojo imprópria, amarillo atención/Sol). |
| Sin saltos (CLS) | Contenedor con `min-height` o `aspect-ratio` reservado antes de cargar; tamaños fijos: móvil 320×100 o 300×250; desktop lateral 300×250 o 300×600; artículo 336×280 o 320×100. Objetivo CLS < 0.1. |
| Ubicación | Después del Top 5 y del mapa; en artículos después del resumen; en recomendaciones al final de la lista. Nunca entre los 5 primeros, nunca encima del mapa, nunca fijo tapando contenido. |
| Formatos prohibidos | Pop-ups, intersticiales, video con autoplay y sonido, anuncios que se expanden al pasar, banners pegajosos que cubren botones. |
| Accesibilidad | `<aside aria-label="Publicidade">`; el anuncio no recibe foco antes del contenido; enlaces con texto claro; contraste AA; cierre accesible si algún día hay formato cerrable. |
| Privacidad y rendimiento | Carga diferida (`loading="lazy"` / fuera del viewport inicial); sin cookies de terceros si se puede; scripts de terceros fuera del camino crítico. |
| Datos | Anuncios definidos en archivo versionado del repo (sin base de datos). |

## Mapa en el MVP
- Presente en **home** y **lista de puntos**, con los ~83 puntos del IMA, cada uno con su forma e ícono por condición (círculo + check = própria; rombo + X = imprópria; punteado = suspendido; aro Sol + número = Top 1–5).
- Carga diferida (solo cuando entra en vista) y con altura fija reservada para no mover el contenido.
- Leyenda visible con palabra + forma; la lista debajo es la alternativa accesible y rastreable.
- Controles táctiles ≥ 44 px; el mapa no captura el scroll de la página con un solo dedo (usar gesto de dos dedos o botón "explorar mapa").
- Detalle de cada punto en popup: nombre, condición escrita, fecha de colecta, enlace.

## Idioma automático
- Detectar por `Accept-Language` del navegador/dispositivo al entrar a `/`. Coincidencias: `pt*` → pt, `es*` → es, `en*` → en, `ru*` → ru; cualquier otro → **pt**.
- Si la persona elige idioma en el selector, guardar en cookie (`NEXT_LOCALE`, 1 año, `SameSite=Lax`) y respetarla en visitas siguientes por encima del navegador.
- Redirigir solo desde `/`; las URLs con prefijo (`/pt`, `/es`, `/en`, `/ru`) nunca redirigen, así cada idioma tiene URL estable para compartir, indexar y citar. hreflang + `x-default` → pt.
- El selector siempre visible, con el nombre del idioma en su propio idioma (Português, Español, English, Русский).
- En next-intl: `localeDetection: true` (por defecto) + middleware; verificar nombres de opciones en la versión instalada.
