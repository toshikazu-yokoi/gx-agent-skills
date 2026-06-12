# gx-agent-skills

AI agent skills for GeneXus development, built on a **machine-readable catalog** as the single source of truth.

> **Status: Phase A (vertical slice).** Pilot scope: 3 object types (Transaction, Procedure, StructuredDataType), core constraints, and the generation/validation pipeline. Not yet ready for production use.

> **Disclaimer:** This is an independent, unofficial project. It is not affiliated with, endorsed by, or sponsored by GeneXus or Globant. GeneXus is a trademark of its respective owner. Knowledge content is derived in part from the Apache-2.0-licensed [genexus-skills](https://github.com/genexuslabs/genexus-skills) repository — see [NOTICE](./NOTICE).

---

## Skills

| Skill | Purpose |
|---|---|
| [`gx-kb`](./gx-kb/SKILL.md) | Operate GeneXus Knowledge Bases: tooling resolution (gxnext CLI / MCP), KB lifecycle, environments, connections, validate/import, builds with safety gates |
| [`gx-authoring`](./gx-authoring/SKILL.md) | Author GeneXus objects: syntax, modeling decisions, best practices. Depends on `gx-kb` |

## Design concept

Unlike hand-written prose skills, everything an agent reads here is **generated from `catalog/`**:

```text
catalog/  (single source of truth — the only place humans edit)
   │  pipeline/generate.mjs
   ▼
gx-kb/references/*  +  gx-authoring/references/*   (generated, committed, DO NOT EDIT)
```

- Every rule is defined **once** with a stable ID (`CON-*`, `OBJ-*`, `EX-*`); generated docs cannot drift from each other.
- Every code example is materialized into `catalog/examples/fixture-kb/` and validated with `gxnext validate` in CI.
- Tool specifications are never documented — agents fetch them at runtime (`gxnext list-tools --json` / MCP handshake).
- Deterministic state probing is done by scripts (`detect-tooling.mjs`, `kb-info.mjs`, `check-connection.mjs`), not prose instructions.

See `skill-redesign-proposal` (design document) for the full rationale.

## Installation (skills consumers)

Generated artifacts are committed — no build step needed. Symlink the skill directories into your agent's skills path:

```bash
# Claude Code
ln -s "$(pwd)/gx-kb" ~/.claude/skills/gx-kb
ln -s "$(pwd)/gx-authoring" ~/.claude/skills/gx-authoring
# Codex: ~/.codex/skills   OpenCode: ~/.config/opencode/skills   CODA-CLI: ~/.coda/skills
```

## Development (catalog contributors)

```bash
npm install
npm run validate     # schema + cross-reference + terminology checks
npm run build        # regenerate references from the catalog
npm run examples     # validate fixture examples with gxnext (skipped if not installed)
```

Never edit files under `*/references/` directly — edit `catalog/` and rebuild. CI rejects PRs whose generated output does not match the catalog.

## License

Apache License 2.0 — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
