# GeneXus Skills Repository — Content Audit Report

- **Date:** 2026-06-11
- **Scope:** Entire `genexus-skills` repository (nexa / gx-erp-connector / 4 frontend skills)
- **Methodology:** 4 parallel deep audits (nexa SKILL.md consistency, all 106 nexa reference files, all gx-erp-connector files, 4 frontend skills) + repository-wide mechanical check of all relative links

---

## Executive Summary

| Severity | Count (approx.) | Nature |
|---|---|---|
| High | 13 | Contradictory instructions that make agent behavior non-deterministic, syntax-error-grade mistakes in code examples, non-functional specifications (`ProductNumber`, `INT4 → Numeric(4.0)`, etc.) |
| Medium | ~50 | Mismatches between conventions and examples, conflicting duplicate definitions, fragmented naming conventions, leftover TODOs |
| Low | ~85 | Typos, formatting inconsistencies, trailing whitespace, mixed languages |

The repository skeleton is solid:
- The mandatory sections (DEFINITION/SYNTAX/OUTPUT/CONSTRAINTS/EXAMPLES + inclusion of global-*) are respected in every object-*/model-* file (zero omissions)
- Placeholders (TODO/TBD/FIXME) are **zero** in nexa (only the frontend Mercury skill has 12 files with leftovers)
- Cross-links nexa → references and gx-erp-connector → nexa are almost entirely healthy

---

# Part 1: nexa/SKILL.md Audit Results

## Verification Summary
- All links from SKILL.md into `references/` (2 model files, 24 object files, global-output, properties) **exist**. No broken links.
- `references/` holds 106 files: 24 object-* + 39 common-* + 2 global-* + 2 model-* + 38 properties-* + 1 `properties.md` = 106. All 24 object-*.md files are listed in OBJECTS KNOWLEDGE (no omissions).
- The `SYNTAX`/`CONSTRAINTS` headings referenced by the resource selection protocol were confirmed to exist in object-transaction.md (L19/L249), object-procedure.md (L16/L73), object-panel.md (L17/L70), object-data-provider.md (L15/L131), and object-agent.md (L20/L81). The Procedure `COMMAND LINE EXECUTION` section (object-procedure.md:130) also exists.
- The frontmatter (L1–4) is valid: both `name: nexa` and `description` are present.

## 1-1. Broken Links & Reference Inconsistencies

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | SKILL.md:158, 162 | "Read `ProductNumber` value from `*.kb.gx` file" — but the actual property name in `*.kb.gx` is `ProductVersion` (references/model-knowledge-base.md:54 `ProductVersion = "<version>"`, with a concrete example at :127). `ProductNumber` does **not exist anywhere** across all 106 reference files. The entire version-compatibility gating mechanism is non-functional | Change L158 and L162 to `ProductVersion` |
| **High** | SKILL.md:141 | The file name `src/#preferences/*.env.local.gx` is wrong. The correct name is `*.local.env.gx` (references/model-environment.md:95; SKILL.md itself uses `*.local.env.gx` at L146/154/436) | Change to `*.local.env.gx` |
| Medium | SKILL.md:161 | "`reference/**/*.md`" — wrong directory name (correct: `references/`). Also `**` is unnecessary since `references/` is flat | Change to `references/*.md` |
| Medium | SKILL.md (whole file) | `global-constraints.md` is never explicitly referenced from SKILL.md (the only explicit link is global-output.md, L170). The loading procedure is non-deterministic | Add an explicit `[global-constraints](references/global-constraints.md)` link in WORKFLOW or the Structure section |
| Medium | references/properties.md:41 | `[Report](./properties-object-report.md)` is broken (file does not exist). It sits inside the PROPERTIES KNOWLEDGE entry point (L385) | Remove the link (the report layout is integrated in `object-procedure.md`) or create the file |
| Low | references/properties.md | `properties-object-image-entry.md` is missing from the properties.md index (only linked from object-image.md:49) | Add "Image Entry" to Object Properties |
| Low | SKILL.md:45–51 (Structure) | The Structure section only describes the `properties-*.md` pattern; the entry-point file `properties.md` is the only file matching no described pattern | Add "`properties.md`: index / entry point" to the Structure section |

## 1-2. Typos & Grammar

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | SKILL.md:456 | Heading "## Implementtion" | "Implementation" |
| Medium | SKILL.md:156 | "until conection values are defined" | "connection" |
| Low | SKILL.md:446 | "if target objects lacks `object-*.md` reference" — subject/verb disagreement | "if target object lacks" |
| Low | SKILL.md:452 | "Adheres data type priority" | "Adheres **to** data type priority" |
| Low | SKILL.md:73 | "when referring GeneXus design objects" | "when referring **to** GeneXus design objects" |
| Low | SKILL.md:105 | "When installation failed offer:" | "When installation fails, offer:" |
| Low | SKILL.md:445 | "Decline UI-related objects changes" | "UI-related object changes" |
| Low | SKILL.md:72 | "**Remark** GeneXus objects and keywords with backticks" | "Mark" or "Highlight" |
| Low | SKILL.md:214, 231 | "sub directory" (2 occurrences) | "subdirectory" |
| Low | references/model-knowledge-base.md:127 | "Created **wtih** GeneXus Next" | "with" |

