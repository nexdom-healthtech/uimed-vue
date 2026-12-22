import { getTotalVisiblePages } from "@/composables/pagination/pagination.ts";

describe("getTotalVisiblePages", () => {
  it.each([2, 3, 4, 5])("should show every page button for %i pages", (pageCount) => {
    expect(getTotalVisiblePages(pageCount)).toBe(pageCount);
  });

  it.each([6, 20])("should let the buttons fit the available width for %i pages", (pageCount) => {
    expect(getTotalVisiblePages(pageCount)).toBeUndefined();
  });
});
