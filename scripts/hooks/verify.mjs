import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";

// Deterministic Stop gate: the agent may not finish while `npm run check` fails.
// It runs only when the code has changed, so a conversation that changes nothing is never interrupted.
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

const CODE = ["demo", "tests", "package.json", "package-lock.json", "eslint.config.mjs", "vitest.config.ts", "playwright.config.ts"];
const START = "origin/w04-morning-start";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const done = (answer) => { console.log(JSON.stringify(answer)); process.exit(0); };
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  // Claude is already fixing a failure this gate reported: don't send it round again for ever.
  let again = false;
  try { again = Boolean(JSON.parse(input).stop_hook_active); } catch { /* no input: carry on */ }
  if (again) done({});

  const root = fileURLToPath(new URL("../../", import.meta.url));
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  const changed = git("diff", START, "--", ...CODE);
  const untracked = git("ls-files", "--others", "--exclude-standard", "--", ...CODE);
  const known = changed.status === 0 && untracked.status === 0; // if git can't say, run the check
  if (known && !changed.stdout && !untracked.stdout) done({}); // nothing has changed since the starting point

  const record = `${root}artifacts/hooks/verification.json`;
  const hash = createHash("sha256").update(changed.stdout ?? "");
  for (const file of (untracked.stdout ?? "").split("\n").filter(Boolean)) hash.update(file).update(await readFile(root + file).catch(() => ""));
  const signature = hash.digest("hex");
  const last = await readFile(record, "utf8").then(JSON.parse).catch(() => ({}));
  if (known && last.passed && last.signature === signature) done({}); // exactly this code has already passed

  const result = spawnSync("npm run check", {
    shell: true, // npm is npm.cmd on Windows, which Node only starts through a shell
    cwd: root, encoding: "utf8", timeout: 100_000, maxBuffer: 8 * 1024 * 1024,
  });
  await mkdir(`${root}artifacts/hooks`, { recursive: true });
  await writeFile(record, JSON.stringify({
    at: new Date().toISOString(), gate: "Stop", command: "npm run check", exitCode: result.status,
    passed: result.status === 0, signature, note: "Local gate. CI re-runs every check independently.",
  }, null, 2) + "\n");
  if (result.status === null) console.error(`npm run check did not finish (${result.error?.code ?? "timed out"}); allowing the stop. CI remains the required gate.`);
  done(decide(result.status, `${result.stdout ?? ""}\n${result.stderr ?? ""}`));
}
