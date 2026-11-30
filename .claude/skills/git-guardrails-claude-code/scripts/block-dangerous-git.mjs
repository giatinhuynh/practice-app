// Blocks risky git commands before Claude Code runs them. Plain Node, so it behaves the same on Windows, macOS and Linux.
// Exit 2 blocks the command and shows Claude the reason. If the input can't be read, it blocks too.
const BLOCKED = [
  [/\bgit\b[^;&|]*\spush\b/, "git push"],
  [/\bgit\b[^;&|]*\sreset\b[^;&|]*--hard/, "git reset --hard"],
  [/\bgit\b[^;&|]*\sclean\b[^;&|]*\s-\w*f/, "git clean -f"],
  [/\bgit\b[^;&|]*\sbranch\b[^;&|]*\s-D\b/, "git branch -D"],
  [/\bgit\b[^;&|]*\s(checkout|restore)\s+(--\s+)?\.(\s|$)/, "git checkout . or git restore ."],
];
const stop = (why) => { console.error("BLOCKED: " + why); process.exit(2); };

let input = "";
for await (const chunk of process.stdin) input += chunk;
let command;
try { command = JSON.parse(input).tool_input.command; } catch { stop("the hook could not read the command."); }
if (typeof command !== "string") stop("the hook could not read the command.");
for (const [pattern, name] of BLOCKED) if (pattern.test(command)) stop(`"${command}" matches "${name}". A person must run this one.`);
