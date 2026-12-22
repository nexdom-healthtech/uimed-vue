import { test, expect, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage, selectOption, themeTextRgb } from "@e2e/utils.ts";
import { icons } from "@/consts/icons.ts";

test.describe("icon-button", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/icon-button");
  });

  test.describe("demos", () => {
    test("shows the label as a tip while the button is hovered, without repeating it as a description", async ({
      page,
    }) => {
      const button = page.getByTestId("demo-icon").getByRole("button", { name: "Agenda" });
      await expect(page.getByRole("tooltip")).toHaveCount(0);

      await button.hover();

      await expect(page.getByRole("tooltip")).toBeVisible();
      await expect(page.getByRole("tooltip")).toHaveText("Agenda");
      await expect(button).toHaveAccessibleDescription("");

      await page.mouse.move(0, 0);

      await expect(page.getByRole("tooltip")).toHaveCount(0);
    });

    test("shows the tip while the button has the keyboard focus", async ({ page }) => {
      const demo = page.getByTestId("demo-icon");
      await demo.getByRole("button", { name: "Início" }).focus();
      await page.keyboard.press("Tab");

      await expect(demo.getByRole("button", { name: "Agenda" })).toBeFocused();
      // The previous button's tip may still be leaving
      await expect(page.getByRole("tooltip").filter({ hasText: "Agenda" })).toBeVisible();
    });

    test("exposes each button by its label, with the icon hidden from screen readers", async ({
      page,
    }) => {
      const demo = page.getByTestId("demo-icon");
      const buttons = demo.getByRole("button");

      await expect(buttons).toHaveCount(3);
      for (const [index, name] of ["Início", "Agenda", "Configurações"].entries()) {
        await expect(buttons.nth(index)).toHaveAccessibleName(name);
        await expect(buttons.nth(index)).toHaveAttribute("type", "button");
      }
      await expect(buttons.nth(2).locator(".v-icon path")).toHaveAttribute(
        "d",
        icons.cogAlternative,
      );
      await expect(buttons.nth(2).locator(".v-icon")).toHaveAttribute("aria-hidden", "true");
    });

    test("fills the primary variant and draws only the icon of the secondary one", async ({
      page,
    }) => {
      const buttons = page.getByTestId("demo-variants").getByRole("button");

      await expect(buttons).toHaveCount(3);
      await expect(buttons.nth(0)).toContainClass("v-icon-btn--variant-flat");
      await expect(buttons.nth(0)).toContainClass("bg-primary");
      await expect(buttons.nth(1)).toContainClass("v-icon-btn--variant-text");
      await expect(buttons.nth(1)).toContainClass("text-primary-text");
      await expect(buttons.nth(1)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(buttons.nth(2)).toContainClass("text-error-text");
      await expect(buttons.nth(2)).toHaveCSS("color", themeTextRgb.danger);
    });

    test("applies each color of the palette", async ({ page }) => {
      const buttons = page.getByTestId("demo-colors").getByRole("button");

      await expect(buttons).toHaveCount(7);
      for (const [index, color] of [
        "primary",
        "secondary",
        "tertiary",
        "success",
        "info",
        "warning",
        "error",
      ].entries()) {
        await expect(buttons.nth(index)).toContainClass(`bg-${color}`);
      }
    });

    test("matches the accessible snapshot of the demos", async ({ page }) => {
      await expect(page.getByTestId("demo-icon")).toMatchAriaSnapshot();
      await expect(page.getByTestId("demo-colors")).toMatchAriaSnapshot();
      await expect(page.getByTestId("demo-variants")).toMatchAriaSnapshot();
    });
  });

  test.describe("events demo", () => {
    test("increments the counter on each click", async ({ page }) => {
      const counterText = page.getByTestId("icon-btn-demo-click-count");
      const button = page.getByRole("button", { name: "Adicionar paciente" });

      await expect(counterText).toHaveText("0 paciente(s)");

      await button.click();
      await button.click();

      await expect(counterText).toHaveText("2 paciente(s)");
    });

    test("is activated by the keyboard", async ({ page }) => {
      const counterText = page.getByTestId("icon-btn-demo-click-count");
      const button = page.getByTestId("icon-btn-demo-click");

      await button.focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");

      await expect(button).toBeFocused();
      await expect(counterText).toHaveText("2 paciente(s)");
    });

    test("matches the accessible snapshot of the click demo", async ({ page }) => {
      await expect(page.getByTestId("demo-click-event")).toMatchAriaSnapshot();
    });
  });

  test.describe("playground", () => {
    test("updates the icon when playground-icon changes", async ({ page }) => {
      const iconPath = getPreviewButton(page).locator(".v-icon path");
      await expect(iconPath).toHaveAttribute("d", icons.home);

      await selectOption(page, "icon-btn-playground-icon", "hospital");
      await expect(iconPath).toHaveAttribute("d", icons.hospital);
    });

    test("updates the variant when playground-variant changes", async ({ page }) => {
      const previewButton = getPreviewButton(page);
      await expect(previewButton).toContainClass("v-icon-btn--variant-flat");

      await selectOption(page, "icon-btn-playground-variant", "secondary");
      await expect(previewButton).toContainClass("v-icon-btn--variant-text");
      await expect(previewButton).toContainClass("text-primary-text");
    });

    test("updates the color when playground-color changes", async ({ page }) => {
      const previewButton = getPreviewButton(page);
      await expect(previewButton).toContainClass("bg-primary");

      await selectOption(page, "icon-btn-playground-color", "danger");
      await expect(previewButton).toContainClass("bg-error");
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations with the secondary variant in the playground", async ({ page }) => {
      await selectOption(page, "icon-btn-playground-variant", "secondary");
      await expect(getPreviewButton(page)).toContainClass("v-icon-btn--variant-text");

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot({ fullPage: true });
    });
  });
});

function getPreviewButton(page: Page) {
  return page.getByTestId("icon-btn-preview");
}
