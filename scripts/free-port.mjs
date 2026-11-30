import { execFileSync } from "node:child_process";

// Stops a test server this app left running on the given port. It only ever stops this app's own `next start demo`
// process, and leaves anything else alone.
const port = process.argv[2] ?? "3100";
const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch { return ""; } };
const windows = process.platform === "win32";

const pids = windows
  ? [...new Set(run("netstat", ["-ano", "-p", "tcp"]).split("\n").map((l) => l.trim().split(/\s+/)).filter((c) => c[1]?.endsWith(`:${port}`) && c[3] === "LISTENING").map((c) => c[4]))]
  : run("lsof", ["-ti", `tcp:${port}`, "-sTCP:LISTEN"]).split("\n").filter(Boolean);

for (const pid of pids) {
  const command = windows
    ? run("powershell", ["-NoProfile", "-Command", `(Get-CimInstance Win32_Process -Filter 'ProcessId=${Number(pid)}').CommandLine`])
    : run("ps", ["-o", "command=", "-p", pid]);
  if (!/next/i.test(command) || !/start\s+demo/.test(command) || !command.includes(port)) {
    console.error(`Port ${port} is used by another program (process ${pid}). Close it, then try again.`);
    process.exit(1);
  }
  if (windows) run("taskkill", ["/PID", pid, "/T", "/F"]); else process.kill(Number(pid));
  console.log(`Stopped a test server left running on port ${port}.`);
}
