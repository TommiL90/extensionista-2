<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## QualPraia — regras do projeto

- **Runtime e pacotes: Bun.** Use `bun install`, `bun run <script>`, `bun x <cli>` (ex.: `bun x shadcn@latest add ...`). Next roda com `bun --bun next dev|build|start`. Scripts TS rodam direto: `bun scripts/refresh-data.ts`. Não use npm/npx/tsx.
- Leia `docs/REQUISITOS.md`, `docs/HANDOFF-MVP.md`, `docs/BRAND.md` antes de mudar produto ou UI.
- Regras duras: zero LLM em produção; clima nas coordenadas de cada ponto; impróprio nunca no Top 5; data de coleta sempre visível; fail-closed com aviso de desatualizado; declarar grade ~9–11 km; score puro e testado (`src/lib/score.ts`, `tests/`); máx. 1 ponto por praia.
- Estado sempre escrito + ícone + forma (nunca só cor). Anúncios só em Hibisco, rotulados, nunca acima do ranking.
- Textos de UI ficam em `src/messages/index.ts` (pt, es, en, ru) — nada hardcoded.
- Skills: `.agents/skills` (shadcn, mapcn, impeccable, seo, ai-seo). Taste Skill **não** é instalado; ideias em `docs/DESIGN-EDITORIAL.md`.
- Antes de commitar: `bun run lint && bun run typecheck && bun run test && bun run build`.