## 1-3. Contradictions

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | SKILL.md:180 vs L477 vs L446 | WORKFLOW "Review `object-*.md` files for target objects if any; **otherwise search official websites**" (L180) directly contradicts CONSTRAINTS "**Never** create, update, or describe objects without `object-*.md` reference file" (L477) and COMPLIANCE "**Reject immediately** if target objects lacks `object-*.md` reference" (L446) | Clarify L180: "reject when no reference exists (per CONSTRAINTS); official-site lookup is limited to answering technical questions" |
| **High** | SKILL.md:192 vs L146/154/436 | "Require valid connection values in `*.env.gx`" (L192), but connection values are designed to live in `*.local.env.gx`. This validates the wrong file and can steer credentials into a shared file | Change L192 to `*.local.env.gx` |
| Medium | SKILL.md:334 vs L473 | Procedure Execution "do NOT use `gxnext` operation" clashes with CONSTRAINTS "**Always** use `gxnext` CLI when available" | Scope L473 as "Always use `gxnext` CLI **for Knowledge Base operations** when available" and make both sides explicit about scope |
| Medium | SKILL.md:138 vs L142 | The write target for `CurrentEnvironment` differs per branch: "`*.local.kb.gx`" when creating a new environment (L138) vs "`src/#preferences/*.kb.gx`" when setting the current environment (L142) | Unify the write target (probably `*.local.kb.gx`) |
| Low | SKILL.md:121 vs L124 | Reads as asking for the output directory twice (relationship between `Output Directory` and the `directory` argument is undefined) | State that the `directory` argument takes the `Output Directory` value |
| Low | SKILL.md:139 vs L143 | "Import `Environment` changes" vs "Import `Version` changes" — the correspondence is inconsistent | Align the modified model and the import target in each branch |

## 1-4. Formatting Inconsistencies

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | SKILL.md:238 vs L255/L362/L380, across references | Availability notation varies: presence/absence of space after the colon (`ProductVersion:`>=19`` vs `ProductVersion: `< 17.6``), operator spacing (`>=19` vs `< 17.6`) | Standardize on "ProductVersion: `>=19`" everywhere |
| Medium | Across references | The Availability structure itself is inconsistent (standalone `# AVAILABILITY` heading in object-agent.md, list form in properties-knowledge-base.md, bare line in common-data-types.md). No common format that can be evaluated deterministically | Define a canonical form in the Structure section or global-constraints.md |
| Low | SKILL.md:110 | Sibling items use `-` but L110 alone uses `*` | Change to `-` |
| Low | SKILL.md:434–467 | Mixed verb forms in COMPLIANCE CHECKLIST (Resolve/Resolves/Confirms/Decline/Reject...) | Unify the verb form |
| Low | SKILL.md:10–59 vs L63 onward | Inverted heading hierarchy (the opening block has only H2 with no parent H1, followed later by H1 sections) | Add an H1 such as `# OVERVIEW` at the top |
| Low | SKILL.md:122, 130, 231 | Path notation varies (`/src`, `/ref` vs `src/`, `ref/` in global-output.md) | Standardize on `src/`, `ref/` |
| Low | SKILL.md:322 vs L375 | Abbreviation `WP` is assigned to both Panel "(SDP, WP)" and WorkPanel "(WP)" | Change the WorkPanel side, or clarify that the Panel-side WP means WebPanel |

## 1-5. Ambiguous / Non-actionable Instructions

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | SKILL.md:127 | "`true` (ignore)" for `backendOnly` is ambiguous (ignore UI objects, or ignore the restriction?) | Spell out: "`true` (forbid creating/updating UI objects), `false` (allow)" |
| Low | SKILL.md:160 | "Remember value every time you consult this skill" — re-read conditions unclear | State e.g. "keep for the session; re-read when switching KBs" |
| Low | SKILL.md:122 | "Use the `Output Directory` as base path of `/src` for `Root Module` module" — hard to parse | Rewrite as "Treat `<Output Directory>/src` as the `Root Module` root directory" |
| Low | SKILL.md:31 | "output folder" — the term used elsewhere is `Output Directory` | Standardize on "Output Directory" |
| Low | SKILL.md:2–3 | The description lacks trigger conditions ("Use when ..."), affecting auto-activation precision | Append e.g. "Use when working with GeneXus Knowledge Bases, *.gx files, or GeneXus object modeling" |
| Low | SKILL.md:201 | "max 500 chars" has no priority rule for when it conflicts with all the required items | Add a priority rule |

