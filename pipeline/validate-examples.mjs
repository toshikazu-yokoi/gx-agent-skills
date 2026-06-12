#!/usr/bin/env node
// Validates every fixture example through the gxnext CLI -> GeneXus MCP server.
// Architecture (confirmed against GeneXus.Next.CLI 1.0.0): gxnext is a client; the validate
// tool is loaded dynamically from the GeneXus MCP server (GeneXus.PIA.McpServer). The server
// is not distributed on NuGet, so environments without a GeneXus Next installation can only
// SKIP this step.
// Exit codes: 0 = all valid (or tooling/server unavailable -> SKIP), 1 = validation failures,
// 3 = server reachable but no validate-like tool found / call syntax rejected (spec drift).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";
const run = (args) => spawnSync("gxnext", args, { encoding: "utf8", shell: isWin, timeout: 120000 });

const probe = run(["--version"]);
if (probe.error || probe.status !== 0) {
  console.log("SKIP: gxnext is not installed; examples not validated in this environment.");
  console.log("Install with: dotnet tool install --global GeneXus.Next.CLI");
  process.exit(0);
}
console.log(`gxnext ${String(probe.stdout).trim()}`);

// Discover tools from the MCP server.
const toolsRes = run(["list-tools", "--json"]);
let tools = null;
try {
  const parsed = JSON.parse(String(toolsRes.stdout).replace(/^[^[{]*/, ""));
  if (Array.isArray(parsed)) tools = parsed;
} catch {
  /* fallthrough */
}
if (!tools) {
  console.log("SKIP: the GeneXus MCP server (GeneXus.PIA.McpServer) is not reachable, so no validate tool is available.");
  console.log("This server ships with GeneXus Next (not on NuGet). Set GXNEXT_MCP_SERVER_EXE or -s/$GXNEXT_MCP_SERVER on a machine with GeneXus Next installed.");
  process.exit(0);
}
console.log(`MCP server reachable: ${tools.length} tools exposed.`);

const toolName = (t) => t.name ?? t.Name ?? "";
const validateTool = tools.find((t) => /validate/i.test(toolName(t)));
if (!validateTool) {
  console.error("UNCONFIRMED TOOLING: server is reachable but exposes no validate-like tool.");
  console.error(`Tools seen: ${tools.map(toolName).join(", ")}`);
  process.exit(3);
}
console.log(`Using validate tool: ${toolName(validateTool)}`);

const manifestPath = path.join(ROOT, "catalog/examples/manifest.json");
if (!fs.existsSync(manifestPath)) {
  console.error("manifest.json not found — run `npm run build` first.");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
let failures = 0;
for (const entry of manifest) {
  const file = path.join(ROOT, entry.file);
  // Dynamic tools surface as gxnext commands; pass the file path as the positional argument.
  // If the real tool schema differs (e.g. named options), the first failure below reports the
  // usage text — adjust this invocation to the schema from `gxnext list-tools --json`.
  const res = run([toolName(validateTool), file, "--json"]);
  const ok = res.status === 0;
  console.log(`${ok ? "PASS" : "FAIL"} ${entry.id} ${entry.file}`);
  if (!ok) {
    failures++;
    console.log((String(res.stdout) + String(res.stderr)).trim().split("\n").map((l) => `      ${l}`).join("\n"));
  }
}
if (failures) {
  console.error(`\n${failures} example(s) failed validation.`);
  process.exit(failures === manifest.length ? 3 : 1); // all failing usually means wrong call syntax
}
console.log(`\nAll ${manifest.length} examples validated.`);
