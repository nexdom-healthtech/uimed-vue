import { test, expect, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage, selectOption } from "@e2e/utils.ts";

const colors = [
  ["positive", "status"],
  ["informative", "status"],
  ["caution", "status"],
  ["danger", "alert"],
] as const;

test.describe("alert", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/alert");
  });

  test.describe("demos", () => {
    test("wraps a long message and fills the content's width", async ({ page }) => {
      const alert = page.getByTestId("demo-alert-message");
      const content = alert.locator(".v-alert__content");
      const lineHeight = await content.evaluate((element) =>
        parseFloat(getComputedStyle(element).lineHeight),
      );
      await page.setViewportSize({ width: 800, height: 720 });

      const contentBox = await content.boundingBox();
      expect(contentBox!.height).toBeGreaterThan(lineHeight * 1.5);
      const [alertWidth, demoWidth] = await alert.evaluate((element) => [
        element.getBoundingClientRect().width,
        element.parentElement!.clientWidth -
          parseFloat(getComputedStyle(element.parentElement!).paddingLeft) -
          parseFloat(getComputedStyle(element.parentElement!).paddingRight),
      ]);
      expect(alertWidth).toBeCloseTo(demoWidth, 0);
    });

    for (const [color, role] of colors) {
      test(`announces the ${color} alert as ${role}, with an icon and its text`, async ({
        page,
      }) => {
        const alert = page.getByTestId(`demo-alert-${color}`);

        await expect(alert).toHaveAttribute("role", role);
        await expect(alert.locator(".v-alert__prepend svg")).toBeVisible();
        await expect(alert).toHaveText(/\S/);
      });
    }

    test("matches the accessible snapshot of the colors", async ({ page }) => {
      await expect(page.locator(".vp-doc .demo").nth(1)).toMatchAriaSnapshot();
    });

    test("stays while the condition exists and leaves once it's resolved", async ({ page }) => {
      const alert = page.getByTestId("demo-alert-conditional");
      const checkbox = page
        .getByTestId("demo-alert-conditional-checkbox")
        .getByRole("checkbox", { name: "Campinas" });
      await expect(alert).toBeVisible();
      await expect(alert).toHaveAttribute("role", "alert");

      await checkbox.click();
      await expect(alert).toHaveCount(0);

      await checkbox.click();
      await expect(alert).toBeVisible();
    });
  });

  test.describe("playground", () => {
    test("updates the message when playground-message changes", async ({ page }) => {
      await page.getByTestId("alert-playground-message").locator("input").fill("Nova mensagem.");

      await expect(getPreview(page)).toHaveText("Nova mensagem.");
    });

    test("updates the color and role when playground-color changes", async ({ page }) => {
      const preview = getPreview(page);
      await expect(preview).toHaveClass(/bg-info/);
      await expect(preview).toHaveAttribute("role", "status");

      await selectOption(page, "alert-playground-color", "danger");
      await expect(preview).toHaveClass(/bg-error/);
      await expect(preview).toHaveAttribute("role", "alert");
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

function getPreview(page: Page) {
  return page.getByTestId("alert-preview");
}
