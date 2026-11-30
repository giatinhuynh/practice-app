@AGENTS.md

# Claude Code

- Skills are in `.claude/skills/`. Type `/` to see them.
- Subagents are in `.claude/agents/`: `planner` and `reviewer` only read; `implementer` edits and tests.
- Hooks are in `.claude/settings.json`. They run on every tool call and before you finish. Don't change or work around them.
