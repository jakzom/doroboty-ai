import { initialState as freshState } from "../../src/features/prototype/model";
import { legacyExample, preparedExample } from "../../src/features/prototype/scenario-upgrade";

/** Explicitly edited historical examples stay available for compatibility journeys. */
export function initialState() {
  const state = freshState();
  const legacy = legacyExample();
  legacy.summary += " Zachowane starsze zgłoszenie.";
  const prepared = preparedExample();
  prepared.summary += " Zachowane objaśnienie przykładu.";
  state.applications = [legacy, prepared];
  return state;
}

export function preparedScenario() {
  const state = initialState();
  state.applications.shift();
  return state;
}
