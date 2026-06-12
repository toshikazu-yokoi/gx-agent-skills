#!/usr/bin/env node
// Validates every fixture example with `gxnext validate`.
// Exit codes: 0 = all valid (or gxnext absent locally -> SKIP), 1 = validation failures,
// 3 = gxnext present but the validate subcommand could not be confirmed (Phase A: tool spec pending).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";
const run = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8", shell: isWin });

const probe = run("gxnext", ["--version"]);
if (probe.error || probe.status !== 0) {
  console.log("SKIP: gxnext is not installed; examples not validated locally (CI always runs this).");
  console.log("Install with: dotnet tool install --global GeneXus.Next.CLI");
  process.exit(0);
}
console.log(`gxnext ${String(probe.stdout).trim()}`);

const help = run("gxnext", ["--help"]);
const helpText = `${help.stdout}\n${help.stderr}`;
if (!/validate/i.test(helpText)) {
  console.error("UNCONFIRMED TOOLING: gxnext is installed but no 'validate' subcommand was found in --help.");
  console.error("Confirm the real tool spec with `gxnext list-tools --json` and update pipeline/validate-examples.mjs.");
  process.exit(3);
}

const manifestPath = path.join(ROOT, "catalog/examples/manifest.json");
if (!fs.existsSync(manifestPath)) {
  console.error("manifest.json not found — run `npm run build` first.");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
let failures = 0;
for (const entry of manifest) {
  const file = path.join(ROOT, entry.file);
  const res = run("gxnext", ["validate", file]);
  const ok = res.status === 0;
  console.log(`${ok ? "PASS" : "FAIL"} ${entry.id} ${entry.file}`);
  if (!ok) {
    failures++;
    console.log((res.stdout + res.stderr).trim().split("\n").map((l) => `      ${l}`).join("\n"));
  }
}
if (failures) {
  console.error(`\n${failures} example(s) failed validation.`);
  process.exit(1);
}
console.log(`\nAll ${manifest.length} examples validated.`);
