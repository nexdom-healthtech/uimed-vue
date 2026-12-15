import { test, expect, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage, selectOption } from "@e2e/utils.ts";

const filters = ["Ativos", "Cardiologia", "Unidade Centro", "2026"];

test.describe("chips", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/chips");
  });

  test.describe("basic demo", () => {
    test("renders the chips as a list without tab stops", async ({ page }) => {
      const chips = page.getByTestId("chips-demo-basic");

      await expect(chips.getByRole("listitem")).toHaveText([
        "Ativos",
        "Cardiologia",
        "Unidade Centro",
      ]);
      await expect(chips.locator("button, a, [tabindex]")).toHaveCount(0);
      await expect(chips).toMatchAriaSnapshot();
    });

    test("wraps the chips in lines spaced by 8px", async ({ page }) => {
      const chips = page.getByTestId("chips-demo-basic");

      await expect(chips).toHaveCSS("column-gap", "8px");
      await expect(chips).toHaveCSS("row-gap", "8px");
      await expect(chips).toHaveCSS("flex-wrap", "wrap");
      await expect(chips).toHaveCSS("padding-left", "0px");
      // Displayed as flex boxes instead of list items, the chips show no bullet
      await expect(chips.getByRole("listitem").first()).toHaveCSS("display", "flex");
    });
  });

  test.describe("closable demo", () => {
    test("names each remove button after its chip", async ({ page }) => {
      const chips = getClosableChips(page);

      const buttons = chips.getByRole("button");
      await expect(buttons).toHaveCount(filters.length);
      for (const [index, filter] of filters.entries()) {
        await expect(buttons.nth(index)).toHaveAccessibleName(`Remover ${filter}`);
      }
      await expect(chips).toMatchAriaSnapshot();
    });

    test("removes a chip with the mouse, moving the focus to the next remove button", async ({
      page,
    }) => {
      const chips = getClosableChips(page);

      await chips.getByRole("button", { name: "Remover Cardiologia" }).click();

      await expect(chips.getByRole("listitem")).toHaveText(["Ativos", "Unidade Centro", "2026"]);
      await expect(page.getByTestId("chips-demo-closable-count")).toHaveText(
        "3 filtro(s) aplicado(s)",
      );
      await expect(chips.getByRole("button", { name: "Remover Unidade Centro" })).toBeFocused();
    });

    test("moves the focus to the previous remove button when the last chip is removed", async ({
      page,
    }) => {
      const chips = getClosableChips(page);

      await chips.getByRole("button", { name: "Remover 2026" }).click();

      await expect(chips.getByRole("listitem")).toHaveText([
        "Ativos",
        "Cardiologia",
        "Unidade Centro",
      ]);
      await expect(chips.getByRole("button", { name: "Remover Unidade Centro" })).toBeFocused();
    });

    test("tabs through the remove buttons in order", async ({ page }) => {
      const chips = getClosableChips(page);

      await chips.getByRole("button", { name: "Remover Ativos" }).focus();
      await page.keyboard.press("Tab");

      await expect(chips.getByRole("button", { name: "Remover Cardiologia" })).toBeFocused();
    });

    test("removes every chip with the keyboard, leaving the focus to the page after the last", async ({
      page,
    }) => {
      const chips = getClosableChips(page);
      const count = page.getByTestId("chips-demo-closable-count");

      await chips.getByRole("button", { name: "Remover Ativos" }).focus();
      await page.keyboard.press("Enter");
      await expect(chips.getByRole("button", { name: "Remover Cardiologia" })).toBeFocused();

      await page.keyboard.press("Space");
      await expect(chips.getByRole("button", { name: "Remover Unidade Centro" })).toBeFocused();

      await page.keyboard.press("Enter");
      await expect(chips.getByRole("button", { name: "Remover 2026" })).toBeFocused();
      await expect(count).toHaveText("1 filtro(s) aplicado(s)");

      await page.keyboard.press("Enter");
      await expect(chips.getByRole("listitem")).toHaveCount(0);
      await expect(count).toHaveText("0 filtro(s) aplicado(s)");
      expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    });
  });

  test.describe("playground", () => {
    test("updates the variant and the color of every chip", async ({ page }) => {
      const chips = page.getByTestId("chips-preview").locator(".v-chip");
      await expect(chips.first()).toContainClass("v-chip--variant-flat");
      await expect(chips.first()).toContainClass("bg-primary");

      await selectOption(page, "chips-playground-variant", "secondary");
      await selectOption(page, "chips-playground-color", "danger");

      for (const chip of await chips.all()) {
        await expect(chip).toContainClass("v-chip--variant-outlined");
        await expect(chip).toContainClass("text-error-text");
      }
    });

    test("keeps the chip and the focus while the parent doesn't remove the item", async ({
      page,
    }) => {
      await page.getByTestId("chips-playground-closable").locator("input").click();
      const preview = page.getByTestId("chips-preview");
      const button = preview.getByRole("button", { name: "Remover Cardiologia" });

      await button.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Enter");

      await expect(preview.getByRole("listitem")).toHaveCount(3);
      await expect(button).toBeFocused();
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations with removable outlined chips", async ({ page }) => {
      await page.getByTestId("chips-playground-closable").locator("input").click();
      await selectOption(page, "chips-playground-variant", "secondary");
      await expect(page.getByTestId("chips-preview").getByRole("button")).toHaveCount(3);

      await expectNoA11yViolations(page);
    });

    test("has no violations once a chip is removed", async ({ page }) => {
      await getClosableChips(page).getByRole("button", { name: "Remover Ativos" }).click();
      await expect(getClosableChips(page).getByRole("listitem")).toHaveCount(3);

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await expect(page).toHaveScreenshot({ fullPage: true });
    });

    test("matches last screenshot of the removable chips", async ({ page }) => {
      const demo = page.getByTestId("demo-chips-closable");

      await expect(demo).toHaveScreenshot();
    });
  });
});

function getClosableChips(page: Page) {
  return page.getByTestId("chips-demo-closable");
}
