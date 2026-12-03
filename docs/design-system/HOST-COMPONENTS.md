# Orbital B.02 — React host component catalog

This is the receiving application's component map, originally recorded on November 2 and adapted to Orbital on November 20, 2026. Use it with the active [Orbital catalog](orbital/styl.html), [integration rules](IMPLEMENTATION.md), [record APIs](RECORDS.md) and [acceptance checklist](VERIFICATION.md). These host components implement user-requested extensions; they do not create a new v1 kit release. [STATUS.md](STATUS.md) separates implementation evidence from unresolved audit findings.

## Choose an existing owner

| Need                                  | Reuse                                                                            | Contract / documentation                                                                                                                                                            |
| ------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base interaction control              | [Button and other primitives](../../src/components/ui/)                          | Base UI behavior and `render` composition; keep one shared control family.                                                                                                          |
| Role listing/card                     | [JobCard](../../src/features/jobs/job-card.tsx)                                  | Actual job/company, shared conditions, noninteractive facts; supply candidate-specific `saved` state to expose the existing save action. Company-page omission is still open NH-04. |
| Amount and agreement basis            | [SalaryFact](../../src/features/jobs/salary-fact.tsx)                            | `job: Job`; amount/currency and supporting contract/kind/period, or explicit absence.                                                                                               |
| Contextual return                     | [BackLink](../../src/components/back-link.tsx)                                   | `to: LinkProps["to"]`, `children: ReactNode`; destination-specific label, shared arrow and feedback. See below.                                                                     |
| Candidate/employer application detail | [ApplicationRecord](../../src/features/prototype/application-record.tsx)         | Shared snapshot/header/history composition; controllers authorize and project history, [contract](RECORDS.md#shared-application-composition).                                       |
| Submitted materials with tabs         | [RecordSheet](../../src/components/record-sheet.tsx)                             | `label`, nonempty `sections`, optional `tools`/`attachment`/`children`/`footer`; [full API](RECORDS.md#recordsheet).                                                                |
| Saved local CV                        | [CvAttachment](../../src/features/prototype/cv-attachment.tsx)                   | Snapshot-safe stack/row, context label and optional native PDF preview; [full API](RECORDS.md#cvattachment).                                                                        |
| Recorded event history                | [ProcessTimeline](../../src/components/process-timeline.tsx)                     | Ordered actual events, dates and optional role-filtered notes; [full API](RECORDS.md#processtimeline).                                                                              |
| Scenario percentage                   | [MatchScore](../../src/features/prototype/match-score.tsx)                       | `score: number` validated by the domain; noninteractive shared color scale, [thresholds](RECORDS.md#matchscore).                                                                    |
| Job context during application        | [ApplicationOfferPreview](../../src/features/jobs/application-offer-preview.tsx) | `job: JobWithCompany`; real company/title/facts/pay/summary plus in-place full description.                                                                                         |
| Mobile filter surface                 | [ResponsivePanel](../../src/components/responsive-panel.tsx)                     | `title`, `description`, `children`, `resultCount`; disclosure above 850px, named Base UI dialog at <=850px. Search remains outside.                                                 |
| Successful submission decoration      | [ConfettiBurst](../../src/components/confetti-burst.tsx)                         | `origin: { x: number; y: number } \| null` in viewport CSS pixels; one decorative burst per mount. See below.                                                                       |

Do not create another job card, score badge, return link or file-row family for a new route. Reuse the composition and document genuinely missing semantics before adding a variant.

## BackLink

```tsx
<BackLink to={`/oferty/${job.slug}`}>Wróć do oferty</BackLink>
<BackLink to="/oferty">Wróć do ofert</BackLink>
```

C13 host treatment: Inter 13px, 12px at <=700px; purple; 17px decorative arrow; 9px gap; 36px minimum height. The shared `.back-link` recipe lives in [orbital.css](../../src/app/orbital.css). Hover uses the shared background/pointer plus a 4px-offset underline; keyboard focus uses the existing anchor focus recipe. Native React Router links preserve copied URLs and Enter activation. Page CSS owns surrounding layout, not independent arrow/link styling. C17 recovery CTAs remain separate controls.

## Score facts and ordinary facts

MatchScore uses the source fact-pill anatomy with dedicated **host** colors: 0–39 red, 40–59 orange, 60–79 yellow, 80–100 vivid green. The exact tokens and contrast evidence are in [RECORDS.md](RECORDS.md#matchscore) and the score task (`docs/tasks/match-score-colors.md`). Salary facts remain plain Inter text. Score colors do not redefine error/success controls or assess arbitrary CVs. Always keep the numerical percentage readable.

## Paired hero actions

Homepage and About hero actions use `.orbital-action-pair` around existing `buttonVariants({ size: "lg" })` links. The layout owns equal widths and heights: two equal columns within 480px, a 12px gap and 28px separation from the preceding paragraph. At 850px and below, stack into one column within the same width limit. Each link has a 56px minimum height, 20px inline/14px block padding, centered wrapping labels and the existing 10px radius, 17px typography, 10px icon gap, variant feedback and focus. Equal grid rows grow together for longer labels. Do not pad labels with spaces or give primary and secondary links different fixed widths.

Other Button sizes remain contextual: xs 32px, sm 40px, default 48px and lg 56px minimum height; matching icon variants are square. Search fields/actions keep their separate 56px desktop/48px mobile rule. Apply equal widths to equivalent paired hero choices through the composition recipe, while navigation, inline links and form actions retain their own content/layout requirements.

## Pointer, hover and focus

[interactions.css](../../src/app/interactions.css) owns feedback for enabled anchors, native buttons, button-role controls and submit/button/reset inputs, including portal consumers. Every enabled action gets a pointer and a visible background/text color change. Disabled/native/Base UI unavailable states are excluded and use an unavailable cursor.

Button variants set `--control-hover-bg`; `--control-hover-text` can preserve selected-state contrast. Primary purple becomes #65358a with white text; quiet controls use the warm surface or category tint; selected navigation preserves readable contrast. Preserve existing outlines, geometry and state semantics. A disclosure `summary` has its own equivalent pointer/hover/focus recipe in the application composition. Noninteractive scores, salary and labels receive no action hover.

Destructive Button actions use white text on `--gui-error`, including confirmation dialogs; the dark `--gui-neutral-10` alias is not an on-error color. Check hover and portal consumers together. The settings import action is a native Button that opens a separate hidden file input through a ref, preserving Enter/Space activation without nesting a file control inside a button-like label. For other non-button `render` consumers, set `nativeButton={false}` when required by Base UI and verify the resulting semantics.

## Application offer preview and form

Owners: [ApplyPage](../../src/features/prototype/workspace.tsx), [ApplicationOfferPreview](../../src/features/jobs/application-offer-preview.tsx), [application.css](../../src/app/application.css). The preview composes CompanyLogo, SalaryFact and JobDescription from the actual published job, without fetching external content. A native disclosure reveals the complete description without navigating, changing consent or resetting the answer.

Wide screens place offer context beside one outlined form sheet. At <=850px context precedes the form. Expanded description disables sticky positioning. The form contains the existing CV row, editable answer, trimmed character count, explicit consent and shared actions; CV is not another nested card. Its context label is “CV z Twojego profilu”. Employer submitted materials instead use the snapshot label and CV-only tab/preview. Preserve explicit draft saving, hidden legacy fields, consent reset after answer edits, validation focus, role gates and immutable submission data.

Offer detail keeps a 10px gap between adjacent Apply/Save React links/buttons. The source `.button + .button` rule cannot apply when the receiving markup has different classes.

## ConfettiBurst

The portal renders 30 deterministic particles in the existing purple/Build/text palette for 850ms. Supply the successful button's `getBoundingClientRect()` center in viewport coordinates. `null` renders nothing. The viewport-clipped, aria-hidden overlay never intercepts input or creates scrollbars; the owner removes it on unmount. Reset to null before starting a later, independently authorized burst; simply moving an existing non-null origin is not a replay API.

The application owns success semantics: run the existing submit operation first, guard against repeats, show “Wysłano!” and disable editing/actions briefly, then redirect after 900ms. One live status region carries draft/success messages; animation is never the only confirmation. Errors, draft saves and existing-record visits do not celebrate. The owner skips decoration and delay with reduced motion; CSS also hides an active burst if that preference changes. Clear the redirect timer when leaving the page. Do not attach this behavior to generic Button clicks, infer persistence success beyond the local operation, or add a remote asset/dependency.

## Style ownership

| Owner                                              | Scope                                                                         |
| -------------------------------------------------- | ----------------------------------------------------------------------------- |
| [tokens.css](../../tokens.css)                     | Source-role aliases plus explicitly documented host score/status colors.      |
| [orbital.css](../../src/app/orbital.css)           | Shared host typography, facts, BackLink and decorative confetti.              |
| [records.css](../../src/app/records.css)           | Record-sheet/timeline/file-row recipes and recruiting geometry.               |
| [application.css](../../src/app/application.css)   | Candidate application layout, disclosure, form spacing and successful button. |
| [interactions.css](../../src/app/interactions.css) | Shared enabled/disabled cursor and hover contract.                            |
| [marketplace.css](../../src/app/marketplace.css)   | React/Base UI source adaptations and offer action separation.                 |

Keep common recipe styling separate from route geometry. Existing code remains subject to review; a component's presence in this catalog does not verify every caller or resolve the open company-page audit.

## OrbitalArt

The shared component accepts `animated?: boolean` and `categories?: readonly string[]`. It uses the supplied static SVG by default; the homepage and listing use scoped inline SVG IDs and the source motion geometry. See IMPLEMENTATION.md for suspension/phase rules. Selected categories keep their full opacity and unselected routes dim. An empty selection shows all routes. The pause toggle retains its accessible Polish name/state. Reference fixtures/controllers stay outside product runtime.

### Employer candidate filters

ApplicationsPage groups the offer selector, text search and sort selector in one labelled surface. The Base UI text field and native selects share 48px height, 10px corners and the Orbital focus ring. The controls stack in the same reading and tab order at widths up to 760px. This layout belongs to the employer candidate list.

### Marketplace category and location controls

The listing's four category buttons expose independent pressed states for Build, Apply and Lead. All offers clears the category selection. Results match any selected category. Keep counts scoped to each category and intersect with other filters. Use comma-separated categories in the hash query and pass the parsed selection to OrbitalArt.

The search fields and submit action share a 56px height, reduced to 48px on mobile, with a 12px gap. Focus outlines surround each complete field and stay clear of adjacent controls. The location field uses a static flex icon beside an appearance-normalized native select and decorative chevron. Its empty option reads “Lokalizacja”. City facets toggle off on a second click.

### Public navigation and search introduction

Shell renders the same header on public pages and every workspace. The left group contains the logo, Offers and About. The right group contains Recruiter panel, Applicant panel and Add offer. Panel links always open the role-scoped persona picker and lead to employer offers or candidate applications. Add offer retains its employer-aware creation destination. Groups share Orbital spacing. At 850px and below, retain the logo and a labeled Menu toggle, with both link groups revealed below on demand. Close on selection; Escape closes and returns focus to the toggle. The workspace context keeps the active person's link and mobile menu toggle. The sidebar stays below the global header in a grid, with sticky inner navigation on desktop.

The listing places “Znajdź ofertę dla siebie” above the search field on the left. Results use a single paginated list without the passive sort label or a view selector. Older map query URLs render that list.

### About DoRoboty.ai

MethodologyPage retains /metodologia as the public About route. Its static atlas hero leads to candidate offer browsing and persona-aware employer publication. Two audience panels explain current product benefits, followed by three category cards linking to filtered offers and a sourced AI assistance section. The former prototype callout and its persona-selection link are removed.

The about-page styles use shared Orbital fonts, paper/surface/divider tokens, purple actions and the immutable static atlas. Audience panels and tool context use 14px outlines. Category cards reuse orbital-route-card and stable Build/Apply/Lead colors. Two-column reading and the audience/category panels stack at narrow widths. Use actual product destinations and describe mutual recruiting progress as an aim.

### Public footer

The shared public footer contains the brand description followed by the copyright line. Its content uses a single column. The former Offers, Methodology, Privacy and Case navigation links are removed. The About page ends after its AI assistance section.
