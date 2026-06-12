#!/usr/bin/env node
// Validates the catalog: JSON Schema conformance, ID uniqueness, reference resolution, terminology lint.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import Ajv2020 from "ajv/dist/2020.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const errors = [];
const fail = (file, msg) => errors.push(`${rel(file)}: ${msg}`);

const ajv = new Ajv2020.default({ allErrors: true, allowUnionTypes: true });
ajv.addFormat("uri", /^https?:\/\/.+/);
const objectSchema = ajv.compile(JSON.parse(fs.readFileSync(path.join(ROOT, "catalog/schema/object.schema.json"), "utf8")));
const constraintsSchema = ajv.compile(JSON.parse(fs.readFileSync(path.join(ROOT, "catalog/schema/constraints.schema.json"), "utf8")));
const languageSchema = ajv.compile(JSON.parse(fs.readFileSync(path.join(ROOT, "catalog/schema/language.schema.json"), "utf8")));
const propertiesSchema = ajv.compile(JSON.parse(fs.readFileSync(path.join(ROOT, "catalog/schema/properties.schema.json"), "utf8")));

// Terminology lint: strings that must never appear anywhere in the catalog.
const FORBIDDEN = [
  { re: /ProductNumber/, why: "wrong key — the *.kb.gx property is ProductVersion" },
  { re: /GenXus/, why: "misspelling of GeneXus" },
  { re: /[‘’“”]/, why: "curly quote — use ASCII quotes" },
  { re: /\bTODO\b|\bTBD\b|\bFIXME\b/, why: "unresolved placeholder" },
];

const ids = new Map(); // id -> file
const registerId = (id, file) => {
  if (ids.has(id)) fail(file, `duplicate ID ${id} (also in ${ids.get(id)})`);
  else ids.set(id, rel(file));
};

const lintText = (file, text) => {
  for (const f of FORBIDDEN) {
    const m = text.match(f.re);
    if (m) fail(file, `forbidden token "${m[0]}" — ${f.why}`);
  }
};

// ---- constraints files --------------------------------------------------------
const constraintIds = new Set();
for (const name of ["global.yaml", "modeling.yaml"]) {
  const file = path.join(ROOT, "catalog/constraints", name);
  const text = fs.readFileSync(file, "utf8");
  lintText(file, text);
  const data = YAML.parse(text);
  if (!constraintsSchema(data)) {
    for (const e of constraintsSchema.errors) fail(file, `${e.instancePath} ${e.message}`);
    continue;
  }
  for (const c of data.constraints) {
    registerId(c.id, file);
    constraintIds.add(c.id);
  }
}

// ---- language modules -------------------------------------------------------------
const langNames = new Set();
const languageDir = path.join(ROOT, "catalog/language");
const languageFiles = fs.existsSync(languageDir) ? fs.readdirSync(languageDir).filter((f) => f.endsWith(".yaml")) : [];
const parsedLangs = [];
for (const name of languageFiles) {
  const file = path.join(languageDir, name);
  const text = fs.readFileSync(file, "utf8");
  lintText(file, text);
  let data;
  try {
    data = YAML.parse(text);
  } catch (e) {
    fail(file, `YAML parse error: ${e.message}`);
    continue;
  }
  if (!languageSchema(data)) {
    for (const e of languageSchema.errors) fail(file, `${e.instancePath} ${e.message}`);
    continue;
  }
  if (`${data.name}.yaml` !== name) fail(file, `name '${data.name}' does not match file name`);
  registerId(data.name, file);
  langNames.add(data.name);
  parsedLangs.push({ file, data });
}
for (const { file, data } of parsedLangs) {
  for (const ref of data.requires ?? []) {
    if (!langNames.has(ref)) fail(file, `requires references unknown language module ${ref}`);
  }
}

