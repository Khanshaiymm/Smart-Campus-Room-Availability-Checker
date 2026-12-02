# Practice Work 13 · Team Workflow and Collaboration

**Project:** Smart Campus Room Availability Checker
**Date:** 2 December 2026
**Roles:** Solo contributor and issue owner `Dikossia`. Codex (GPT-6 family) assisted with implementation, tests and the simulated review. Independent human review is pending.

## 1. Repository and issue trail

- [Public repository](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker) and [setup and test instructions](README.md). The existing clean `main` at [1815587](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/1815587975bea9e171bf7feca66f1d91cb6e41ff) served as the baseline. `git check-ignore` confirmed that `.env`, `dist/`, `node_modules/`, `__pycache__/` and generated Vite configuration are ignored. `git ls-files` confirmed that the lockfile, README and ignore file are tracked.
- [Issue #1](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues/1) · **enhancement** · **open** · **Dikossia**. Reproduce with Room 101, 13:00–15:01. The form used to show only the duration and cap. Acceptance requires the actual duration, the 120-minute limit, a concrete end-time correction and the same booking decision and data.
- [Issue #2](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues/2) · **test** · **open** · **Dikossia**. The existing decision test did not check an actionable field error. Acceptance requires the new UI regression to cover the 121-minute error, its association with the End time field, the recovery at 120 minutes and preservation of the room's booking.
- Both issues link to one another in the [GitHub issue list](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues).
- [Feature branch `codex/duration-feedback`](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/tree/codex/duration-feedback) and [implementation commit 56dc4e5](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/56dc4e56be0fc500ceb409085ed5c05fb9800fc5). The implementation commit references both issues. The branch tip also contains this report and the evidence.
- [PR #3 into `main`](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/3) and [current commit history](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/3/commits). **Decision: NO MERGE.** The PR and both issues remain open pending independent human approval. There is no merge commit.

## 2. Change and screenshots

[AvailabilityForm.tsx](src/components/AvailabilityForm.tsx) shows the duration, the limit and the latest permitted end for the selected start. It gives the End time input an accessible description and marks it invalid while the duration exceeds the limit. For 13:00–15:01, the suggested latest end is 15:00. [App.test.tsx](tests/App.test.tsx) verifies the message, the rejection, the recovery and the existing booking.

| Before | After |
| --- | --- |
| ![Original duration hint at 121 minutes](practice13-evidence/before.png) | ![New duration error recommends 15:00 or earlier](practice13-evidence/after.png) |

Screenshots are from the same local Chromium scenario. They are cropped to the booking request. The live [GitHub issue list](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues) and [PR conversation](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/3) show the hosted records. GitHub screenshots were unavailable after the browser integration stopped. The source export is the published feature branch. The demo was exercised locally with `npm run dev` and was not published.

## 3. Test evidence

Commands were run from `project/`. Node.js 22.16.0 was used with the lockfile installation.

| Check | Expected | Observed |
| --- | --- | --- |
| Baseline `npm test -- --runInBand` | Existing suite passes | [8 suites, 81 passed](practice13-evidence/jest-before.txt) |
| Focused test against original form | Fails when the End time field has no validation state | [1 expected failure at `toBeInvalid()`](practice13-evidence/jest-red.txt) |
| Final `npm test -- --runInBand` | Existing suite and new test pass | [8 suites, 82 passed](practice13-evidence/jest-after.txt) |
| `python -m unittest test_booking -v` | Python regressions pass | [40 passed before and after](practice13-evidence/python.txt) |
| `npm run build` | Type checking and production build succeed | [Build succeeded](practice13-evidence/build.txt) |
| `tests/acceptanceRun.ts` | All eight expected outcomes match | [8 of 8 matched](practice13-evidence/acceptance.txt) |

The focused command was `npm test -- --runInBand tests/App.test.tsx -t "explains how to fix"`. The standalone acceptance runner was compiled with the existing TypeScript package using `node node_modules/typescript/bin/tsc --module commonjs --target es2020 --skipLibCheck --outDir <temporary-directory> tests/acceptanceRun.ts`, then run with Node from the compiled output. An initial `ts-node` invocation hit the repository's ESM boundary. Compiling into a temporary CommonJS directory resolved it without dependency or configuration edits.

| Scenario | Expected | Observed |
| --- | --- | --- |
| 0 minutes, 10:00–10:00 | Unavailable with `INVALID_DURATION` | Matched, T4 |
| 120 minutes, Room 101, 13:00–15:00 | Available | Jest and Chromium confirmed |
| 121 minutes, Room 101, 13:00–15:01 | Unavailable with corrective feedback | T5 confirmed the reason code in the rule layer. Jest and Chromium confirmed the field feedback for Room 101 |
| 10:30–11:30 with existing 10:00–11:00 | Unavailable with `OVERLAP` | Matched, T2 |
| Blocked room, 11:00–12:00 | Unavailable with `ROOM_BLOCKED` | Matched, T3 |
| 09:00–10:00 touching existing 10:00–11:00 | Available | Matched, T7 |
| Existing bookings after checking | Same booking records | Matched, T8. The UI regression also preserves Room 101's 10:00–11:00 booking |

## 4. Review record

Independent human review is still required. These are simulated reviewer questions and verified author responses for the solo submission.

1. **Could the suggested end time accidentally override an overlap or blocked-room decision?** The form only calculates display text. The existing availability result remains the authority. T2, T3 and T7 passed.
2. **Does the correction clear the error and preserve the listed booking?** The new React integration test moves from 15:01 to 15:00, checks the field and result after both updates, and checks that the same booking remains listed. The test passed.

The following AI review used the committed implementation diff in read-only mode. Findings were checked against the source or recorded test output.

| Perspective | Finding and evidence | Severity | Verification |
| --- | --- | --- | --- |
| Security | The changed hint renders derived numbers and formatted time through JSX text. The diff introduces no input sink or network operation. [Form, lines 73–83](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/src/components/AvailabilityForm.tsx#L73-L83) | None | Confirmed by diff inspection |
| Performance | The conditional computes one subtraction/comparison and formats the suggested end when needed. A material slowdown is unsupported by this code path. [Form, lines 23–27](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/src/components/AvailabilityForm.tsx#L23-L27) | None | Unsupported as a regression claim |
| Tests | The regression verifies the visible message and accessible description, switches from rejection to acceptance at the limit, and preserves the booking. [App integration test, lines 48–69](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/tests/App.test.tsx#L48-L69) | None | Confirmed by the expected red result and the final passing suite |
| Tests | Actual announcement timing in a dedicated screen reader was not exercised. [Form, lines 71–83](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/src/components/AvailabilityForm.tsx#L71-L83) | Low | Unverified. The DOM relationship was tested |
| Maintainability | The form's display limit and the domain rule both encode 120 minutes. A future policy change would need to update the display and regression coverage together. [Form limit](src/components/AvailabilityForm.tsx#L5) · [Domain limit](src/domain/availability.ts#L86) | Low | Confirmed by source inspection |

## 5. Hypothetical background-agent task for Issue #2

**Objective:** On an isolated feature branch based on the change for Issue #1, add a focused React integration test using fictional Room 101. Check the 121-minute rejection and End time description, recovery at 120 minutes, and preservation of the existing booking.

- **Sandbox:** Use an isolated checkout with repository-only write access. Read the form, app, rules, fictional fixtures, and test setup. Edit only `project/tests/App.test.tsx`. Save logs under a temporary workspace directory. Use Node.js 22 with the existing lockfile and Python 3 for parity. Keep network access off during agent execution and provision locked dependencies in advance.
- **Allowed commands:** `git status`, `git log`, `git diff`, feature-branch creation and a focused commit, `npm test -- --runInBand tests/App.test.tsx`, `npm test -- --runInBand`, `python -m unittest test_booking -v` and `npm run build`.
- **Boundaries:** No secrets, production access, deployment, dependency changes, publishing credentials or direct writes and merges to `main`.
- **Deliverables:** Return a branch, focused diff, test logs and a PR description linked to Issue #2. A human or an authorized integration publishes the PR after inspecting the diff and logs.
- **Approval and rollback:** An independent reviewer checks correctness, test coverage, permissions and possible regressions, then records approval or requests changes. Keep the PR open on failure. Before merge, revert a problematic commit with a follow-up commit on the feature branch. After an approved merge, use a separate, reviewed revert PR and rerun the same checks.

## 6. Reflection and submission status

The issue criteria made the difference between rejecting a booking and helping someone fix it explicit. The regression reproduced that gap on the baseline and verified the correction without altering the rules or the listed booking. Keeping the PR open preserves a clear point for independent review.

The PDF labels the work Practice #13 and gives **AI-Driven Software Engineering Practice #14, [full name], [student ID]** as the email subject. Add the class day and time and disclose the solo submission in the email. Independent review, a hosted demo, GitHub screenshots and email submission remain separate from the completed implementation and test evidence.