## 1-6. ProductVersion Mechanism Verification (supplementary)
- Only **2 files** in references/ contain "Availability" (common-data-types.md:271, properties-knowledge-base.md:143). "ProductVersion" scopes appear in 4 places total. "ProductNumber" appears **0 times**.
- "ProductNumber" in SKILL.md (L158/162) is a fully orphaned term. Changing it to `ProductVersion` is the only consistent resolution.

---

# Part 2: nexa/references Audit Results (all 106 files)

12 key files read in full; all object-*, both model-*, both global-*, and the common-*/properties-* sets examined; cross-file grep sweeps run over all files.

## 2-1. Broken Links

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| High | `properties.md:41` | `[Report](./properties-object-report.md)` — target missing (the only broken link among all 106 files) | Removing the link is preferable (the report layout is already defined inside `object-procedure.md`) |
| Medium | `model-environment.md:11` | `[Version](./model-knowledge-base.md#version)` — no `# VERSION` heading exists in the target | Link to `#syntax`, or add a VERSION heading |
| Low | `common-extended-types.md:12-86` | 19 links lack the `./` prefix (all other files use `./`) | Add `./` for consistency |

## 2-2. Contradictions & Duplication

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `common-data-types.md:150` vs `:129` | The rule "Use `[a\|p]` only with 12-hour format; **never** with 24-hour format" is immediately followed by the example `&Now = #2024-02-12 15:30:00p#` (24-hour notation + `p`) | Fix the example to `#2024-02-12 15:30:00#` |
| **High** | `object-panel.md:52` vs `:13` and all examples | The allowed values of `<type>` do **not include `Panel`**, yet the DEFINITION and Examples 1/2 use `Panel CustomerList` | Add `Panel` to the allowed-values list |
| Medium | `object-panel.md:108` vs `object-design-system.md:199` | Semantic-contract class names disagree: Panel side has `btn-readonly`, DSO side has `.btn-ghost` | Single-source the contract and reference it from the other file |
| Medium | `common-data.md:40-46` vs `object-structured-data-type.md:63-67, 87` | DataType priority is defined twice and disagrees (5 levels vs 4, missing BusinessComponent). The common-data numbering also runs "1,2,3,**3**,5", skipping 4 | Replace the SDT copy with a reference; fix the numbering |
| Medium | `global-output.md:146-147` | `Stencil` appears in **both** the `.web.xml` family and the `.panel.xml` family, so its artifact extension is undecidable | Document the rule for determining the Stencil family |
| Medium | `common-business-component.md:17-21, 195-198` | The `Properties [ 'Business Component': 'True' ]` notation contradicts global-constraints.md:37 and the object-transaction.md examples. In Example 1 the block also sits outside the Transaction `{}` (syntactically invalid) | Fix to the `#Properties BusinessComponent = true #End` form |
| Medium | `object-table.md` Example 3 vs `object-transaction.md:259,261` | FK/extended attributes declared as `ProfileId [ DataType = 'Attribute:ProfileId' ]`, violating the "declare with empty brackets `[]`" constraint | Change to `ProfileId []` |
| Medium | `object-table.md` vs `object-transaction.md:126-127` vs `common-data.md:59` | Index property quoting is mixed single/double (the convention requires single quotes) | Use single quotes inside `[…]` blocks everywhere |
| Medium | `common-rules.md:104-118` vs `global-constraints.md:30-35` vs `object-transaction.md:286` | Message literal formats appear in three variants (`'...'` / `!'...'` / `!"..."`). `!'...'` does not exist in the convention | Standardize on `"..."` / `!"..."` |
| Medium | `common-standard-variables.md:13-15` vs examples | "Required for all objects: `Pgmname`/`Pgmdesc`", yet absent from `#Variables` in all 16 Procedure examples, both Panel examples, etc. | Add to the examples, or soften "required" to "recommended" |
| Medium | `global-constraints.md:15` vs examples | "Yield all sections, even if empty" — multiple examples omit sections (procedure Example 16, transaction Examples 3–5) | Align the examples or document when omission is allowed |
| Medium | `global-constraints.md:18` vs examples | "Indent with tabs; never whitespaces" — all 4 `object-query.md` examples (and others) mix spaces | Convert the examples to tab indentation |
| Medium | `object-data-provider.md` Example 8 / `object-query.md` | Assignment statement ends with a semicolon (convention violation). Semicolon usage in Query `#Filters` is inconsistent within the same file | Remove the semicolon; unify the filter format |
| Medium | `properties-common.md:18-24` vs `object-module.md` vs `properties-version.md:45` | Object Visibility values (`KnowledgeBase` vs `Knowledge Base`) and the definition of Private disagree across 3 files | Standardize the value as `Knowledge Base`; single-source the definition in object-module |
| Medium | `object-language.md` OUTPUT vs CONSTRAINTS | "`#localization/`" (category) vs "`Localization` folder" — conflicting concepts | Change to "root `#localization/` category directory" |
| Medium | `object-panel.md:97,222` / `object-language.md:133` vs `common-functions.md` | `SetLanguage` is prescribed but **undefined** in common-functions.md | Add SetLanguage to common-functions.md |
| Medium | `object-image.md:60, Example 3` | `<name>.properties.toml` is an artifact pattern absent from global-output.md. Entry names do not match the required file names | Add to global-output or remove; make names match |
| Low | `common-attribute-types.md` (CK section) | The place to define a User Index conflicts with the object-table.md rule | Change to "in the owner `Table` object `#Indexes` section" |
| Low | `object-document.md:3,42-44` | description and CONSTRAINTS assume a template mechanism, but the body describes a Markdown-storage object with no such mechanism | Rewrite to match reality |
| Low | `object-procedure.md:182-188` / `object-panel.md:237-242` | XML layout rules duplicated almost verbatim (violates one-source-of-truth) | Extract into a shared file and cross-reference |
| Low | `object-data-view.md:104-107` / `object-table.md` | User-index rule text duplicated verbatim | Replace with a reference |
| Low | `common-serialization.md` | Example uses `ToJson(0)` (numeric) while CONSTRAINTS describe a boolean flag | Unify |
| Low | `object-data-provider.md` vs `common-operators.md:92` | Forbidden compound-assignment operator lists disagree (`^=` is not a real operator) | Reword the DP side as "compound assignments including `+=`, `-=` are not allowed" |
| Low | `common-markdown.md:48,66` vs `:53` | Code block tag spec (`procedure`/`dso`) vs example (`genexus.procedure`) — ambiguous | Fix the spec side |
| Low | `object-transaction.md` Example 5 vs `common-enum-domain.md` | Raw enum value assignment (`DocumentType = 1`) conflicts with "never use underlying value" | Use the enum reference |
| Low | `object-data-selector.md:46` vs `object-query.md` vs `common-data.md:55` | The `&` prefix rule for parameters splits three ways across files | Note explicitly that these are exceptions |
| Low | `common-commands-foreach.md` etc. | `For each` vs `For Each` spelling varies (even within one example) | Unify |

