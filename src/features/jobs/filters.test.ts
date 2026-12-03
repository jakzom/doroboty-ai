import { describe, expect, it } from "vitest";
import { filterJobs, hasIndexableFilters, parseJobFilters } from "@/features/jobs/filters";
import { initialState, publishedJobs } from "@/features/prototype/model";
const joinJobsWithCompanies = () => publishedJobs(initialState());

describe("job filters", () => {
  it("accepts controlled filter values", () => {
    expect(
      parseJobFilters({ category: "build", remote: "remote", page: "2", query: "engineer" }),
    ).toEqual({ category: ["build"], remote: "remote", page: 2, query: "engineer" });
  });

  it("accepts empty values emitted by the native GET form", () => {
    expect(
      parseJobFilters({
        query: "",
        category: "lead",
        function: "",
        remote: "",
        seniority: "",
        contract: "",
      }),
    ).toMatchObject({ category: ["lead"], page: 1 });
  });

  it("falls back safely when controlled values are invalid", () => {
    expect(parseJobFilters({ category: "everything", page: "-1" })).toEqual({ page: 1 });
    expect(parseJobFilters({ category: "build,everything" })).toEqual({ page: 1 });
  });

  it("normalizes multiple categories and matches any selected category within other filters", () => {
    const filters = parseJobFilters({ category: "apply,build,apply", remote: "remote" });
    expect(filters).toEqual({ category: ["build", "apply"], remote: "remote", page: 1 });
    expect(parseJobFilters({ category: ["lead", "build"] }).category).toEqual(["build", "lead"]);
    const items = joinJobsWithCompanies();
    expect(filterJobs(items, filters)).toEqual(
      items.filter(
        (job) => ["build", "apply"].includes(job.category) && job.remoteStatus === "remote",
      ),
    );
    expect(filterJobs(items, { page: 1, category: ["build", "apply", "lead"] })).toEqual(items);
  });

  it("keeps filters for invalid page values and allows clamping large valid pages", () => {
    expect(parseJobFilters({ category: "build", page: "999" })).toMatchObject({
      category: ["build"],
      page: 999,
    });
    for (const page of ["0", "-1", "1.5", "NaN", "Infinity", "999999999999999999999"])
      expect(parseJobFilters({ category: "build", page })).toMatchObject({
        category: ["build"],
        page: 1,
      });
  });

  it("filters deterministic jobs by taxonomy and text", () => {
    const items = joinJobsWithCompanies();
    expect(filterJobs(items, { category: ["build"], page: 1 })).toHaveLength(2);
    expect(filterJobs(items, { query: "northstar", page: 1 }).map((job) => job.slug)).toEqual([
      "staff-ai-engineer",
      "growth-lead-ai-products",
    ]);
  });

  it("marks filtered combinations as non-indexable", () => {
    expect(hasIndexableFilters({ page: 1 })).toBe(false);
    expect(hasIndexableFilters({ category: [], page: 1 })).toBe(false);
    expect(hasIndexableFilters({ function: "product", page: 1 })).toBe(true);
  });
});
