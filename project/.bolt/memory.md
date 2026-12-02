# Project memory

## Product intent & audience

- Developer-facing workflow tooling or app built on Vite + React; specific product domain not yet determined.

## Brand personality & voice

- No brand/voice guidance established yet.

## Visual design & UX direction

- No UI/design context inferred yet.

## Decisions, constraints & rationale

- Framework: Vite + React (confirmed).
- Package manager: npm (inferred from `npm run build` usage).
- No standalone typecheck script in `package.json`; type checking only runs inside `npm run build`.
- No linter configured; no dedicated lint script exists.
- User follows a structured task workflow with numbered tasks (e.g., Task #01).
- User requires baseline execution evidence (commands, outputs, exit codes, pass/fail counts) captured before changes; evidence must be observed, never fabricated.
- Preferred evidence format: table of Command | Purpose (test/lint/typecheck/build/run) | Observed Result & Key Output, plus notes on checks not run, failed, or lacking automated coverage.

## Open questions & assumptions

- Full `package.json` scripts not yet seen; only `build` confirmed.
- Test runner and coverage tooling status unknown (no test evidence provided yet).
- Product purpose, UI, and feature scope still undefined.