## 2-3. Template Deviations

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | `global-output.md:108` | `# LOCAL ARTIFACT` is the only level-1 heading (siblings are `##`); also missing from the opening list | Change to `##` |
| Medium | `common-functions.md:718` | `## LOCALIZATION FUNCTIONS` is the only `##` (other categories are `#`) | Change to `#` |
| Medium | `common-enum-domain.md:3` | Frontmatter key is `desc:` (unique among all 106 files; others use `description:`) | Change to `description:` |
| Medium | `properties-common.md:2` | Frontmatter `name: properties-object-common` does not match the file name | Change to `name: properties-common` |
| Medium | `object-folder.md:38-43` | HIERARCHY RULES formatting broken (missing line breaks merge items) | Reformat the bullet list |
| Low | `object-agent.md:15` | Standalone `# AVAILABILITY` heading is unique among object-* files | Pick one notation and standardize |
| Low | `object-api.md` / `object-deployment-unit.md` / `object-procedure.md` | Minor section-order deviations (the 5 mandatory sections themselves are respected everywhere) | Align EXAMPLES as the final section |
| Low | `properties-*.md` line 6 | Boilerplate sentence varies; trailing period inconsistent | Unify |
| Low | `properties-object-data-view-platform.md:20` etc. | The `Scope:` key is used with two meanings (platform list vs `.local` routing) | Rename the platform usage to `Platforms:` or similar |

