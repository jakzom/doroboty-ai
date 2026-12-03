# Design-system integration status

## Current UI consistency review — December 3, 2026

Reviewed public pages, both role workspaces, utility screens and open AI states against current host APIs at desktop/mobile widths. Fixed destructive-action contrast and native keyboard activation of the settings import control; current verification passed 75 unit tests and 73 browser journeys. The global header/disclosure, equal hero action pairs, multi-select listing filters and record/AI composition follow the user's later approved changes documented in HOST-COMPONENTS.md and RECORDS.md. The installed personal UI skill now distinguishes this React host from historical HTML guidance. Detailed scope, recommendations and validation are recorded in `docs/tasks/ui-consistency-review.md` in the development repository. Smaller interactive listing labels and long-form privacy reading width remain refinement recommendations. This is current sampled evidence, not closure of every older finding or a publication/readiness approval. In particular, do not restore deliberately removed prototype/footer content from historical NH-05 notes.

## Stage 2 — Orbital B.02, November 20, 2026

The user explicitly approved migration to Orbital B.02 v1.2. Active authority and host recipes are in README.md, IMPLEMENTATION.md and VERIFICATION.md. The 52 imported source files and both runtime fonts are checked by verify-orbital.mjs; the previous67-file kit remains byte-identical. Current execution evidence belongs to `docs/tasks/orbital-b02-stage-2.md`. Stage3 readiness reassessment is separately gated by user approval.

The company definition list now uses valid groups and keeps its website link outside dl (NH-01); the company facts use a14px bordered surface (NH-02). Targeted execution evidence is recorded with stage2. NH-03 was a previous-theme identity recommendation, superseded by the new visual target. NH-04 (company-row save controls) and NH-05 (company-specific demo-context treatment) remain unchanged, not silently closed.

## Stage2 verification limitation (historical)

The final stage2 gate passed40 unit tests and48/49 browser journeys. The simultaneous-tab write journey intermittently observed both edits without a conflict notice; persistence correctness remains open. The visual migration and add-offer/persona regression are complete, but the final gate is not green. See the stage2 task record before claiming readiness.

## Stage3 persistence follow-up

The user authorized repairing the cross-tab defect and reassessing readiness. The current host uses transactional IndexedDB and preserves version1 JSON/legacy migration. Current execution evidence is recorded in `docs/tasks/production-readiness-stage-3.md`; the preceding stage2 failure remains historical evidence.

## Historical integration snapshot

The following records the previous direction and its dated verification. Its visual values do not override Orbital.

This is a receiving-application snapshot as of November 2, 2026. The immutable reference remains Poster People v1.0.0 (67 files). User-requested host implementation/documentation does not imply a new source-kit release, publishing or approval of every application screen.

Engineering task paths below refer to the full development repository and are deliberately not distributed in participant packages. All current component contracts and open findings are self-contained in this directory; task history and ignored screenshots are optional supporting evidence.

## Implemented work and evidence

| Area                   | Implemented contract                                                                                                           | Engineering evidence                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| Employer process view  | One reading sheet, actual event margin, integrated note/actions, proper terminal states and focus.                             | Process implementation (`docs/tasks/candidate-process-view.md`)             |
| CV-only reading        | No CV in Answer; CV tab contains local file actions and framed native PDF; custom imports retain complete text.                | CV preview (`docs/tasks/candidate-process-cv-preview.md`)                   |
| Heading hierarchy      | Application answer, submitted CV and recruiter note are H3, 26px/400; hidden sheet H2 preserves the outline.                   | Heading checks and follow-up (`docs/tasks/candidate-sheet-heading-size.md`) |
| Scenario score         | Shared tag below the name and in role lists/details; red/orange/yellow/vivid-green ranges; removed visible exemplary caption.  | Score colors and contrast (`docs/tasks/match-score-colors.md`)              |
| Action feedback        | Shared enabled-action pointer/color hover, preserved selected contrast and disabled states.                                    | Hover audit (`docs/tasks/interactive-hover-states.md`)                      |
| Return links           | Shared BackLink anatomy and aligned public entry spacing; valid hash targets and keyboard activation.                          | Return links (`docs/tasks/shared-back-links.md`)                            |
| Offer/application flow | Apply/Save separation; real offer context next to the form, in-place complete description, integrated CV row and mobile order. | Application redesign (`docs/tasks/application-page-redesign.md`)            |
| Submit celebration     | Success-only button-origin burst; duplicate guard, textual feedback, cleanup and reduced-motion path.                          | Confetti implementation (`docs/tasks/application-submit-confetti.md`)       |

Read the current [host catalog](HOST-COMPONENTS.md), [record APIs](RECORDS.md) and [acceptance checklist](VERIFICATION.md) before extending these patterns. Historical tasks describe their own state at the time; the current component contracts supersede earlier permanent-CV-row or always-pink-score choices.

Candidate submitted detail now also uses the shared ApplicationRecord composition, with owner-filtered stage/date history, CV-only snapshot preview and focused two-step withdrawal. Repository-only execution evidence: `docs/tasks/candidate-submitted-record-redesign.md`. This does not resolve the company-page audit below.

## Open company-page findings

The Northstar Health audit (`docs/tasks/northstar-company-design-audit.md`) was read-only. The following findings are **open**, not fixed by the later confetti work or this documentation update:

| ID    | Remaining issue                                                                                                 |
| ----- | --------------------------------------------------------------------------------------------------------------- |
| NH-01 | Invalid definition-list structure; targeted Axe scan reports serious `definition-list` and `dlitem` violations. |
| NH-02 | Company information surface lacks the expected white fill and visible ink contour.                              |
| NH-03 | Header identity fallback lacks a visible contour and uses the older large treatment.                            |
| NH-04 | Company cards omit save toggles even for an active candidate because the saved state is not supplied.           |
| NH-05 | Company/profile footer lacks the demonstrative-data context present in C08/C12.                                 |

The full company-page layout is not a canonical v1 screen. Container alignment, contextual BackLink and richer empty-state recovery are documented host recommendations; do not convert them into invented source requirements. The audit does not require the compact source profile's H2 size or illustration on every full company page.

## Evidence boundaries

The latest completed implementation gate, including the shared candidate record, ran 27 unit tests and 34 Chromium journeys, plus formatting, source-kit integrity/six kit tests, lint, types, packet and static build. Those counts are dated execution evidence, not a permanent acceptance guarantee or a claim about future changes. The current task records its own execution separately.

A green gate does not close NH-01: the existing general accessibility journeys do not scan that company-page structure. Add targeted company accessibility/save regressions when fixing it. The older audit (`docs/tasks/poster-people-design-system-audit.md`), re-audit (`docs/tasks/poster-people-design-system-reaudit.md`) and subsequent task evidence remain historical records; do not erase them or infer a new closure from a documentation edit. Ignored artifacts support local review but are not the sole portable specification.
