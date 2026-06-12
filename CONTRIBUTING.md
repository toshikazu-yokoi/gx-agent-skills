# Contributing

## The one rule

**Humans edit `catalog/` only.** Everything under `gx-kb/references/`, `gx-authoring/references/`, generated sections of the SKILL.md files (between `BEGIN GENERATED`/`END GENERATED` markers), and `catalog/examples/fixture-kb/` is generated. CI fails any PR whose generated output does not match its catalog.

## Workflow

1. Edit the relevant file under `catalog/` (objects, constraints, language, artifacts).
2. `npm run validate` — schema validation, ID uniqueness, cross-reference resolution, terminology lint.
3. `npm run build` — regenerate all derived files.
4. `npm run examples` — validate code examples against the fixture KB with `gxnext validate` (requires the .NET SDK and `dotnet tool install --global GeneXus.Next.CLI`; skipped gracefully when absent — CI always runs it).
5. Commit **both** the catalog change and the regenerated output in the same commit.

## Catalog conventions

- Every entry has a stable ID: objects `OBJ-*`, constraints `CON-GLB-*`/`CON-MDL-*`/`CON-<OBJ>-*`, examples `EX-<OBJ>-NNN`. IDs are never reused after deletion.
- A rule is defined exactly once. If two objects share a rule, it belongs in `catalog/constraints/` and is referenced, not copied.
- Version-dependent features carry `availability: { productVersion: "<constraint>" }`. The key name matches the `ProductVersion` property of `*.kb.gx` files. Omit `availability` for cross-version features.
- Code examples use tab indentation, single quotes inside `[...]` property blocks, `"..."` for translatable literals and `!"..."` for non-translatable literals.
- English only, imperative mood, no emojis.

## Branches and commits

- Branch from `main`: `fix/*` or `feature/*`.
- Keep PRs focused; include the regenerated output; reference the related issue when one exists.