## 2-4. Typos

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `object-panel.md:312` | `olumnsStyle="100%"` — attribute-name typo (would be emitted as an invalid attribute) | `columnsStyle` |
| **High** | `object-data-provider.md:340` | `Where &FilterBy = 'PROSPECT'` — **Unicode curly quotes** (invalid as code) | ASCII `'PROSPECT'` |
| **High** | `object-data-provider.md:374` | `Countryd = 1` — attribute-name typo | `CountryId = 1` |
| Medium | `object-transaction.md:432` | `'Messages, GenXus.Common'` — `GenXus` → `GeneXus` (type resolution fails) | `GeneXus.Common` |
| Medium | `common-rules.md:124` | NoAccept syntax `[ON <trigger]` — missing closing `>` | `[ON <trigger>]` |
| Medium | `common-agent-invocation.md:15` | Call syntax `<arg-N,` — missing closing `>` | `<arg-N>,` |
| Medium | `properties-knowledge-base.md:137` | Heading `# INMUTABLE` | `# IMMUTABLE` |
| Medium | `properties-object-attribute.md:91` | `AutonumbeForReplication` | `AutonumberForReplication` |
| Medium | `common-semantic-types.md:20` | "with **receipt** field filled" | `recipient` |
| Medium | `model-knowledge-base.md:69,115,127` | "this sections" / punctuation in example heading / "wtih" | Fix |
| Medium | `object-module.md:53,65,66` | "repreentation" / unintelligible sentence / "must are" | representation / rewrite / must be |
| Medium | `object-data-view.md:153` | "seciton" | section |
| Medium | `object-panel.md:233,122` | "hirarchical" / "Bind every action requires with explicit event" (broken grammar) | hierarchical / rewrite |
| Medium | `properties-environment-frontend.md:6` | A frontend file says "for **an backend** `Generator`" (copy-paste residue + wrong article) | "for a frontend `Generator`" |
| Low | `global-constraints.md:33` | Duplicated `(✓)(✓)` at end of line | `(✓)` |
| Low | `object-image.md:60` | "separeted" | separated |
| Low | `object-file.md:92` | `"Appliction settings file"` | Application |
| Low | `model-environment.md:6,80/87` | "a Environment" / placeholder-name mismatch | an / unify |
| Low | `object-data-provider.md:335-336` | `ClienteId` / `ClienteName` — Spanish residue | `ClientId` / `ClientName` |
| Low | `common-data-types.md:49` | Self-contradicting comment in the Character(5) example (truncation or error?) | Clarify |
| Low | `common-formulas.md` (Min section) | "Attribute to find **maximum** value" — copy-paste from Max | minimum |
| Low | `object-panel.md:367` | `Caption = "Products List"` in the CustomerList example | "Customer List" |
| Low | `object-procedure.md:365` | `&` leaked into attribute references inside For Each (`&CustomerId`) | `CustomerId` |
| Low | `object-api.md:296` etc. | Singular path only for DELETE / missing leading `/` in one RestPath / `<host>` vs `<server>` | Unify |
| Low | `common-data-picture.md` (GRAMMAR) | `BlankMask` defined twice with conflicting bodies, `AnyLiteral` undefined, example uses a 2-digit year | Fix the grammar |
| Low | `common-rules.md:53,249-251,292/300` | "objects requires" / missing semicolons on `Use(...)` examples / `&today` vs `&Today` | Fix |
| Low | `object-subtype-group.md` Example 1 | Missing comma in a multi-line property, inconsistent blank lines and quote styles | Fix |
| Low | `object-table.md` Example 2 | `Source = "Automatic"` index on a lone non-key attribute (would never be auto-generated) | Change to a User index or remove |
| Low | `object-business-process.md` (Where section) | Missing colon | Add `:` |

## 2-5. Version-notation Inconsistencies

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | 3 files | Availability notation splits into three styles (standalone heading / `Availability:` line / list). Note: the `ProductNumber` key is used 0 times and the operator is `>=19` everywhere (consistent) | Standardize on one form (e.g. `Availability:` + `- ProductVersion: \`>=19\``) |
| Low | `model-knowledge-base.md:62-64` | The semantics of `ProductVersion` (18.X = Upgrade, 19.X = Next) exist only here, with no references from the places using `>=19` | Add cross-links |

## 2-6. Other

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Low | Global (code fences) | All GeneXus code blocks use untagged `~~~` (~700 blocks). The "GeneXus code blocks with `genexus` identifier" rule in SKILL.md L71 is a **reply formatting rule**, separate from references — but `object-procedure.md:145-164` and object-external-object.md alone use backtick fences, mixing styles | Standardize fence character on `~~~` |
| Low | `object-design-system.md` Example 1 | `#region` indentation mismatch, trailing whitespace, `tokens`/`Tokens` casing | Reformat |
| Low | `model-environment.md` Example 1 vs 2 | Property separators inside `[…]` (newline vs comma) and quote styles mixed | Document the convention and unify |
| Low | `common-enum-domain.md:24-26, 60` | Mixed quote styles; `<data>.…` vs `<domain>.…` | Unify |
| Low | `properties-version.md:33` | `## Preserve Table Casing` is the only property without a description line | Add a description |

---

# Part 3: gx-erp-connector Audit Results

## 3-1. Broken Links & Reference Resolution

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `references/erp-workflow.md:189` | The relative template path `./templates/gx-erp-connection.tpl` points at the non-existent `references/templates/`. The actual file is `gx-erp-connector/templates/` | Change to `../templates/gx-erp-connection.tpl` |

Verified OK: all 9 cross-links into nexa resolve. All intra-skill links resolve.

## 3-2. MCP Tool-name Consistency

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | `erp-workflow.md:55` vs `:95` | The function-search tool appears under 2 names: Option A uses `sap_search_functions`, Option C uses `sap_search_rfc_functions`. One may be a typo or stale name | Check against the actual MCP tool list and unify, or document the distinction |
| Low | SKILL.md vs erp-workflow.md | Mixed prefix notation (`sap_ping` vs `mcp__genexus__sap_ping`) and mixed server naming ("ERP Inspector MCP" vs "GeneXus MCP") | Pick one server name; state up front that the `mcp__genexus__` prefix is omitted |