// ---- property catalogs -------------------------------------------------------------
const propNames = new Set();
const propsDir = path.join(ROOT, "catalog/properties");
const propFiles = fs.existsSync(propsDir) ? fs.readdirSync(propsDir).filter((f) => f.endsWith(".yaml")) : [];
const parsedProps = [];
for (const name of propFiles) {
  const file = path.join(propsDir, name);
  const text = fs.readFileSync(file, "utf8");
  lintText(file, text);
  let data;
  try {
    data = YAML.parse(text);
  } catch (e) {
    fail(file, `YAML parse error: ${e.message}`);
    continue;
  }
  if (!propertiesSchema(data)) {
    for (const e of propertiesSchema.errors) fail(file, `${e.instancePath} ${e.message}`);
    continue;
  }
  if (`${data.name}.yaml` !== name) fail(file, `name '${data.name}' does not match file name`);
  registerId(data.name, file);
  propNames.add(data.name);
  parsedProps.push({ file, data });
}
for (const { file, data } of parsedProps) {
  for (const cat of data.categories) {
    if (cat.include && !propNames.has(cat.include)) fail(file, `category '${cat.name}' includes unknown module ${cat.include}`);
    // duplicate property names within one module
  }
  for (const cat of data.categories) {
    const seen = new Set(); // property names are unique per category (the same name may recur across categories, e.g. platform-specific sections)
    for (const p of cat.properties ?? []) {
      if (seen.has(p.name)) fail(file, `duplicate property '${p.name}' in category '${cat.name}'`);
      seen.add(p.name);
    }
  }
}

// ---- object files ---------------------------------------------------------------
const objectsDir = path.join(ROOT, "catalog/objects");
const objectIds = new Set();
const objectFiles = fs.readdirSync(objectsDir).filter((f) => f.endsWith(".yaml"));
const parsed = [];
for (const name of objectFiles) {
  const file = path.join(objectsDir, name);
  const text = fs.readFileSync(file, "utf8");
  lintText(file, text);
  let data;
  try {
    data = YAML.parse(text);
  } catch (e) {
    fail(file, `YAML parse error: ${e.message}`);
    continue;
  }
  if (!objectSchema(data)) {
    for (const e of objectSchema.errors) fail(file, `${e.instancePath} ${e.message}`);
    continue;
  }
  registerId(data.id, file);
  objectIds.add(data.id);
  for (const c of data.constraints ?? []) {
    registerId(c.id, file);
    const expected = `CON-${data.id.slice(4)}-`;
    if (!c.id.startsWith(expected)) fail(file, `${c.id} does not match object prefix ${expected}NNN`);
  }
  for (const ex of data.examples ?? []) registerId(ex.id, file);
  parsed.push({ file, data });
}

// ---- cross references ------------------------------------------------------------
for (const { file, data } of parsed) {
  for (const ref of data.appliesConstraints ?? []) {
    if (!constraintIds.has(ref)) fail(file, `appliesConstraints references unknown ${ref}`);
  }
  for (const ref of data.requires ?? []) {
    if (!langNames.has(ref)) fail(file, `requires references unknown language module ${ref}`);
  }
  for (const ref of data.relatedObjects ?? []) {
    if (!objectIds.has(ref)) console.warn(`WARN ${rel(file)}: relatedObjects ${ref} not yet cataloged (allowed during extraction)`);
  }
  if (data.legacyReplacement && !objectIds.has(data.legacyReplacement.object)) {
    console.warn(`WARN ${rel(file)}: legacyReplacement ${data.legacyReplacement.object} not yet cataloged`);
  }
  // example code lint: tabs-only indentation
  for (const ex of data.examples ?? []) {
    for (const f of ex.files) {
      f.content.split("\n").forEach((line, i) => {
        if (/^\t* {1,}/.test(line) && line.trim() !== "") {
          fail(file, `${ex.id} ${f.path}:${i + 1} uses space indentation (tabs required)`);
        }
      });
    }
  }
}

// ---- artifacts file ----------------------------------------------------------------
{
  const file = path.join(ROOT, "catalog/artifacts/output-rules.yaml");
  const text = fs.readFileSync(file, "utf8");
  lintText(file, text);
  try {
    YAML.parse(text);
  } catch (e) {
    fail(file, `YAML parse error: ${e.message}`);
  }
}

// property catalogs: object references resolve
for (const { file, data } of parsedProps) {
  if (data.object && !objectIds.has(data.object)) fail(file, `object references unknown ${data.object}`);
}

if (errors.length) {
  console.error(`\nCatalog validation FAILED (${errors.length} error${errors.length > 1 ? "s" : ""}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
const propCount = parsedProps.reduce((n, p) => n + p.data.categories.reduce((m, c) => m + (c.properties?.length ?? 0), 0), 0);
console.log(`Catalog validation OK: ${objectFiles.length} objects, ${languageFiles.length} language modules, ${propFiles.length} property catalogs (${propCount} properties), ${constraintIds.size} shared constraints, ${ids.size} unique IDs.`);
