import { describe, expect, it } from "vitest";
import { initialState, transition } from "./model";
import { legacyExample, preparedExample } from "./scenario-upgrade";
import { parseState, serializeState } from "./storage";

function oldScenario() {
  const state = initialState();
  state.applications.push({ ...preparedExample(), score: 0 });
  return state;
}

describe("prepared scenario upgrade", () => {
  it("starts and resets with Marek on Product Manager and the matching PDF CV snapshot", () => {
    const state = initialState();
    expect(state.applications).toEqual([legacyExample()]);
    expect(state.applications[0].jobTitle).toBe("AI Product Manager");
    expect(state.applications[0].cv).toBe(
      state.people.find((person) => person.id === "candidate-marek")?.cv,
    );
    expect(state.applications[0].score).toBe(72);
  });

  it("retires only the untouched automation example and keeps Product Manager idempotently", () => {
    const state = oldScenario();
    const upgraded = parseState(serializeState(state));
    expect(upgraded.applications).toEqual([legacyExample()]);
    expect(parseState(serializeState(upgraded))).toEqual(upgraded);
    expect(state.applications).toHaveLength(2);
    state.applications.shift();
    expect(parseState(serializeState(state)).applications).toEqual([legacyExample()]);
  });

  it("preserves notes, progress, custom snapshots and saved analyses", () => {
    for (const change of [
      "note",
      "stage",
      "answer",
      "cv",
      "score",
      "analysis",
      "pending",
      "summary",
    ] as const) {
      let state = oldScenario();
      const prepared = state.applications[1];
      if (change === "note") {
        state = transition(
          { ...state, activePersonId: "employer-brightlabs" },
          {
            type: "save_recruiter_note",
            applicationId: prepared.id,
            value: { step: "defer", rationale: "Zachować moje ustalenia." },
          },
        );
      } else if (change === "stage") {
        state = transition(
          { ...state, activePersonId: "employer-brightlabs" },
          { type: "stage", applicationId: prepared.id, stage: "reviewed", note: "Moja decyzja." },
        );
      } else if (change === "score") prepared.score = 35;
      else if (change === "analysis")
        prepared.experienceAnalysis = {
          status: "ready",
          result: {
            contribution: { claims: [], unknown: "Brak opisu wkładu." },
            practice: { claims: [], unknown: "Brak opisu użycia." },
            impact: { claims: [], unknown: "Brak pomiaru." },
          },
        };
      else if (change === "pending") prepared.experienceAnalysis = { status: "pending" };
      else prepared[change] += " Własne zmiany.";
      const restored = parseState(serializeState(state));
      expect(restored.applications, change).toEqual(state.applications);
      expect(restored.recruiterNotes).toEqual(state.recruiterNotes);
    }
  });

  it("keeps canonical-only saves and an existing real Product Manager submission", () => {
    const canonical = initialState();
    expect(parseState(serializeState(canonical))).toEqual(canonical);
    const custom = oldScenario();
    custom.applications[0].id = "real-marek-submission";
    custom.applications[0].answer += " Własna odpowiedź.";
    expect(parseState(serializeState(custom)).applications).toEqual([custom.applications[0]]);
    const reduced = oldScenario();
    reduced.applications.shift();
    reduced.jobs = reduced.jobs.filter((job) => job.id !== legacyExample().jobId);
    expect(parseState(serializeState(reduced))).toEqual(reduced);
  });
});
