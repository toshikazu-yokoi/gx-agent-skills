#!/usr/bin/env node
// Validates every fixture example through gxnext -> GeneXus MCP server, using the flow proven
// on 2026-06-12 against GeneXus 19.2.0.265 (see docs/gxnext-discovery.md):
//   1. A KB session must exist: run `gxnext create-knowledge-base` / `open-knowledge-base` once
//      from a working directory; the server binds that directory string to the session.
//   2. The fixture .gx files must be present (server-visible) under <root>/src/.
//   3. `gxnext validate-kb-text-files --names "[all]" --root-directory <root>` validates them
//      without modifying the KB.
// Environment:
//   GX_FIXTURE_ROOT  server-visible directory containing src/ with the fixture files,
//                    belonging to an established KB session (required for real validation).
//   GX_FIXTURE_CWD   working directory to run gxnext from (session routing); defaults to
//                    GX_FIXTURE_ROOT.
// Exit codes: 0 = all valid or SKIP (tooling/server/session unavailable), 1 = validation errors.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";
const run = (args, cwd) => spawnSync("gxnext", args, { encoding: "utf8", shell: isWin, timeout: 300000, cwd });

const probe = run(["--version"]);
if (probe.error || probe.status !== 0) {
  console.log("SKIP: gxnext is not installed; examples not validated in this environment.");
  console.log("Install with: dotnet tool install --global GeneXus.Next.CLI");
  process.exit(0);
}
console.log(`gxnext ${String(probe.stdout).trim()}`);

const toolsRes = run(["list-tools", "--json", "--no-autostart"]);
let tools = null;
try {
  const parsed = JSON.parse(String(toolsRes.stdout).replace(/^[^[{]*/, ""));
  if (Array.isArray(parsed)) tools = parsed;
} catch {
  /* fallthrough */
}
if (!tools) {
  console.log("SKIP: the GeneXus MCP server is not reachable, so no validate tool is available.");
  console.log("The server ships with GeneXus Next 2026.01+ (GeneXus.PIA.McpServer). Start it via");
  console.log("IDE auto-start, `McpServer.AutoStart: true` in the services-host settings.json, or run it manually.");
  process.exit(0);
}
if (!tools.some((t) => (t.name ?? "") === "validate_kb_text_files")) {
  console.error(`UNCONFIRMED TOOLING: server reachable but 'validate_kb_text_files' not found. Tools: ${tools.map((t) => t.name).join(", ")}`);
  process.exit(3);
}

const fixtureRoot = process.env.GX_FIXTURE_ROOT;
if (!fixtureRoot) {
  console.log("SKIP: GX_FIXTURE_ROOT is not set.");
  console.log("Real validation needs a KB session and the fixture files in a server-visible directory:");
  console.log("  1. mkdir <session-dir> && cd <session-dir>");
  console.log("  2. gxnext create-knowledge-base --knowledge-base-name GxAgentFixture   (once)");
  console.log("  3. copy catalog/examples/fixture-kb/src/*.gx into <session-dir>/src/   (server-visible path;");
  console.log("     on macOS the server runs in the GeneXus Next container — use `docker cp`)");
  console.log("  4. GX_FIXTURE_ROOT=<server-visible-session-dir> npm run examples");
  process.exit(0);
}

const cwd = process.env.GX_FIXTURE_CWD ?? fixtureRoot;
console.log(`Validating fixture at ${fixtureRoot} (session cwd: ${cwd})`);
const res = run(["validate-kb-text-files", "--names", "[all]", "--root-directory", fixtureRoot, "--no-autostart"], cwd);
const out = String(res.stdout) + String(res.stderr);
console.log(out.trim());
if (/✓ Validation completed successfully/.test(out) && !/\[ERROR\]/.test(out)) {
  console.log("\nAll fixture examples validated by the GeneXus engine.");
  process.exit(0);
}
console.error("\nValidation reported errors.");
process.exit(1);
