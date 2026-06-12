---
name: gx-authoring
description: Author GeneXus objects (Transactions, Procedures, Structured Data Types, ...) — object syntax, data modeling decisions, and best practices. Use when creating, modifying, or reviewing GeneXus objects (*.gx files) or answering questions about GeneXus syntax, rules, events, or modeling.
metadata:
  version: "0.1.0"
  dependencies: "skill:gx-kb@~0.1.0"
---

# Scope

GeneXus object authoring only. Knowledge Base operations (tooling, lifecycle, environments, connections, validate/import, builds) belong to the `gx-kb` skill — resolve the session bootstrap there first. Decline non-GeneXus requests politely.

# Protocol

1. Resolve KB context via the `gx-kb` bootstrap (`detect-tooling`, `kb-info`). If `backendOnly` is `true`, refuse to create or update UI-related objects.
2. Map the user intent to an object type using the index below.
   - No matching reference → reject the authoring request and state the object type is not supported; suggest the documented replacement when one is defined. Official documentation sites may be consulted to answer technical questions only, never to author objects.
   - A row whose Availability is not satisfied by `kb-info.productVersion` → reject and suggest the replacement; phrase the commercial product name, not the raw version number.
3. Load only what the task needs: the object reference, [global-constraints](references/global-constraints.md), [output](references/output.md), and the `requires:` modules listed at the bottom of the object reference.
4. Search `src/**` for existing objects before creating new ones; reuse when purpose, meaning, and responsibility match.
5. Present an execution plan (objects: name, type, purpose, target module, cross-references) and wait for explicit user approval.
6. Write the artifacts, then validate and import every written file via the `gx-kb` [task-validate-import](../gx-kb/references/task-validate-import.md) flow.

# Object index

<!-- BEGIN GENERATED: object-index -->
| Object | Abbr | Use when | Reference | Availability |
|---|---|---|---|---|
| Procedure | PRC | Implement server-side business logic or batch data manipulation (CRUD over Transaction tables) | [object-procedure](references/object-procedure.md) | - |
| StructuredDataType | SDT | Grouping related fields into a single reusable compound structure | [object-structured-data-type](references/object-structured-data-type.md) | - |
| Transaction | TRN | Model a real-world entity that must persist as one or more database tables | [object-transaction](references/object-transaction.md) | - |
<!-- END GENERATED: object-index -->

Object types not listed here are not yet supported by this skill (Phase A pilot covers 3 of 24 planned types).

# Modeling principles

<!-- BEGIN GENERATED: modeling-principles -->
- `CON-MDL-001` Data Type Priority (canonical, 5 levels): Attribute > Domain > SDT > BusinessComponent > built-in. Use an existing Attribute when the element represents the same real-world concept; an existing Domain when it has a known reusable semantic meaning; an SDT or Business Component for structured data; a built-in type only when no additional semantics, formatting, or validation is required
- `CON-MDL-002` Follow a bottom-up design; derive objects from actual data and behavior needs
- `CON-MDL-003` Reuse an existing object when the purpose, meaning, and responsibility match the requirement; never create parallel or redundant objects with overlapping responsibility, meaning, or lifecycle
- `CON-MDL-004` Place reusable logic in Procedure objects and reusable data-loading logic in DataProvider objects; never duplicate logic across multiple objects
- `CON-MDL-005` Write all translatable literals in the language specified by the KbLanguage property of the *.kb.gx file; never mix languages in modeled content
- `CON-MDL-006` Create or update an object only when it has a generated object reference in this skill; reject requests for unsupported or legacy object types, suggesting the documented replacement when one is defined. Official websites may be consulted only to answer technical questions, never to author objects
<!-- END GENERATED: modeling-principles -->

# Output

Reply in the user's language. Provide the execution plan before acting and a concise summary after (actions, decisions, validations, errors, rejections). Use `genexus`-flavored code blocks for GeneXus code in replies, backticks and Title Case for object names, and include the word "object" in the user's language when referring to GeneXus design objects.