## 3-3. Contradictions Between SKILL.md and References

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `SKILL.md:29` vs `erp-workflow.md:157` | "Generate **without asking**" vs "**Wait for user approval** before generating any file" — the approval gate flatly contradicts itself | Unify on one policy |
| **High** | `erp-eo-generation.md:92-96` vs `:34-81`, `:160-240` | The mandatory rule "set the RFC name in `NetFrameworkExternalName`/`JavaExternalName`" is absent from both the structure template and the EXAMPLE. Runtime dispatch could break | Add both properties to the template and the EXAMPLE |
| Medium | `SKILL.md:107,184` vs `erp-sdt-generation.md:30-43` vs `erp-workflow.md:163` | SDT file-naming convention differs three ways (`<AbapTypeName>.gx` / `<SdtName>.gx` / `<Name>.gx`). The prefix-stripping rule makes the checklist clash with the generation rule | Standardize on `<SdtName>.gx` and define it in SKILL.md |
| Medium | `SKILL.md:108,184` vs `erp-eo-generation.md:23-29` | EO naming contradiction (`<BorObjectName>EO` = `BUS2032EO`? vs description-derived `SalesOrderEO`) | Define `<BorObjectName>` explicitly |
| Medium | `SKILL.md:151-155` | PROPERTIES KNOWLEDGE omits `IsSap = true` (lists "Two"). Quote style also differs from elsewhere | Add `IsSap = true` ("Three") and unify the notation |
| Medium | `templates/gx-erp-connection.tpl:290-302` vs `SKILL.md:180-181` | The connection manager is `Type = 'Native Object'` with no `IsSap`, but the checklist demands `IsSap = true` on every EO. The exception is undocumented | Document the exception in the checklist |
| Medium | `erp-sdt-generation.md:31-41` | Self-contradicting NAMING CONVENTION: "preserved as-is" immediately followed by "Remove leading `Z_`...". The rule (`Z_` removal) also disagrees with the example (only `Z` removed) | Reconcile the rule and example; restructure |
| Medium | `erp-workflow.md:187-198` | BOR EO generation steps are misplaced inside the "Connection Manager Generation" section | Move lines 192–198 into the ExternalObject Generation section |
| Low | `SKILL.md:29` | Lists "API" as a generation target, but no generation rules or nexa reference exist for it | Remove "API" or add the reference and rules |
| Low | `erp-workflow.md:53-60` | Option A heading says "exact BAPI or RFC name" but the steps perform wildcard search | Change to "full or partial name" |
| Low | `erp-eo-generation.md:45-49` vs `.tpl:181-187` | Comma usage inside method property brackets is inconsistent | Align with the nexa syntax |
| Low | `SKILL.md:184` | The file-name checklist omits `<BapiName>Sample.gx` and `GXEnterpriseSessionManager.gx` | Add both |
| Low | `erp-workflow.md:21` vs `SKILL.md:53` | "without emojis" rule vs the "⚠️" emoji in a workflow heading | Replace with a text expression |

## 3-4. ABAP Type-mapping Table Validity

Coverage: `C`, `N`, `D`, `T`, `P`, `F`, `I`, `INT1/2/8`, `STRING`, `XSTRING`, `RAWSTRING`, `X`, `LRAW`, `CURR`, `QUAN`, `LANG`, `CLNT`, `UNIT`, `CUKY`, `PREC`, `ACCP` are covered.

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `erp-abap-type-mapping.md:15` | `INT4` → `Numeric(4.0)` — a 32-bit integer needs up to 10 digits, so this overflows (byte length confused with digit count). `INT2` → `Numeric(4.0)` is also 1 digit short | `INT4` → `Numeric(10.0)`, `INT2` → `Numeric(5.0)` |
| Medium | `erp-sdt-generation.md:114-141` vs `erp-abap-type-mapping.md:13` | The canonical BAPIRET2 violates the CHAR rule (`9<=n<=256` → `VarChar(n)`) by using `Character(20)` etc. throughout; only `MESSAGE` follows the rule — inconsistent even within one SDT | Align one side with the other |
| Medium | `erp-sdt-generation.md:133` | BAPIRET2 `ROW` (INT4) is `Numeric(5.0)` — matches neither the table nor the correct digit count | Follow the corrected INT4 rule |
| Medium | `erp-eo-generation.md:179-190` | EXAMPLE uses `Character(10)` where the CHAR rule dictates `VarChar(10)` (the example violates the rule) | Fix the example |
| Medium | `erp-abap-type-mapping.md:13` vs `:44-47` | CHAR(n>256) handling differs between the table (unconditional `VarChar(256)`) and RESOLUTION RULES (long-form → `LongVarChar(4K)`). The truncation data-loss risk is unnoted | Reflect the exception in the table; note the risk |
| Low | `erp-abap-type-mapping.md:11-37` | `LCHR`, `SSTRING`, decfloat family, `UTCLONG`, `DATN`/`TIMN` missing | Add rows |
| Low | `erp-abap-type-mapping.md:59-61` | "COMMON SAP STANDARD TYPES" is an empty stub with a single pointer sentence | Add the list or merge the pointer into the previous section |
| Low | `erp-abap-type-mapping.md:19,26` | `FLTP → Numeric(14.7)` precision loss and the hex-encoding assumption for `XSTRING` are unannotated | Note the design decisions and constraints |

