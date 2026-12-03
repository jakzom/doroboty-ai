import type { Page } from "@playwright/test";
import { initialState } from "../fixtures/legacy-scenario";
import { seedRaw } from "./persistence";

export async function useLegacyScenario(page: Page) {
  await page.goto("/");
  await seedRaw(page, JSON.stringify(initialState()));
  await page.reload();
}
