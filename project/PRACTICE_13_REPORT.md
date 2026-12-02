# Practice Work 13 · Team Workflow and Collaboration

**Project:** Smart Campus Room Availability Checker
**Date:** 2 December 2026
**Team and roles:**

| Member | GitHub | Role in this practice |
| --- | --- | --- |
| Diana Abdrakhman | `Dikossia` (account to be confirmed) | Author of Issues #1 and #2, implementation commit 56dc4e5 and PR #3 |
| Rashit Aruzhan | `Aruzhanrash` | Author of Issue #4, refactoring commits e1b00a0 and 690956f and PR #5 |
| Kaldybay Khanshaiym | `Khanshaiymm` | Repository owner and human code reviewer |

AI assistance: Codex (GPT-6 family) assisted with the original implementation, tests and the simulated review. Claude Code (Claude Opus 5.5) assisted with this report update and the final test rerun.

## 1. Repository and issue trail

- [Public repository](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker) and [setup and test instructions](README.md). The existing clean `main` at [1815587](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/1815587975bea9e171bf7feca66f1d91cb6e41ff) served as the baseline. `git check-ignore` confirmed that `.env`, `dist/`, `node_modules/`, `__pycache__/` and generated Vite configuration are ignored. `git ls-files` confirmed that the lockfile, README and ignore file are tracked.
- [Issue #1](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues/1) · **enhancement** · **closed** · **Dikossia**. Reproduce with Room 101, 13:00–15:01. The form used to show only the duration and cap. Acceptance requires the actual duration, the 120-minute limit, a concrete end-time correction and the same booking decision and data.
- [Issue #2](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues/2) · **test** · **closed** · **Dikossia**. The existing decision test did not check an actionable field error. Acceptance requires the new UI regression to cover the 121-minute error, its association with the End time field, the recovery at 120 minutes and preservation of the room's booking.
- Both issues link to one another in the [GitHub issue list](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues).
- [Feature branch `codex/duration-feedback`](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/tree/codex/duration-feedback) and [implementation commit 56dc4e5](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/56dc4e56be0fc500ceb409085ed5c05fb9800fc5). The implementation commit references both issues. The branch tip also contains this report and the evidence.
- [PR #3 into `main`](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/3) and [current commit history](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/3/commits). At the original report checkpoint the decision was **NO MERGE** pending independent human approval. PR #3 was later merged into `main` by `Khanshaiymm` as merge commit [1708184](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/1708184), and Issues #1 and #2 were closed. GitHub records no approving review on PR #3 (see section 7).
- [Issue #4](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/issues/4) · **enhancement** · **closed** · **Aruzhanrash**. The AI review found that the form and the domain rule both encoded 120 minutes. Branch `refactor/shared-duration-limit`, commits [e1b00a0](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/e1b00a0) and [690956f](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/690956f), [PR #5](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/5). `MAX_BOOKING_DURATION` is now exported from `src/domain/availability.ts` and imported by `AvailabilityForm.tsx`. PR #5 was merged by its author as [dafb334](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/commit/dafb334). Review had been requested from `Khanshaiymm`, but no review was submitted before the merge.

## 2. Change and screenshots

[AvailabilityForm.tsx](src/components/AvailabilityForm.tsx) shows the duration, the limit and the latest permitted end for the selected start. It gives the End time input an accessible description and marks it invalid while the duration exceeds the limit. For 13:00–15:01, the suggested latest end is 15:00. [App.test.tsx](tests/App.test.tsx) verifies the message, the rejection, the recovery and the existing booking.

| Before | After |
| --- | --- |
| ![Original duration hint at 121 minutes](practice13-evidence/before.png) | ![New duration error recommends 15:00 or earlier](practice13-evidence/after.png) |

The form screenshots are from the same local Chromium scenario and are cropped to the booking request. The [issue list screenshot](practice13-evidence/github-issues.jpg) shows both open issues and their labels. The [PR discussion screenshot](practice13-evidence/github-pr-discussion.jpg) shows the simulated review and the open PR. The source export is the published feature branch. The demo was exercised locally with `npm run dev` and was not published.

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
| Rerun of `npx jest --runInBand` on `main` after PR #5 (dafb334) | Suite still passes after the refactoring | [8 suites, 82 passed](practice13-evidence/jest-final.txt) |
| Rerun of `python -m unittest test_booking -v` on `main` after PR #5 (dafb334) | Python regressions still pass | [40 passed](practice13-evidence/python-final.txt) |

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

These are the simulated reviewer questions and verified author responses from the original checkpoint. They are not evidence of human approval. The human review is recorded in section 7.

1. **Could the suggested end time accidentally override an overlap or blocked-room decision?** The form only calculates display text. The existing availability result remains the authority. T2, T3 and T7 passed.
2. **Does the correction clear the error and preserve the listed booking?** The new React integration test moves from 15:01 to 15:00, checks the field and result after both updates, and checks that the same booking remains listed. The test passed.

The following AI review used the committed implementation diff in read-only mode. Findings were checked against the source or recorded test output.

| Perspective | Finding and evidence | Severity | Verification |
| --- | --- | --- | --- |
| Security | The changed hint renders derived numbers and formatted time through JSX text. The diff introduces no input sink or network operation. [Form, lines 73–83](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/src/components/AvailabilityForm.tsx#L73-L83) | None | Confirmed by diff inspection |
| Performance | The conditional computes one subtraction/comparison and formats the suggested end when needed. A material slowdown is unsupported by this code path. [Form, lines 23–27](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/src/components/AvailabilityForm.tsx#L23-L27) | None | Unsupported as a regression claim |
| Tests | The regression verifies the visible message and accessible description, switches from rejection to acceptance at the limit, and preserves the booking. [App integration test, lines 48–69](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/tests/App.test.tsx#L48-L69) | None | Confirmed by the expected red result and the final passing suite |
| Tests | Actual announcement timing in a dedicated screen reader was not exercised. [Form, lines 71–83](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/blob/56dc4e56be0fc500ceb409085ed5c05fb9800fc5/project/src/components/AvailabilityForm.tsx#L71-L83) | Low | Unverified. The DOM relationship was tested |
| Maintainability | The form's display limit and the domain rule both encode 120 minutes. A future policy change would need to update the display and regression coverage together. [Form limit](src/components/AvailabilityForm.tsx#L5) · [Domain limit](src/domain/availability.ts#L86) | Low | Confirmed by source inspection. **Resolved** by Issue #4 and PR #5 (shared `MAX_BOOKING_DURATION`) |

## 5. Hypothetical background-agent task for Issue #2

**Objective:** On an isolated feature branch based on the change for Issue #1, add a focused React integration test using fictional Room 101. Check the 121-minute rejection and End time description, recovery at 120 minutes, and preservation of the existing booking.

- **Sandbox:** Use an isolated checkout with repository-only write access. Read the form, app, rules, fictional fixtures, and test setup. Edit only `project/tests/App.test.tsx`. Save logs under a temporary workspace directory. Use Node.js 22 with the existing lockfile and Python 3 for parity. Keep network access off during agent execution and provision locked dependencies in advance.
- **Allowed commands:** `git status`, `git log`, `git diff`, feature-branch creation and a focused commit, `npm test -- --runInBand tests/App.test.tsx`, `npm test -- --runInBand`, `python -m unittest test_booking -v` and `npm run build`.
- **Boundaries:** No secrets, production access, deployment, dependency changes, publishing credentials or direct writes and merges to `main`.
- **Deliverables:** Return a branch, focused diff, test logs and a PR description linked to Issue #2. A human or an authorized integration publishes the PR after inspecting the diff and logs.
- **Approval and rollback:** An independent reviewer checks correctness, test coverage, permissions and possible regressions, then records approval or requests changes. Keep the PR open on failure. Before merge, revert a problematic commit with a follow-up commit on the feature branch. After an approved merge, use a separate, reviewed revert PR and rerun the same checks.

## 6. Reflection and submission status

The issue criteria made the difference between rejecting a booking and helping someone fix it explicit. The regression reproduced that gap on the baseline and verified the correction without altering the rules or the listed booking. The AI review also found the duplicated 120-minute limit, which became Issue #4 and was fixed in PR #5.

The main lesson is about the merge gate. PR #3 and PR #5 were merged before anyone submitted an approving review, and PR #5 was merged by its own author. The tests passed locally, so no defect reached `main`, but nothing in the workflow would have stopped one. For the remaining work the team uses the full cycle: a teammate opens the PR, the reviewer leaves comments, the author answers, and the PR is merged only after an Approve review. A branch protection rule on `main` that requires one approving review would enforce this automatically.

The PDF labels the work Practice #13 and gives **AI-Driven Software Engineering Practice #14, [full name], [student ID]** as the email subject. Add the class day and time and the team members with their roles. A hosted demo and the email submission are pending.

## 7. Merge gate status and human review

| PR | Author | Merged by | Approving review | Gate satisfied |
| --- | --- | --- | --- | --- |
| [#3](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/3) | `Dikossia` | `Khanshaiymm` | None recorded. The only comment is the simulated AI review | No |
| [#5](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/5) | `Aruzhanrash` | `Aruzhanrash` (self-merge) | None. Review was requested from `Khanshaiymm` but not submitted | No |
| [#6](https://github.com/Khanshaiymm/Smart-Campus-Room-Availability-Checker/pull/6) (report update) | `Khanshaiymm` | `Khanshaiymm` (self-merge) | None | No |
| Next PR (CI, root README, this table) | Teammate (not `Khanshaiymm`) | Author, only after approval | Human review by `Khanshaiymm` | To be recorded |
| Next PR (0-minute UI regression test) | Teammate (not `Khanshaiymm`) | Author, only after approval | Human review by `Khanshaiymm` | To be recorded |

From now on, `.github/workflows/tests.yml` runs Jest, the Python suite and the build on every pull request to `main`, so each PR shows its checks. Branch protection on `main` (one required approval and the **Tests** check) is recommended; the repository owner enables it under **Settings → Branches**.

GitHub does not let an author approve their own PR, so a teammate opens each remaining PR and `Khanshaiymm` reviews it. The reviewer records at least two substantive comments in **Files changed**, the author responds or updates the branch, and the reviewer submits **Approve** or **Request changes** with a justification. Screenshots of the comments and the decision go in `practice13-evidence/`. Do not invent this record. If the review is not completed, leave the PR open and keep the decision as **NO MERGE**.