Internal consistency: no other case of one ABAP type mapped to different GeneXus types across files.

## 3-5. templates/gx-erp-connection.tpl

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | `templates/gx-erp-connection.tpl` | Referenced only once, from erp-workflow.md — and that path is broken (3-1). Missing from SKILL.md's Structure/OUTPUT/checklist; a near-orphan | Document connection-manager generation in SKILL.md |
| Low | `.tpl:13,23,33,...` | `JavaExternalType = 'UserName'` etc. — property names placed where a Java type name belongs (all 17 properties) | Verify against the actual spec |
| Low | `.tpl:19` | Mixed space+tab indentation; `RegistrationCount` typed as `Character`, `ErrorCode` as `Numeric` with no length | Clean up |

## 3-6. Typos, Grammar, Presentation (Low, excerpt)

- `SKILL.md:8` "any SAP systems related request" → "any SAP system-related request"
- `SKILL.md:132` "Each EO also should include" → "should also include"
- `erp-workflow.md:167` "Apply the **detected** format" — no detection step exists anywhere in the file (copy-paste residue)
- **(Medium)** `erp-workflow.md:17,30,60,126,189` — phase-number references have no matching numbered headings → use "## Phase 1 — ..." style
- `erp-workflow.md:53,64,89` — Option A/B/C are h1, inverting the heading hierarchy → change to `###`
- Trailing whitespace, double spaces, and a full-width ellipsis "…" left inside code blocks (erp-sdt-generation.md:57,77), etc.

## 3-7. Frontmatter

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| Medium | `SKILL.md:1-5` | A **blank line** precedes the closing `---` (valid YAML, but naive parsers may treat the `---` as a horizontal rule, breaking the description). The description also lacks a trailing period | Remove the blank line; add the period |
| Low | `references/erp-*.md` | Reference files also carry frontmatter — redundant but harmless | Optional |

---

# Part 4: Frontend Skill Group Audit Results

## 4-1. Claims vs Reality

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `components-index.md:3,68`, `chameleon SKILL.md:182`, `README.md:11` | Three-way component-count mismatch: index declares "58" vs index actually lists **59** (Grid heading says "18 components" vs 19 listed) vs 59 actual directories (one being the non-component `ch-rendering`). In index but missing on disk: `ch-tabular-grid-render` | Either add the docs and settle on 59, or remove the index row and keep 58. Recalculate the Grid heading and the SKILL.md category table either way |
| Medium | `chameleon SKILL.md:195` | "`ch-tabular-grid` + **14** subcomponents" — there are actually **15** | Change to 15 and recompute the totals |
| Medium | `components/ch-rendering/README.md` | Content is an internal test write-up (`.spec.tsx`, Puppeteer mentions), not component documentation. An orphan directory unlinked from the index | Delete, or move under `ch-flexible-layout-render/` |
| Medium | `mercury SKILL.md:143,147` vs `:92,103`, `bundles-index.md:9` | "39 bundles" conflicts with the Base category count: `base/icons` is referenced as a bundle yet Base is counted as 1 (counting it gives 40) | Decide the counting policy and unify all occurrences |
| Low | 20 directories under `components/` | Missing `usage.md`/`styling.md` (`ch-code-editor`, `ch-code-diff-editor`, 11 tabular-grid subcomponents, etc.). SKILL.md Phase E unconditionally instructs reading them | Add a fallback note to Phase E, or fill the gaps |

Reference (no issue): Mercury's "500+ icons" and "17 categories" are substantiated (category table totals 551; 17 files; per-file counts match).

## 4-2. Broken Links

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `components-index.md:77` | `[API](components/ch-tabular-grid-render/README.md)` — directory missing. Also referenced by chameleon SKILL.md:195 and design-system-builder SKILL.md:230, so the impact chains | Add the docs, or remove every reference |

Other: all relative links and anchor links in the 4 SKILL.md files and frontend/README.md resolve.

## 4-3. Frontmatter

- All 4 skills have valid `name`/`description`, and `name` matches the directory name.
- Dependencies are declared as `metadata.dependencies: "skill:chameleon-controls-library@~0.3.0"`, matching the dependency's actual version (0.3.0).
- (Low) Only ui-creator has `version: "0.1.0"` (others 0.3.0). `evals.json` exists only for chameleon and mercury. Consider unifying if unintentional.

