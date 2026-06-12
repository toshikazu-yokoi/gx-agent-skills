# gxnext / GeneXus MCP server — discovery notes (2026-06-12)

Findings confirmed empirically on macOS against **GeneXus Next 2026.01** (engine `19.2.0.265`,
container `bl-265-services1.2.106`) with **GeneXus.Next.CLI 1.0.0**. These notes ground the
gx-kb skill and the validation pipeline; the runtime source of truth remains
`gxnext list-tools --json`.

## Architecture

- `gxnext` is a thin CLI client for the **GeneXus MCP server** (`GeneXus.PIA.McpServer`).
  Its only built-in command is `list-tools`; every other command is generated dynamically
  (kebab-case) from the tools the server exposes.
- Default server URL: `http://127.0.0.1:1989/mcp` (`-s` / `$GXNEXT_MCP_SERVER` to override;
  `$GXNEXT_MCP_SERVER_EXE` for auto-start).
- The MCP server **ships with GeneXus Next 2026.01+** (it does not exist in older builds and is
  not on NuGet — only the CLI client is). On macOS the server lives inside the GeneXus Next
  backend container (e.g. `/app/GeneXus.PIA.McpServer.dll`) and port 1989 is mapped to the host.
  The services-host `settings.json` (container `/app/settings.json`) has an `McpServer` section
  (`Url`, `Port`, `AutoStart`, `SessionIdleTimeoutMinutes`). With `AutoStart: false` it can be
  started manually: `docker exec -d <gxms-container> dotnet /app/GeneXus.PIA.McpServer.dll`.

## Tool inventory (snapshot: docs/gxnext-tools-snapshot.json)

12 tools: `create_knowledge_base`, `open_knowledge_base`, `close_knowledge_base`,
`export_kb_to_text`, `import_text_to_kb`, `validate_kb_text_files`, `delete_kb_objects`,
`build_all`, `build_one`, `reorganize`, `create_or_impact_database`, `run`.

Notable schema conventions:
- Most tools take `{request: {...}, currentDirectory}`. **`currentDirectory` (the directory
  gxnext is invoked from) routes the request to a KB session** — the server binds the session
  to that directory string at create/open time.
- `names` selectors: `[all]`, `*`, `ObjectName`, `Module.ObjectName`, `typeName:ObjectName`,
  `typeName:*`, `[kb]`, `[root]`, `environment:Name`, `version:Name`.
- File I/O (`rootDirectory`) is performed **server-side**: paths must be visible to the server
  process. On macOS that means container paths; `~/GeneXus/data/kbs` ↔ `/app/kbs` is bind-mounted.

## Proven validation flow

```bash
mkdir session && cd session
gxnext create-knowledge-base --knowledge-base-name GxAgentFixture   # 18s; exports KB text to cwd (server-side)
# place fixture .gx files under <server-visible>/src/  (macOS: docker cp into the container)
gxnext validate-kb-text-files --names "[all]" --root-directory <server-visible-root>
# -> "✓ Validation completed successfully" / per-file [ERROR] lines with file:line positions
```

Validation result for this repo's fixture (2026-06-12): **13 objects, 0 errors, 0 warnings** —
all catalog examples pass real engine validation.

## Canonical text format confirmations (vs. catalog assumptions)

The KB export (`export_kb_to_text` / create-KB side effect) confirmed:
- `*.kb.gx` `#Product` section uses **`ProductVersion`** (e.g. `"19.2.0.265"`) — never `ProductNumber`.
- **`CurrentEnvironment` lives in `<name>.local.kb.gx`**, not the shared `.kb.gx` (decision D4 correct).
- `BackendOnly = "True"`, `KbLanguage = "English"` in `.kb.gx` `#Properties`.
- Directory layout `src/#preferences/`, `src/#categories/`, `src/#localization/`, `ref/GeneXus/`
  matches the output contract in `catalog/artifacts/output-rules.yaml`.
- Engine-validated syntax details: `&Mode = TrnMode.Insert` (single `=` comparison) is valid;
  SDT collection iteration via item instance + `.Add(&item)` is valid.

## Phase B Wave 1 engine findings (2026-06-12, engine 19.2.0.265)

- **Panel type keyword is `SDPanel`** in the text format — `Panel <name>` fails with
  `TXP0006: Type Panel is invalid`. The nexa source's allowed-values list (which omitted
  `Panel`) was correct; its definition/examples were wrong.
- **Panel text round-trip is broken in this engine build**: both import (FromGxml) and
  export (ToGxml) of panel layouts crash with a GxmlConverter NullReferenceException — even
  IDE-created panels fail `export-kb-to-text`. Panel layout text format is unusable until a
  fixed engine build.
- **The source layout schema does not match real GXML.** Actual layout exports use
  `<Root Screenshot="..."><Controls><table tableType="Responsive" layoutType="SD|Web">
  <row><cell><textblock controlName=... />...` — not the `<layout><view><smart>` schema
  described in the nexa Panel reference (engine NPE when parsing it). Report layouts are
  `<layout type="Report"><printBlock .../></layout>`. Stencil layouts export as
  `<name>.stencillayout.xml`. The Panel layout knowledge must be rebuilt from real exports.
- **File objects (RESOLVED 2026-06-12)**: the object name must NOT include the extension
  (`File AppConfig` validates; `File AppSettings.json` parses the dot as a module qualifier).
  Content is inline text or a raw sibling artifact named with the physical file name; IDE
  binary exports produce `<physical-name>.gx` + raw sibling.
- **Query (RESOLVED 2026-06-12, IDE samples + round-trip)**: parameters are declared WITHOUT `&`
  and referenced WITH `&` from filters; `#Filters` lines take NO semicolons. Attribute-derived
  parameters: `BasedOn = '<attribute>'` (the concept variables express as `DataType = 'Attribute:X'`).
  Primitive-typed and collection parameters serialize WITHOUT any type notation in the text format
  (Description only; IDE-side type metadata is not exported) and validate with usage-based typing.
  `DataType = '...'` on a Query parameter is invalid. DataSelector parameters are the OPPOSITE:
  `&Name [ DataType = 'Date' ]` round-trips (engine-confirmed).
- **Round-trip duplication WARNING**: repeatedly importing/validating the same object can
  duplicate section entries — an object validated/imported ~5 times accumulated five copies of
  its `#Orders` entry and a stray `;` line in `#Conditions`. Export-and-diff after import is a
  prudent guard for repeated syncs of the same object.
- **BPD (RESOLVED 2026-06-12)**: the text header is `BPDiagram <name>` with a `#Diagram`
  XML section (empty diagram = `<Properties />`) — not raw JSON. The inner #Diagram XML
  schema for non-empty diagrams is still undocumented.
- **SubTypeGroup validation hits `Cannot save reference with Id = 0`** in scratch validation;
  may require import-time context.
- **EO member invocation** from a Procedure fails scratch validation until the EO itself is
  imported into the KB (member resolution requires the model, not just the text batch).
- Unresolved-syntax examples are flagged `validate: false` in the catalog (excluded from the
  fixture; reasons in each object's `openQuestions`).
