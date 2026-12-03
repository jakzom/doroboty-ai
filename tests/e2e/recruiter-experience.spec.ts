import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { initialState } from "../../src/features/prototype/model";
import { legacyExample, preparedExample } from "../../src/features/prototype/scenario-upgrade";
import { preparedScenario } from "../fixtures/legacy-scenario";
import { choose, application } from "./persona";
import { seedRaw, storedScenario } from "./persistence";

test("fresh recruiter flow has one example, visible help and one note for draft and decisions", async ({
  page,
}) => {
  await choose(page, "Karolina Wiśniewska");
  await page.goto("/#/app/kandydaci");
  await expect(page.locator("article.prototype-panel")).toHaveCount(1);
  await expect(page.getByText("Match Score: 72%", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /Marek Nowak/ }).click();
  await expect(page.locator(".record-meta")).toContainText("AI Product Manager");
  const note = page.getByRole("textbox", { name: "Uzasadnienie", exact: true });
  const reviewButton = page.getByRole("button", {
    name: "Przejrzyj doświadczenie z AI",
    exact: true,
  });
  const chatButton = page.getByRole("button", { name: "Zapytaj AI", exact: true });
  await expect(page.getByText("Fikcyjny przykład", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("form", { name: "Notatka rekrutera" })).toHaveCount(1);
  await expect(page.getByRole("textbox")).toHaveCount(1);
  await expect(reviewButton).toHaveAccessibleDescription(
    "Sprawdź, co kandydat zrobił sam i jakie uzyskał efekty.",
  );
  await expect(chatButton).toHaveAccessibleDescription(
    "Dopytaj o szczegóły z CV lub odpowiedzi kandydata.",
  );
  await page.getByRole("tab", { name: "CV", exact: true }).click();
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveAttribute(
    "href",
    /marek-nowak-cv-v1\.pdf$/,
  );
  await expect(reviewButton).toBeVisible();
  await expect(chatButton).toBeVisible();
  await reviewButton.press("Space");
  const collapse = page.getByRole("button", { name: "Zwiń Przegląd doświadczenia" });
  await expect(collapse).toBeFocused();
  await expect(collapse).toHaveAccessibleDescription("Analiza AI na podstawie źródeł");
  await collapse.click();
  await expect(reviewButton).toBeFocused();
  await expect(page.getByRole("tab", { name: "CV", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await reviewButton.click();
  await page.getByRole("tab", { name: "Zapytaj AI" }).click();
  await expect(chatButton).toHaveAttribute("aria-expanded", "true");
  await expect(reviewButton).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");
  await expect(chatButton).toBeFocused();
  await expect(page.getByRole("region", { name: "Czat o aplikacji" })).toBeHidden();
  await chatButton.click();
  await expect(page.getByRole("button", { name: "Zwiń Czat o aplikacji" })).toBeFocused();
  await chatButton.click();
  await expect(chatButton).toHaveAttribute("aria-expanded", "false");
  await note.fill("Sprawdzić pomiar jakości i samodzielne decyzje.");
  await page.getByRole("combobox", { name: "Kolejny krok" }).selectOption("needs_information");
  await page.getByRole("button", { name: "Zapisz notatkę", exact: true }).click();
  await expect(
    page.getByRole("form", { name: "Notatka rekrutera" }).getByRole("status"),
  ).toHaveText("Notatka zapisana.");
  await expect(page.locator(".record-stage")).toHaveText("Aplikacja wysłana");
  await expect(page.locator(".process-timeline li")).toHaveCount(1);
  await page.reload();
  await expect(note).toHaveValue("Sprawdzić pomiar jakości i samodzielne decyzje.");
  await page.getByRole("button", { name: "W przeglądzie", exact: true }).click();
  await expect(page.locator(".record-stage")).toBeFocused();
  await expect(page.locator(".process-timeline")).toContainText("Sprawdzić pomiar jakości");
  await expect(note).toHaveValue("Sprawdzić pomiar jakości i samodzielne decyzje.");
  await reviewButton.press("Enter");
  await expect(page.getByRole("region", { name: "Przegląd doświadczenia" })).toBeVisible();
  await page
    .getByRole("button", { name: "Zwiń Przegląd doświadczenia", exact: true })
    .press("Enter");
  await expect(reviewButton).toBeFocused();
  for (const width of [1280, 1100, 951, 950, 850, 701, 700, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    expect(
      await page.locator(".recruiting-record").evaluate((element) =>
        [...element.querySelectorAll("*")].every((child) => {
          const rect = child.getBoundingClientRect();
          return !rect.width || (rect.left >= -1 && rect.right <= innerWidth + 1);
        }),
      ),
    ).toBe(true);
    if ([1280, 390].includes(width))
      await page.screenshot({
        path: `artifacts/recruiter-experience/${width}-closed.png`,
        fullPage: true,
      });
  }
  expect(
    (await new AxeBuilder({ page }).include(".recruiting-record").analyze()).violations,
  ).toEqual([]);
  await choose(page, "Marek Nowak");
  await page.goto("/#/app/aplikacje/application-example");
  await expect(page.getByText("Match Score: 72%", { exact: true })).toBeVisible();
  await expect(page.getByText("Sprawdzić pomiar jakości", { exact: false })).toHaveCount(0);
  await expect(page.getByRole("form", { name: "Notatka rekrutera" })).toHaveCount(0);
});

test("reset restores only Marek on Product Manager and lets Anna apply again", async ({ page }) => {
  await application(page);
  await page.goto("/#/app/settings");
  await page.getByRole("button", { name: "Resetuj scenariusz", exact: true }).click();
  await page.getByRole("button", { name: "Resetuj", exact: true }).click();
  await choose(page, "Karolina Wiśniewska");
  await page.goto("/#/app/kandydaci");
  await expect(page.locator("article.prototype-panel")).toHaveCount(1);
  await expect(
    page.getByRole("heading", { name: "AI Product Manager (1)", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Marek Nowak", exact: true }).click();
  await page.getByRole("tab", { name: "CV", exact: true }).click();
  await expect(page.getByRole("link", { name: "Pobierz CV (PDF)", exact: true })).toHaveAttribute(
    "href",
    /marek-nowak-cv-v1\.pdf$/,
  );
  await choose(page, "Anna Kowalska");
  await page.goto("/#/aplikuj/ai-product-manager");
  await expect(page.getByRole("heading", { name: "Aplikuj na ofertę", exact: true })).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Dlaczego pasujesz do tej roli?", exact: true }),
  ).toHaveValue("");
});

test("old automation seed upgrades to Product Manager and its detail link redirects", async ({
  page,
}) => {
  await page.goto("/");
  const old = initialState();
  old.applications = [{ ...preparedExample(), score: 0 }];
  old.activePersonId = "employer-brightlabs";
  await seedRaw(page, JSON.stringify(old));
  await page.goto("/#/app/kandydaci/application-i02");
  await page.reload();
  await expect(page).toHaveURL(/\/app\/kandydaci\/application-example$/);
  await expect(page.locator(".record-meta")).toContainText("AI Product Manager");
  await expect(page.getByText("Match Score: 72%", { exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "Kolejny krok" }).selectOption("defer");
  await page
    .getByRole("textbox", { name: "Uzasadnienie", exact: true })
    .fill("Sprawdzić materiały.");
  await page.getByRole("button", { name: "Zapisz notatkę", exact: true }).click();
  await expect.poll(() => storedScenario(page).then((state) => state.applications.length)).toBe(1);
  await page.goto("/#/app/kandydaci");
  await expect(page.locator("article.prototype-panel")).toHaveCount(1);
});

test("recruiter browses separate openings, sorts, searches and returns to the selected opening", async ({
  page,
}) => {
  const state = initialState();
  state.applications = preparedScenario().applications;
  const example = legacyExample();
  const job = state.jobs.find((item) => item.id === example.jobId)!;
  const anna = state.people.find((item) => item.id === "candidate-anna")!;
  const earlier = {
    ...example,
    id: "test-anna-application",
    candidateId: anna.id,
    candidateName: anna.name,
    events: [{ stage: "submitted" as const, at: "2026-10-01T09:00:00.000Z", note: "" }],
  };
  state.applications.push({ ...example, id: "test-marek-application" }, earlier);
  state.activePersonId = "employer-brightlabs";
  await page.goto("/");
  await seedRaw(page, JSON.stringify(state));
  await page.reload();
  await page.goto("/#/app/oferty");
  await page
    .getByRole("article")
    .filter({ has: page.getByRole("link", { name: job.title, exact: true }) })
    .getByRole("link", { name: "Zgłoszenia (2)" })
    .click();
  const offers = page.getByRole("combobox", { name: "Oferta pracy" });
  const order = page.getByRole("combobox", { name: "Sortuj zgłoszenia" });
  await expect(offers).toHaveValue(job.id);
  await expect(page.locator("article.prototype-panel")).toHaveCount(2);
  await expect(page.locator("article.prototype-panel a").first()).toHaveText(example.candidateName);
  await order.selectOption("az");
  await expect(page.locator("article.prototype-panel a").first()).toHaveText(anna.name);
  await page.getByRole("link", { name: anna.name, exact: true }).click();
  await page
    .getByRole("navigation", { name: "Ścieżka nawigacji" })
    .getByRole("link", { name: "Kandydaci", exact: true })
    .click();
  await page.reload();
  await expect(offers).toHaveValue(job.id);
  await expect(order).toHaveValue("az");
  const filters = page.getByRole("group", { name: "Filtry kandydatów" });
  const search = filters.getByRole("textbox", { name: "Wyszukaj" });
  await offers.focus();
  await page.keyboard.press("Tab");
  await expect(search).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(order).toBeFocused();
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 820 });
    const boxes = await Promise.all(
      [offers, search, order].map((control) => control.boundingBox()),
    );
    expect(boxes.every((box) => box?.height === 48)).toBe(true);
    if (width === 1280) expect(boxes.every((box) => box?.y === boxes[0]?.y)).toBe(true);
    else
      expect(boxes.every((box) => box?.width === boxes[0]?.width && box?.x === boxes[0]?.x)).toBe(
        true,
      );
    await filters.screenshot({ path: `artifacts/recruiter-experience/filters-${width}.png` });
  }
  await search.fill("kowalska");
  await expect(page.locator("article.prototype-panel")).toHaveCount(1);
  await search.fill("");
  await offers.selectOption("");
  await expect(page.locator("article.prototype-panel")).toHaveCount(3);
  await expect(page.getByRole("heading", { name: job.title + " (2)" })).toBeVisible();
  const emptyJob = state.jobs.find(
    (item) =>
      item.companyId === job.companyId && !state.applications.some((a) => a.jobId === item.id),
  )!;
  await page.setViewportSize({ width: 320, height: 820 });
  await offers.selectOption(emptyJob.id);
  await expect(page.getByText("Na tę ofertę nie wpłynęły jeszcze zgłoszenia.")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await choose(page, "Tomasz Zieliński");
  await page.goto("/#/app/kandydaci?oferta=" + job.id);
  await expect(offers).toHaveValue("");
  await expect(offers.locator("option", { hasText: job.title })).toHaveCount(0);
  await expect(page.locator("article.prototype-panel")).toHaveCount(0);
});
