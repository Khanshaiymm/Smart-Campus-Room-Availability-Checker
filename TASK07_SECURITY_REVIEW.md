# Practice Work #12, Task #07 — Security Review (Code-Based Solution)

Scope: the Vite + React + TypeScript room availability checker (client-only, fictional data, no backend, no login). Review method: source inspection using the project checklist, plus locally run tooling (`npm audit`). No third-party scanning services were used.

## 1. Input validation and output rendering (injection / XSS)

**Result: no exploitable injection or XSS path found. Nothing exploitable in this class.**

Evidence checked in source:

| Check | What was searched | Finding |
|---|---|---|
| HTML injection sinks | `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, jQuery `.html()` — across all `.ts`, `.tsx`, `.html` | Zero matches. All rendering goes through React JSX interpolation |
| React escape hatches | `dangerouslySetInnerHTML`, `v-html` equivalents | Zero matches. No opt-outs from React's auto-escaping exist in the code |
| String-execution sinks | `eval`, `new Function`, `setTimeout`/`setInterval` with string arguments, dynamic `import()` | Zero matches |
| URL-scheme injection | `javascript:` URIs, `element.src`/`href` assignment | Zero matches. The only `<script>` tag is the static module script in `index.html` |
| Browser-provided sources | `location.hash`, `location.search`, `location.href`, `document.cookie`, `window.name`, `postMessage` handlers | Zero matches. The app never reads URL state, cookies, or cross-window messages |
| Storage | `localStorage`, `sessionStorage` | Zero matches — nothing sensitive (or anything at all) is persisted |
| Network | `fetch`, `XMLHttpRequest` in app source | Zero matches. The "AI explanation" panel is a client-side mock with no network calls and no keys (`src/domain/explanation.ts`) |

Input path walkthrough (why the inputs are not attacker-controlled in a dangerous way): user input is the attendee number, start/end times, and optional note. Each passes through a validating parser before use:

- Times: `parseTime()` (`src/domain/time.ts`) rejects anything not matching `^(\d{1,2}):(\d{2})$` and out-of-range values; results are clamped in `App.tsx` before use.
- Attendees: `parseAttendees()` (`src/domain/rooms.ts`) accepts only `^\d+$` with value ≥ 1.
- Note: `checkNote()` caps length at 200 and rejects blank-only text.
- Every parsed value is a number, and the checker (`checkAvailability`) re-validates ranges, so the rule layer does not trust the form layer (defense in depth).

Because all inputs become numbers or validated strings rendered through React's escaped interpolation, there is no source-to-sink path for script injection. A user can only "attack" their own session, which per the triage rule is not a finding.

## 2. Secrets, tokens, and sensitive data

**Result: clean.**

- Grep for `password`, `secret`, `apikey`, `token`, `Bearer`, `-----BEGIN` across all source, config, and docs: zero matches.
- No `.env`, `.pem`, `.key`, or credentials files exist in the project directory (checked with a directory listing).
- `.gitignore` covers `.env`, so if one is ever created locally it will not be committed.
- All room and booking data is hardcoded fiction (`src/data/mockRooms.ts`); no real names, emails, or personal data anywhere.
- No secrets can leak in logs or URLs: the app makes no outbound requests at all.

## 3. Dependency security (SCA) and update responsibility

Observed locally with `npm audit` (no third-party services):

| Scope | Observed result |
|---|---|
| Production dependencies (`npm audit --omit=dev`) | 0 vulnerabilities |
| Including dev dependencies (`npm audit`) | 2 advisories: 1 moderate, 1 high — both in the `esbuild`/`vite` chain, dev-only. The high-severity one rolls up through `vite <= 6.4.3` depending on the vulnerable esbuild; the fix (`vite@8`) is a breaking major upgrade, so it was **not** applied blindly |

What this means for responsibility:

- The vulnerable esbuild code affects the **dev server only** (`npm run dev` on the developer's machine), not the shipped site — the published build is static files produced by the build step. So the risk is to developers, not users.
- Update responsibility in this Bolt workflow: the platform pins and updates tooling versions here; when exporting, ownership of updates transfers to you. You take over with: check `npm audit` after installs, upgrade `vite`/`esbuild` deliberately (a major-version jump needs its migration guide read first), and re-run the full test suite plus the T1–T8 runner after any upgrade to prove the rules still hold.
- Locked versions come from `package-lock.json`, which must be committed with the code so every future install gets the exact same reviewed versions.

## 4. Safe manual boundary checks you can run locally

No third-party scanning needed — all of these use only tools already in the project:

| # | Command / action | What it proves |
|---|---|---|
| 1 | `npm audit` and `npm audit --omit=dev` | Dependency advisory counts in prod vs dev scopes |
| 2 | `npm test` | All 64 rule/UI tests still pass — a tampered or broken rule layer shows here |
| 3 | T1–T8 acceptance runner (`tests/acceptanceRun.ts`) | The eight boundary cases, including past-start and duration limits, still behave correctly |
| 4 | Grep sweep: `grep -rn "innerHTML\|eval(\|dangerouslySetInnerHTML\|javascript:" src/ index.html` | Confirms no injection sink has been introduced since this review |
| 5 | Grep sweep: `grep -rni "password\|secret\|token\|apikey" src/` | Confirms no secret has been hardcoded |
| 6 | `npm run build`, then inspect `dist/` — search the built JS for any string from a `.env`-style list | Proves the production bundle carries no secret (what ships is what matters) |
| 7 | Browser check: enter `<img src=x onerror=alert(1)>` into the attendee field and the note field; reload | UI shows a validation error, never executes — verifies auto-escaping end to end |
| 8 | `git status`/`.gitignore` check after export (when you export from Bolt and init git) | Confirms `.env` and local config stay untracked |

## 5. Observable evidence to check in the code and UI

For your report, point at these concrete artifacts:

**In the code:**
- `src/domain/time.ts` — the regex-only time parser (rejects malformed input at the boundary).
- `src/domain/rooms.ts` — `parseAttendees` accepts only digits.
- `src/domain/availability.ts` — the rule layer re-validates every input (ranges, integers, duration cap), independent of the form.
- `src/domain/explanation.ts` — the "AI" panel is a deterministic mock: no network, no keys.
- `src/App.tsx` — every rendered value is `{expression}` interpolation; no `dangerouslySetInnerHTML` anywhere in the project.
- `.gitignore` — includes `.env`.
- `package-lock.json` — committed, pinning exact dependency versions.

**In the running UI:**
- Typing `<script>` payloads or an `<img onerror>` string into attendee/time/note fields yields either a validation message or harmless escaped text — the payload never runs.
- An attendee value of `0`, `-5`, or `3.5` shows the inline error instead of reaching the room list.
- The page footer states all checks run in the browser with no data leaving the page, consistent with the zero-`fetch` finding in source.
