#!/usr/bin/env node
// Regenerates every derived artifact from catalog/. The catalog is the single source of truth.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import { renderObject, kebab } from "./templates/object.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const read = (p) => fs.readFileSync(p, "utf8");
const write = (p, content) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content.endsWith("\n") ? content : content + "\n");
  console.log(`  wrote ${rel(p)}`);
};
const loadYaml = (p) => YAML.parse(read(p));

// ---- load catalog -----------------------------------------------------------
const objectsDir = path.join(ROOT, "catalog", "objects");
const objects = fs.readdirSync(objectsDir).filter((f) => f.endsWith(".yaml")).map((f) => ({
  sourcePath: rel(path.join(objectsDir, f)),
  data: loadYaml(path.join(objectsDir, f)),
}));
const objectsById = new Map(objects.map((o) => [o.data.id, o.data]));
const languageDir = path.join(ROOT, "catalog", "language");
const languages = fs.existsSync(languageDir)
  ? fs.readdirSync(languageDir).filter((f) => f.endsWith(".yaml")).map((f) => ({
      sourcePath: rel(path.join(languageDir, f)),
      data: loadYaml(path.join(languageDir, f)),
    }))
  : [];
const langNames = new Set(languages.map((l) => l.data.name));
const propsDir = path.join(ROOT, "catalog", "properties");
const propCatalogs = fs.existsSync(propsDir)
  ? fs.readdirSync(propsDir).filter((f) => f.endsWith(".yaml")).map((f) => ({
      sourcePath: rel(path.join(propsDir, f)),
      data: loadYaml(path.join(propsDir, f)),
    }))
  : [];
const propsByObject = new Map(); // OBJ-ID -> [{name, appliesTo}]
for (const p of propCatalogs) {
  if (!p.data.object) continue;
  if (!propsByObject.has(p.data.object)) propsByObject.set(p.data.object, []);
  propsByObject.get(p.data.object).push({ name: p.data.name, appliesTo: p.data.appliesTo });
}
const globalConstraints = loadYaml(path.join(ROOT, "catalog", "constraints", "global.yaml")).constraints;
const modelingConstraints = loadYaml(path.join(ROOT, "catalog", "constraints", "modeling.yaml")).constraints;
const outputRules = loadYaml(path.join(ROOT, "catalog", "artifacts", "output-rules.yaml"));

const REFS = path.join(ROOT, "gx-authoring", "references");
const GEN_NOTE = (src) =>
  `<!-- GENERATED from ${src} by pipeline/generate.mjs — DO NOT EDIT. Edit the catalog and run \`npm run build\`. -->`;

// ---- object references ------------------------------------------------------
console.log("Generating object references:");
for (const o of objects) {
  if (o.data.generateReference === false) continue;
  write(path.join(REFS, `object-${kebab(o.data.name)}.md`), renderObject(o.data, { objectsById, langNames, propsByObject, sourcePath: o.sourcePath }));
}