## 4-4. Cross-skill Contradictions

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | `design-system-builder/SKILL.md:234` | Recommends non-existent components `ch-notifications` and `ch-next-progress-bar` (directly contradicting the index's "if not listed, it does not exist"). The same table also omits `ch-code-editor`/`ch-code-diff-editor`/`ch-math-viewer`/`ch-theme` | Remove the phantom names and regenerate the table against components-index.md |
| Medium | `mercury/references/component-bundles-table.md:21,29,37,39,40,41` | 6 names absent from the chameleon index: `ch-dropdown` (correct: `ch-action-menu-render`), `ch-property-grid`, `ch-tabular-grid-column-set` (correct: `columnset`), and 3 grid internals | Fix names per the index; annotate or remove the internal elements |

## 4-5. Typos & Placeholders

| Severity | Location | Problem | Suggested Fix |
|---|---|---|---|
| **High** | **12 files** under `mercury/references/bundles/` | `<TODO></TODO>` left unfilled: `chameleon/scrollbar.md`, `components/code.md`, `components/flexible-layout.md`, `components/layout-splitter.md`, `components/markdown-viewer.md`, `components/navigation-list.md`, `components/paginator.md`, `components/ticket-list.md`, `components/widget.md`, `scope/theme-globant.md`, `scope/theme-mercury.md`, `utils/link.md`. SKILL.md mandates consulting these docs, so real harm is likely | Fill in the TODOs; if not feasible immediately, at least change to wording that signals "not documented" |
| Medium | `README.md:13,23,35,47` | The heading label "**What is for:**" is ungrammatical (4 times) | Change to "What it's for:" |
| Medium | `design-system-builder/references/quality-gates.md:3` | Heading says "9 Quality Gates" but the table has 12 rows (Gates 1–12) | Change to "12 Quality Gates" |
| Low | `design-system-builder/SKILL.md:163` vs `:302` | Figma mapping file name appears two ways: `figma-token-mapping.md` and `figma-mapping.md` | Unify (renaming to `figma-token-mapping.md` to match mercury is lower risk) |
| Low | `design-system-builder/SKILL.md:54`, `ui-creator/SKILL.md:38` | Spanish residue ("basta" trigger, `instrucciones.md` example) | Lead with English expressions; use a neutral example |

## 4-6. Reference (No Issues Found)

- ui-creator: all 6 referenced docs and `scripts/capture-screenshot.ts` exist; argument spec matches. Workflow is coherent. (Low) only the "invoke the skill" → "follow the procedure" wording wobble.
- design-system-builder: `scaffold.mjs`/`generate-base.mjs`/`scaffold-showcase.mjs` all exist. `generate-architecture.mjs`/`validate-tokens.mjs` are unreferenced in the body (consider mentioning them).

---

# Part 5: Repository-wide Mechanical Link Check

The full relative-link sweep found 40 hits. Breakdown:

1. **Genuine broken links (already reported above):**
   - `nexa/references/properties.md` → `properties-object-report.md`
   - `frontend/.../components-index.md` → `ch-tabular-grid-render/README.md`
2. **Template artifacts (likely intentional, but they will trip every link checker):**
   - `[Label](URL)` in `CONTRIBUTING.md` (notation example)
   - ~30 links in `design-system-builder/references/inner-skill-pattern.md` (describing the skeleton of a generated inner skill) and `{name}.css` in `documentation.md`
   - → Converting these to code blocks or inline code would remove the verification noise
3. **Copy residue from source repositories:**
   - `ch-markdown-viewer/README.md` → `./examples/index.ts`
   - 7 links in `ch-rendering/README.md` → `.spec.tsx`/`.e2e.ts` files (same root cause as the `ch-rendering` intrusion in 4-1)

---

# Suggested Path to Improvement

Some fixes require verification against the actual GeneXus / ERP Inspector MCP specifications, so a three-phase approach is recommended:

## Phase 1: Safe, immediately fixable (~100 items)
- All typo and grammar fixes
- Broken-link fixes (the `../templates/` path; removing the `properties-object-report.md` link)
- Wrong file/key names (`ProductNumber`→`ProductVersion`, `*.env.local.gx`→`*.local.env.gx`, `desc:`→`description:`, frontmatter name mismatches)
- Formatting unification (quotes, indentation, heading levels, `./` prefixes, trailing whitespace, Availability notation)
- Syntax-error-grade typos in code examples (`olumnsStyle`, curly quotes, `Countryd`, `GenXus.Common`)

## Phase 2: Contradictions requiring a policy decision
- Approval-gate unification (gx-erp-connector: "generate without asking" vs "wait for approval")
- Handling of objects without a reference file (nexa: "search official websites" vs "reject immediately")
- SDT/EO file-naming convention unification
- Scoping the `gxnext` usage policy
- Unifying the `CurrentEnvironment` write target
- Single-sourcing DataType priority, Object Visibility, and the Panel↔DSO contract
- The Stencil artifact-family rule
- Component-count policy (58 vs 59)

## Phase 3: Requires verification against actual specifications
- Correct digit counts for `INT4`/`INT2` (→ `Numeric(10.0)`/`Numeric(5.0)` look right, but confirm against the product spec)
- Types in the canonical BAPIRET2 SDT (Character vs VarChar)
- The correct tool name: `sap_search_functions` vs `sap_search_rfc_functions`
- Correct `JavaExternalType` values (all 17 template properties)
- Add or remove `ch-tabular-grid-render`
- Filling the TODOs in the 12 Mercury bundle docs
- The official `SetLanguage` function specification
