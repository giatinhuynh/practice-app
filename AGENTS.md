# NetworkOps Lite practice app (AGENTS.md)

A small Next.js dashboard with twelve synthetic network events, used to practise the agentic SDLC with an AI coding agent (Claude Code, or another agent that reads AGENTS.md). No real systems, customers or credentials.

## Before you change anything

Read `docs/product/feature-spec.md` (what to build, criteria AC-01 to AC-07), `docs/product/GLOSSARY.md` and `docs/architecture/ADR-001.md` (why the view works the way it does).

## Commands

- `npm ci` once, then `npx playwright install chromium` for the browser tests.
- `npm run check`: lint, types and unit tests.
- `npm run build && npm run test:e2e`: the production build and browser tests on desktop and phone sizes. They use port 3100.
- `npm run dev`: the app on http://127.0.0.1:3000.

## Rules

- Follow TDD: a failing test for the criterion, the smallest fix, then the same test passing.
- Rows and the visible count must come from one derived collection (`demo/src/lib/event-view.ts`).
- Keep the synthetic data and the v1 API unchanged.
- Don't weaken or delete tests, and don't edit `.github/` or `.claude/` unless the GitHub issue or the person you're working with asks for it.
- Report the commands you actually ran and their results.

## Skills

Skills are in `.claude/skills/` (Claude Code). `.agents/skills/` holds copies for other agents. The main ones are `grill-me`, `to-spec`, `implement`, `tdd`, `pr`, `review-change` and `verify-ui`.

## Verify before you hand over

Prove every change by using the app the way a user would. Your own summary, or "it compiles", is not proof (`principle-prove-it-works`).

- If `.claude/skills/` has no `verify-*` skill yet, verify with `npm run verify` and desktop and phone screenshots instead, and say in the artifact that a person should run `/create-verification-skill` once.
- For every change, run the `verify-*` skill if there is one. Keep a decision log with `show-me-your-work` only when you are asked to.
- Stop any server you start. `npm run test:e2e` stops this app's own leftover test server on port 3100; `node scripts/free-port.mjs PORT` does it for another port.
- Put the verification artifact in the pull request under "Verification evidence": what you proved, the evidence, and what you could not check.

`create-verification-skill`, `maintain-verification-skill`, `principle-prove-it-works` and `show-me-your-work` come from pstack under the MIT License; see `.agents/PSTACK-LICENSE.md`.
