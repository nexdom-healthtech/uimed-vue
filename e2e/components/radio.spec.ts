import { test, expect, type Locator, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage } from "@e2e/utils.ts";

test.describe("radio", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/radio");
  });

  test.describe("basic demo", () => {
    test("selects a single option at a time", async ({ page }) => {
      const value = page.getByTestId("radio-demo-basic-value");
      await expect(value).toHaveText("undefined");

      await getOption(page, "radio-demo-basic", "Física").check();
      await expect(value).toHaveText("F");

      await page.getByTestId("radio-demo-basic").getByText("Jurídica").click();
      await expect(value).toHaveText("J");
      await expect(getOption(page, "radio-demo-basic", "Física")).not.toBeChecked();
      await expect(getOption(page, "radio-demo-basic", "Jurídica")).toBeChecked();
    });

    test("selects the options with the arrow keys, showing the focus", async ({ page }) => {
      const first = getOption(page, "radio-demo-basic", "Física");
      const second = getOption(page, "radio-demo-basic", "Jurídica");
      await first.focus();
      await page.keyboard.press("Space");
      await expect(first).toBeChecked();
      await expect.poll(() => getHighlightOpacity(first)).toBeGreaterThan(0);

      // WebKit doesn't apply `:focus-visible` to a radio focused with the arrows, so there only the
      // selection, which follows the focus, shows where it is
      await page.keyboard.press("ArrowRight");
      await expect(second).toBeFocused();
      await expect(second).toBeChecked();
      await expect.poll(() => getHighlightOpacity(first)).toBe(0);

      await page.keyboard.press("ArrowLeft");
      await expect(first).toBeFocused();
      await expect(first).toBeChecked();
    });

    test("matches the accessible snapshot", async ({ page }) => {
      await expect(page.getByTestId("demo-basic")).toMatchAriaSnapshot();
    });
  });

  test("keeps the type of the value in the boolean demo", async ({ page }) => {
    const value = page.getByTestId("radio-demo-boolean-value");
    await expect(value).toHaveText("true");

    await getOption(page, "radio-demo-boolean", "Não").check();

    await expect(value).toHaveText("false");
    await expect(getOption(page, "radio-demo-boolean", "Não")).toBeChecked();
  });

  test("displays the options in a row by default and in a column when vertical", async ({
    page,
  }) => {
    const [first, second] = await getPositions(page, "radio-demo-basic");
    expect(second.y).toBe(first.y);
    expect(second.x).toBeGreaterThan(first.x);

    const [top, bottom] = await getPositions(page, "radio-demo-vertical");
    expect(bottom.x).toBe(top.x);
    expect(bottom.y).toBeGreaterThan(top.y);
  });

  test("disables the whole field or a single option", async ({ page }) => {
    await expect(getOption(page, "radio-demo-disabled", "Física")).toBeDisabled();
    await expect(getOption(page, "radio-demo-disabled", "Jurídica")).toBeDisabled();

    await expect(getOption(page, "radio-demo-disabled-item", "Física")).toBeEnabled();
    await expect(getOption(page, "radio-demo-disabled-item", "Jurídica")).toBeDisabled();
  });

  test("blocks the form until an option is selected", async ({ page }) => {
    const field = page.getByTestId("radio-demo-required");
    const submit = page.getByTestId("radio-demo-required-submit");
    const submits = page.getByTestId("radio-demo-required-submits");

    await submit.click();
    await expect(field).toContainText("Campo obrigatório");
    await expect(submits).toHaveText("0 envio(s)");

    await getOption(page, "radio-demo-required", "Exame").check();
    await expect(field).not.toContainText("Campo obrigatório");
    await submit.click();
    await expect(submits).toHaveText("1 envio(s)");
  });

  test.describe("playground", () => {
    test("updates the label", async ({ page }) => {
      await page.getByTestId("radio-playground-label").locator("input").fill("Categoria");

      await expect(page.getByRole("radiogroup", { name: "Categoria" })).toBeVisible();
    });

    test("stacks, requires and disables the options", async ({ page }) => {
      await page.getByTestId("radio-playground-vertical").locator("input").click();
      const [top, bottom] = await getPositions(page, "radio-preview");
      expect(bottom.y).toBeGreaterThan(top.y);

      await page.getByTestId("radio-playground-required").locator("input").click();
      await expect(page.getByTestId("radio-preview").getByRole("radiogroup")).toHaveAttribute(
        "aria-required",
        "true",
      );

      await page.getByTestId("radio-playground-disabled").locator("input").click();
      await expect(getOption(page, "radio-preview", "Física")).toBeDisabled();
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await expect(page).toHaveScreenshot({ fullPage: true });
    });
  });
});

function getOption(page: Page, testId: string, name: string) {
  return page.getByTestId(testId).getByRole("radio", { name, exact: true });
}

/** Opacity of the circle drawn behind an option's mark while it has the focus or the mouse */
function getHighlightOpacity(option: Locator) {
  return option.evaluate((element) =>
    Number(getComputedStyle(element.parentElement!, "::before").opacity),
  );
}

/** Positions of the first two options of a field */
async function getPositions(page: Page, testId: string) {
  const options = page.getByTestId(testId).getByRole("radio");

  return Promise.all(
    [options.nth(0), options.nth(1)].map((option) =>
      option.evaluate((element) => {
        const { x, y } = element.getBoundingClientRect();
        return { x, y };
      }),
    ),
  );
}