// ---- property catalog references -----------------------------------------------
console.log("Generating property catalog references:");
const fmtScalar = (v) => (typeof v === "string" ? v : JSON.stringify(v));
for (const p of propCatalogs) {
  const d = p.data;
  const lines = [GEN_NOTE(p.sourcePath), "---", `name: ${d.name}`, `description: ${d.description}`, "---", ""];
  const target = d.object ? objectsById.get(d.object) : null;
  if (d.appliesTo || target) {
    lines.push(`Applies to: ${d.appliesTo ?? `${target.name} objects`}${target && target.generateReference !== false ? ` ([object-${kebab(target.name)}](./object-${kebab(target.name)}.md))` : ""}`);
    lines.push("");
  }
  for (const cat of d.categories) {
    lines.push(`# ${cat.name}`);
    if (cat.description) lines.push(cat.description);
    if (cat.include) lines.push(`Includes [${cat.include}](./${cat.include}.md).`);
    lines.push("");
    for (const prop of cat.properties ?? []) {
      lines.push(`## ${prop.name}`);
      if (prop.description) lines.push(prop.description);
      if (prop.type) lines.push(`- Type: \`${prop.type}\``);
      if (prop.options?.length) {
        lines.push("- Options:");
        for (const o of prop.options) lines.push(`  - \`${fmtScalar(o.value)}\`${o.description ? `: ${o.description}` : ""}`);
      }
      if (prop.default !== undefined && prop.default !== null) lines.push(`- Default: \`${fmtScalar(prop.default)}\``);
      if (prop.scope) lines.push(`- Scope: \`${prop.scope}\` (goes to the local override file)`);
      if (prop.platforms) lines.push(`- Platforms: ${prop.platforms}`);
      if (prop.availability) lines.push(`- Availability: ProductVersion \`${prop.availability.productVersion}\``);
      if (prop.readonly) lines.push("- Readonly: yes");
      if (prop.notes) lines.push(prop.notes.trim());
      lines.push("");
    }
  }
  if (d.notes) {
    lines.push("# NOTES");
    lines.push(d.notes.trim());
    lines.push("");
  }
  write(path.join(REFS, `${d.name}.md`), lines.join("\n"));
}
// properties index
{
  const lines = [GEN_NOTE("catalog/properties/*.yaml"), "---", "name: properties",
    "description: Index of all property catalogs", "---", "", "# PROPERTY CATALOGS", ""];
  lines.push("| Catalog | Applies to |", "|---|---|");
  for (const p of propCatalogs) {
    lines.push(`| [${p.data.name}](./${p.data.name}.md) | ${p.data.appliesTo ?? "-"} |`);
  }
  write(path.join(REFS, "properties.md"), lines.join("\n"));
}

// ---- language module references ------------------------------------------------
console.log("Generating language module references:");
for (const l of languages) {
  const lines = [GEN_NOTE(l.sourcePath), "---", `name: ${l.data.name}`, `description: ${l.data.description}`, "---", ""];
  if (l.data.availability) {
    lines.push("# AVAILABILITY", `- ProductVersion: \`${l.data.availability.productVersion}\``, "");
  }
  lines.push(l.data.content.replace(/\n$/, ""));
  if (l.data.requires?.length) {
    lines.push("", "# RELATED MODULES");
    for (const r of l.data.requires) lines.push(`- [${r}](./${r}.md)`);
  }
  write(path.join(REFS, `${l.data.name}.md`), lines.join("\n"));
}

// ---- global constraints reference -------------------------------------------
{
  const lines = [GEN_NOTE("catalog/constraints/*.yaml"), "---", "name: global-constraints",
    "description: Shared coding and modeling constraints applied to every authored object", "---", ""];
  lines.push("# CODING CONSTRAINTS");
  let group = null;
  for (const c of globalConstraints) {
    if (c.group !== group) {
      group = c.group;
      lines.push("", `## ${group}`);
    }
    lines.push(`- \`${c.id}\` ${c.rule}`);
    if (c.examples) lines.push(`  - \`${c.examples.bad}\` (✘) → \`${c.examples.good}\` (✓)`);
  }
  lines.push("", "# MODELING CONSTRAINTS");
  for (const c of modelingConstraints) lines.push(`- \`${c.id}\` ${c.rule}`);
  write(path.join(REFS, "global-constraints.md"), lines.join("\n"));
}

// ---- output contract reference -----------------------------------------------
{
  const r = outputRules;
  const lines = [GEN_NOTE("catalog/artifacts/output-rules.yaml"), "---", "name: output",
    "description: Output contract for path resolution and artifact naming", "---", ""];
  lines.push("# DIRECTORIES");
  lines.push("| Pattern | Meaning |", "|---|---|");
  for (const d of r.directories) lines.push(`| \`${d.pattern}\` | ${d.meaning} |`);
  lines.push("", "Rules:");
  for (const x of r.directoryRules) lines.push(`- ${x}`);
  lines.push("", "# CATEGORY DIRECTORIES");
  lines.push("Root-level:");
  for (const c of r.categories.rootLevel) lines.push(`- \`${c.name}/\`: ${c.contains}`);
  lines.push("", "Module-level:");
  for (const c of r.categories.moduleLevel) lines.push(`- \`${c.name}/\`: ${c.contains}`);
  lines.push("", "# PATH RESOLUTION");
  r.pathResolution.order.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
  lines.push("", "Patterns:");
  for (const p of r.pathResolution.patterns) lines.push(`- \`${p}\``);
  lines.push("", "Rules:");
  for (const x of r.pathResolution.rules) lines.push(`- ${x}`);
  lines.push("", "# ARTIFACT SET");
  for (const a of r.artifactSet) {
    lines.push(`## ${a.name}`, `Pattern: \`${a.pattern}\``, "Rules:");
    for (const x of a.rules) lines.push(`- ${x}`);
    lines.push("");
  }
  lines.push("# GLOBAL RULES");
  for (const x of r.globalRules) lines.push(`- ${x}`);
  lines.push("", "# EXAMPLES");
  for (const x of r.examples) lines.push(`- ${x}`);
  write(path.join(REFS, "output.md"), lines.join("\n"));
}

