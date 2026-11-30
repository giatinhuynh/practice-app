import { spawnSync } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

// Deterministic Stop gate: the agent may not finish while `npm run check` fails.
// Same source, same result. Claude Code carries on if a hook times out, so CI remains the required gate.
export function decide(exitCode, output = "") {
  if (exitCode === 0) return {};
  if (exitCode === null) return {}; // the check could not run or timed out: let the agent stop, CI still runs
  const tail = output.trim().split("\n").slice(-12).join("\n");
  return {
    decision: "block",
    reason: `npm run check is failing. Fix the cause without weakening tests, re-run npm run check, then finish.\n\n${tail}`,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  // Claude is already fixing a failure this gate reported: don't send it round again for ever.
  let again = false;
  try { again = Boolean(JSON.parse(input).stop_hook_active); } catch { /* no input: run the check */ }
  if (again) { console.log("{}"); process.exit(0); }
  const root = fileURLToPath(new URL("../../", import.meta.url));
  const result = spawnSync("npm run check", {
    shell: true, // npm is npm.cmd on Windows, which Node only starts through a shell
    cwd: root, encoding: "utf8", timeout: 100_000, maxBuffer: 8 * 1024 * 1024,
  });
  await mkdir(`${root}artifacts/hooks`, { recursive: true });
  await writeFile(`${root}artifacts/hooks/verification.json`, JSON.stringify({
    at: new Date().toISOString(), gate: "Stop", command: "npm run check", exitCode: result.status,
    passed: result.status === 0, note: "Local gate. CI re-runs every check independently.",
  }, null, 2) + "\n");
  if (result.status === null) console.error(`npm run check did not finish (${result.error?.code ?? "timed out"}); allowing the stop. CI remains the required gate.`);
  console.log(JSON.stringify(decide(result.status, `${result.stdout ?? ""}\n${result.stderr ?? ""}`)));
}
