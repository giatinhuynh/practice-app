# NetworkOps Lite: agentic SDLC practice app

A practice repository for a workshop on the agentic software lifecycle with Claude Code. The app is a small dashboard of twelve synthetic network events. This branch is the starting point for the W04 workshop: the app works, and you add to it.

## Set up

1. Node 24 and npm, the GitHub CLI signed in (`gh auth login`), and Claude Code (https://code.claude.com/docs/en/setup).
2. Clone this repository, then `npm ci` and `npx playwright install chromium`.
3. Check it runs: `npm run check`. Everything passes on this branch.

## The exercise

1. **Plan:** in Claude Code, inside this folder, turn the request into a GitHub issue with the fields in `.github/ISSUE_TEMPLATE/agent-task.yml`.
2. **Build:** build it following TDD, on a branch, with the smallest change.
3. **Verify:** `npm run check`, `npm run build` and `npm run test:e2e` all pass.
4. **Review:** open a pull request; a person approves before merge.

`AGENTS.md` and `CLAUDE.md` hold the project rules. Skills are in `.claude/skills/`, subagents in `.claude/agents/` and hooks in `.claude/settings.json`. The earlier DeepSeek Harness version is kept in this branch's history and in `.agents/skills/`. All data is fictional.
