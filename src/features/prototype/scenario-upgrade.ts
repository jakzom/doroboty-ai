import originalPeople from "./data/people.json" with { type: "json" };
import originalMarketplace from "./data/marketplace.json" with { type: "json" };
import { hasPreparedI02Review, i02Example, isI02Application } from "./i02-example";
import type { Application, State } from "./model";

/** Canonical Product Manager example with the immutable persona CV snapshot. */
export function legacyExample(): Application {
  const person = originalPeople.find((item) => item.id === "candidate-marek")!;
  const job = originalMarketplace.jobs[0];
  return {
    id: "application-example",
    candidateId: person.id,
    jobId: job.id,
    companyId: job.companyId,
    jobTitle: job.title,
    candidateName: person.name,
    cv: person.cv,
    answer:
      "Pracowałem nad automatyzacją obsługi zgłoszeń. Poprowadziłem badania z użytkownikami i wdrożenie, które skróciło czas odpowiedzi o 25%. Chętnie opowiem o decyzjach i ograniczeniach tego projektu.",
    sourceNotes: "",
    generatedAnswer: "",
    score: person.exampleScore,
    summary: person.exampleSummary,
    stage: "submitted",
    events: [{ stage: "submitted", at: "2026-11-02T09:00:00.000Z", note: "" }],
  };
}

/** Historical hand-written review fixture, retained for saved scenarios. */
export function preparedExample(): Application {
  const { job, application } = i02Example;
  return {
    id: application.id,
    candidateId: application.candidateId,
    companyId: job.companyId,
    jobId: job.id,
    jobTitle: job.title,
    candidateName: application.candidateName,
    cv: application.cv,
    answer: application.answer,
    sourceNotes: "",
    generatedAnswer: "",
    score: legacyExample().score,
    summary: application.summary,
    stage: "submitted",
    events: [{ stage: "submitted", at: application.submittedAt, note: "" }],
  };
}

/** Replace only the unused automation seed; human work and new submissions survive. */
export function upgradePreparedScenario(state: State): State {
  const prepared = state.applications.find(isI02Application);
  if (!prepared) return state;
  const canonical = legacyExample();
  const expected = preparedExample();
  const normalized = { ...prepared };
  if (hasPreparedI02Review(prepared)) {
    if (normalized.score === 0) normalized.score = canonical.score;
    if (
      normalized.summary === "Fikcyjny przykład aplikacji dotyczącej automatyzacji obsługi klienta."
    )
      normalized.summary = expected.summary;
  }
  const untouched =
    state.jobs.some((job) => job.id === canonical.jobId && job.companyId === canonical.companyId) &&
    prepared.profileHeadline === undefined &&
    !state.recruiterNotes.some((note) => note.applicationId === prepared.id) &&
    prepared.experienceAnalysis?.status !== "ready" &&
    prepared.experienceAnalysis?.status !== "pending" &&
    Object.entries(expected).every(
      ([key, value]) =>
        JSON.stringify(normalized[key as keyof Application]) === JSON.stringify(value),
    );
  if (untouched) {
    state.applications = state.applications.filter((item) => item.id !== prepared.id);
    if (
      !state.applications.some(
        (item) =>
          item.id === canonical.id ||
          (item.candidateId === canonical.candidateId && item.jobId === canonical.jobId),
      )
    )
      state.applications.unshift(canonical);
  }
  return state;
}
