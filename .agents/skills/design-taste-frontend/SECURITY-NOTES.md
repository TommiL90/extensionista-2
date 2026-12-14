# Taste Skill — notas de segurança (cópia local auditada)

Origem: `Leonxlnx/taste-skill` @ `952435f` (v2.5.1), instalada com `bun x skills add` em 13/12/2026.
Auditada e reduzida em 13/12/2026. **Esta pasta não é idêntica ao upstream** (o `computedHash` em
`skills-lock.json` é o do upstream, não desta cópia).

## Alertas do instalador
- Agent Trust Hub: "malware em `library/sites.json`", URLs em lista negra, risco de prompt injection.
- Snyk: risco médio.

## O que a auditoria encontrou
- `library/sites.json` **não existe** nesta versão (nem no histórico git do repo). O alerta de malware
  se referia a um arquivo que não veio na cópia instalada.
- Nenhum código ofuscado, base64 longo, `eval`/`new Function`, `curl | sh`, `postinstall`, encurtadores
  de URL, webhooks ou exfiltração. Nenhuma instrução do tipo "ignore as instruções anteriores".
- URLs/domínios: github.com, unsplash.com, picsum.photos, commons/upload.wikimedia.org, creativecommons.org,
  fonts.googleapis.com/gstatic.com, cdn.jsdelivr.net, openstreetmap.org, w3.org, localhost e ~900 sites de
  marcas em créditos de ícones (`assets/icons`). Nada claramente malicioso; a "lista negra" provavelmente
  vem dessa massa de domínios de terceiros e de picsum/unsplash.
- **Risco real 1 — hook `Stop` no frontmatter do SKILL.md:** em agentes que suportam hooks de skill
  (Claude Code), executava automaticamente `node scripts/gate.mjs --hook claude` (procurando também em
  `$HOME` e no plugin) ao fim de cada turno, por até 10 min, podendo bloquear o fim da sessão e abrir o Chrome.
  Execução automática de código sem pedido. **Removido.**
- **Risco real 2 — scripts executáveis:** `gate.mjs`, `consistency.mjs` (1 MB), `start.mjs`, `shoot.mjs`,
  `perf.mjs`, `moments.mjs`, `effects.mjs`, `icons.mjs` e os `*.mjs` em `assets/` iniciam o Chrome
  headless com porta de depuração (`child_process.spawn`); `photos.mjs` e `icons.mjs` baixam arquivos de
  Wikimedia/picsum/jsdelivr/GitHub e gravam no projeto; `start.mjs` gera CSS com Google Fonts. Não maliciosos,
  mas superfície desnecessária para este projeto. **Removidos.**
- O SKILL.md original diz para "nunca apagar arquivos do kit": é regra do fluxo da skill, não do projeto; as
  regras de `AGENTS.md` prevalecem.

## O que ficou
- `SKILL.md` (sem o bloco `hooks:`, com aviso no topo), `references/` (guia de design e copy),
  `library/` (`palettes.json`, `type.json`, só dados) e `scripts/copy-lint.mjs` (lint de texto local:
  só `node:fs`/`node:path`, lê o arquivo passado, sem rede nem processos).
- Removidos: `assets/` inteiro (38 MB: imagens/ícones de demo, HTML/JS de demonstração e scripts) e os demais
  `scripts/`. Tamanho: **40 MB / 1631 arquivos → 596 KB / 26 arquivos**.

## Reinstalar
`bun x skills add Leonxlnx/taste-skill` traz de volta tudo o que foi removido (inclusive o hook). Se for
reinstalar, refaça esta auditoria antes de commitar e reaplique os cortes.
