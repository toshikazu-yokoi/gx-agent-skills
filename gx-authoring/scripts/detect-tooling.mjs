// GENERATED copy from gx-kb/scripts/detect-tooling.mjs — edit there and run `npm run build`.
#!/usr/bin/env node
// Deterministic tooling probe. Prints JSON: {interface: "gxnext"|"none", version, notes[]}.
// MCP availability cannot be probed from a script — the agent must check its own tool registry.
import { spawnSync } from "node:child_process";

const isWin = process.platform === "win32";
const notes = [];
let result = { interface: "none", version: null, notes };

const probe = spawnSync("gxnext", ["--version"], { encoding: "utf8", shell: isWin });
if (!probe.error && probe.status === 0) {
  result.interface = "gxnext";
  result.version = String(probe.stdout || probe.stderr).trim();
} else {
  notes.push("gxnext not found on PATH. Install with: dotnet tool install --global GeneXus.Next.CLI");
  const dotnet = spawnSync("dotnet", ["--version"], { encoding: "utf8", shell: isWin });
  if (dotnet.error || dotnet.status !== 0) {
    notes.push("dotnet SDK not found either — installing the .NET SDK is a prerequisite for the gxnext CLI.");
  }
  notes.push("If the GeneXus MCP server is registered in the agent runtime, it can be used as the fallback interface; check the runtime tool registry (not probeable from this script).");
}

console.log(JSON.stringify(result, null, 2));
