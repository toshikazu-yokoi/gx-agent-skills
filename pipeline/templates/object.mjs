// Renders one object catalog entry into gx-authoring/references/object-<kebab>.md
export function kebab(name) {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

export function renderObject(obj, ctx) {
  const { objectsById, langNames, propsByObject, sourcePath } = ctx;
  const lines = [];
  const fence = "~~~";

  lines.push(`<!-- GENERATED from ${sourcePath} by pipeline/generate.mjs — DO NOT EDIT. Edit the catalog and run \`npm run build\`. -->`);
  lines.push("---");
  lines.push(`name: object-${kebab(obj.name)}`);
  lines.push(`description: ${obj.purpose}`);
  lines.push("---");
  lines.push("");

  if (obj.availability) {
    lines.push("# AVAILABILITY");
    lines.push(`- ProductVersion: \`${obj.availability.productVersion}\``);
    lines.push("");
  }

  lines.push("# DEFINITION");
  lines.push(obj.definition.trim());
  lines.push("");
  lines.push("Use when:");
  for (const u of obj.useWhen) lines.push(`- ${u}`);
  lines.push("");

  lines.push("# SYNTAX");
  lines.push(fence);
  lines.push(obj.syntax.grammar.replace(/\n$/, ""));
  lines.push(fence);
  lines.push("");
  lines.push("Where:");
  lines.push(obj.syntax.where.trim());
  lines.push("");
  lines.push("Sections:");
  lines.push("| Section | Required |");
  lines.push("|---|---|");
  for (const s of obj.syntax.sections) lines.push(`| \`${s.name}\` | ${s.required ? "yes" : "no"} |`);
  lines.push("");

  if (obj.execution) {
    lines.push("# COMMAND LINE EXECUTION");
    lines.push(obj.execution.trim());
    lines.push("");
  }

  lines.push("# OUTPUT");
  lines.push("Resolve paths and artifacts per [output](./output.md) with:");
  lines.push(`- Category directory: ${obj.artifacts.category ? `\`${obj.artifacts.category}/\`` : "none"}`);
  lines.push("- Files:");
  for (const f of obj.artifacts.files) lines.push(`  - \`${f}\``);
  lines.push("");

  const propRefs = propsByObject?.get(obj.id);
  if (propRefs?.length) {
    lines.push("# PROPERTIES");
    lines.push("Load on demand for property names, defaults, and valid options:");
    for (const pr of propRefs) {
      lines.push(`- [${pr.name}](./${pr.name}.md)${pr.appliesTo ? ` — ${pr.appliesTo}` : ""}`);
    }
    lines.push("");
  }

  lines.push("# CONSTRAINTS");
  lines.push("Object-specific:");
  for (const c of obj.constraints) lines.push(`- \`${c.id}\` ${c.rule}`);
  lines.push("");
  lines.push("All rules in [global-constraints](./global-constraints.md) apply in full.");
  lines.push("");

  if (obj.bestPractices?.length) {
    lines.push("# BEST PRACTICES");
    for (const b of obj.bestPractices) lines.push(`- ${b}`);
    lines.push("");
  }

  if (obj.requires?.length) {
    lines.push("# REQUIRES");
    lines.push("Load these language modules together with this reference:");
    for (const r of obj.requires) {
      lines.push(langNames?.has(r) ? `- [${r}](./${r}.md)` : `- \`${r}\` (module reference pending)`);
    }
    lines.push("");
  }

  lines.push("# EXAMPLES");
  obj.examples.forEach((ex, i) => {
    lines.push(`## Example ${i + 1}: ${ex.title}`);
    lines.push(`${ex.description} (\`${ex.id}\`${ex.validate === false ? " — engine validation pending" : ", validated in CI"})`);
    for (const f of ex.files) {
      lines.push(`\`${f.path}\`:`);
      lines.push(fence);
      lines.push(f.content.replace(/\n$/, ""));
      lines.push(fence);
    }
    lines.push("");
  });

  if (obj.relatedObjects?.length) {
    lines.push("# RELATED OBJECTS");
    for (const id of obj.relatedObjects) {
      const t = objectsById.get(id);
      if (t && t.generateReference) {
        lines.push(`- [${t.name}](./object-${kebab(t.name)}.md)`);
      } else {
        lines.push(`- \`${id}\`${t ? ` (${t.name})` : ""} — reference not yet cataloged`);
      }
    }
    lines.push("");
  }

  return lines.join("\n");
}
