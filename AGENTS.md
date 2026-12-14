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

- **Runtime e pacotes: Bun.** Use `bun install`, `bun run <script>`, `bun x <cli>` (ex.: `bun x shadcn@latest add ...`). Next roda com `bun --bun next dev|build|start`. Pipeline de dados: `bun run data:refresh` (`bun --conditions=react-server scripts/refresh-data.ts`, necessário porque os módulos ficam em `src/server` com `server-only`). Roda 2×/dia, 07:00 e 12:00 (Brasília).
- **Servidor:** score, ranking, parser IMA, zonas, frescor e leitura dos JSON ficam em `src/server/*` com `import "server-only"`. Componentes client recebem só dados já calculados para exibição. Não use npm/npx/tsx.
- Leia `docs/REQUISITOS.md`, `docs/HANDOFF-MVP.md`, `docs/BRAND.md` antes de mudar produto ou UI.
- Regras duras: zero LLM em produção; clima nas coordenadas de cada ponto; impróprio nunca no Top 5; data de coleta sempre visível; fail-closed com aviso de desatualizado; declarar grade ~9–11 km; score puro e testado (`src/server/score.ts`, `tests/`); máx. 1 ponto por praia.
- Estado sempre escrito + ícone + forma (nunca só cor). Anúncios só em Hibisco, rotulados, nunca acima do ranking.
- Textos de UI ficam em `src/messages/index.ts` (pt, es, en, ru) — nada hardcoded.
- Skills: `.agents/skills` (shadcn, mapcn, impeccable, seo, ai-seo). Taste Skill **não** é instalado; ideias em `docs/DESIGN-EDITORIAL.md`.
- Antes de commitar: `bun run lint && bun run typecheck && bun run test && bun run build`.
- **Git:** trabalhe direto em `main`. Sempre `git pull` antes de commitar e antes de dar push. Autor dos commits: `TommiL90 <108248835+TommiL90@users.noreply.github.com>` (nunca a conta TomasAgence).
- **Skills do projeto:** a fonte é `.agents/skills`, versionada no repo com `skills-lock.json` (origem e commit de cada skill). `.claude/skills` e `.cursor/skills` são symlinks para ela, e `CLAUDE.md` aponta para este arquivo, para que Codex, OpenCode, Claude Code e Cursor sigam as mesmas regras em qualquer máquina.