// ---- materialize fixture examples + manifest ----------------------------------
{
  console.log("Materializing fixture examples:");
  const fixtureRoot = path.join(ROOT, "catalog", "examples", "fixture-kb");
  // support objects: hand-maintained fixtures that examples depend on (e.g. referenced Transactions)
  const supportRoot = path.join(ROOT, "catalog", "examples", "support");
  if (fs.existsSync(supportRoot)) {
    for (const f of fs.readdirSync(path.join(supportRoot, "src"))) {
      write(path.join(fixtureRoot, "src", f), read(path.join(supportRoot, "src", f)));
    }
  }
  const manifest = [];
  let skipped = 0;
  for (const o of objects) {
    for (const ex of o.data.examples ?? []) {
      if (ex.validate === false) {
        skipped++;
        continue; // engine verification pending — documented in the object's openQuestions
      }
      for (const f of ex.files) {
        const target = path.join(fixtureRoot, f.path);
        write(target, f.content);
        manifest.push({ id: ex.id, object: o.data.id, title: ex.title, file: rel(target) });
      }
    }
  }
  if (skipped) console.log(`  (${skipped} example(s) excluded from fixture: validate: false)`);
  write(path.join(ROOT, "catalog", "examples", "manifest.json"), JSON.stringify(manifest, null, 2));
}

// ---- generated sections in gx-authoring/SKILL.md ------------------------------
{
  const skillPath = path.join(ROOT, "gx-authoring", "SKILL.md");
  let skill = read(skillPath);
  const replaceBlock = (name, body) => {
    const re = new RegExp(`(<!-- BEGIN GENERATED: ${name} -->)[\\s\\S]*?(<!-- END GENERATED: ${name} -->)`);
    if (!re.test(skill)) throw new Error(`marker block '${name}' not found in gx-authoring/SKILL.md`);
    skill = skill.replace(re, `$1\n${body}\n$2`);
  };
  const index = ["| Object | Abbr | Use when | Reference | Availability |", "|---|---|---|---|---|"];
  for (const o of objects) {
    const d = o.data;
    const ref = d.generateReference === false
      ? (d.legacyReplacement ? `legacy — ${d.legacyReplacement.note}` : "(not authored)")
      : `[object-${kebab(d.name)}](references/object-${kebab(d.name)}.md)`;
    const avail = d.availability ? `ProductVersion \`${d.availability.productVersion}\`` : "-";
    index.push(`| ${d.name} | ${(d.abbreviations ?? []).join(", ") || "-"} | ${d.useWhen?.[0] ?? "-"} | ${ref} | ${avail} |`);
  }
  replaceBlock("object-index", index.join("\n"));
  const principles = modelingConstraints.map((c) => `- \`${c.id}\` ${c.rule}`);
  replaceBlock("modeling-principles", principles.join("\n"));
  fs.writeFileSync(skillPath, skill);
  console.log("  updated gx-authoring/SKILL.md generated sections");
}

// ---- shared scripts copy -------------------------------------------------------
{
  for (const s of ["detect-tooling.mjs", "kb-info.mjs"]) {
    const src = path.join(ROOT, "gx-kb", "scripts", s);
    const dst = path.join(ROOT, "gx-authoring", "scripts", s);
    const content = `// GENERATED copy from gx-kb/scripts/${s} — edit there and run \`npm run build\`.\n` + read(src);
    write(dst, content);
  }
}

console.log("Done.");
