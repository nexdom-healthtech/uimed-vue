import { test, expect, type Locator, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage, waitForAnimations } from "@e2e/utils.ts";

const draftDescription = "Salva o rascunho sem enviar a guia";
const docsDescription = "Guia de uso e referência de API da biblioteca";
const settingsDescription = "Preferências do sistema e da sua conta";

test.describe("tip", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/tip");
  });

  test.describe("demos", () => {
    test("shows the tip while the element is hovered", async ({ page }) => {
      const button = page.getByRole("button", { name: "Salvar rascunho" });
      await expect(getTip(page)).toHaveCount(0);

      await button.hover();

      await expect(getTip(page)).toBeVisible();
      await expect(getTip(page)).toHaveText(draftDescription);

      await page.mouse.move(0, 0);

      await expect(getTip(page)).toHaveCount(0);
    });

    test("shows the tip while the element has the keyboard focus", async ({ page }) => {
      await page.getByRole("button", { name: "Salvar rascunho" }).focus();
      await page.keyboard.press("Tab");

      await expect(page.getByRole("link", { name: "Documentação" })).toBeFocused();
      await expect(getTip(page, docsDescription)).toBeVisible();

      await page.keyboard.press("Tab");

      await expect(getTip(page)).toHaveCount(0);
    });

    test("hides the tip on Esc, keeping the focus on the element", async ({ page }) => {
      const button = page.getByRole("button", { name: "Salvar rascunho" });
      await button.focus();
      await button.hover();
      await expect(getTip(page)).toBeVisible();

      await page.keyboard.press("Escape");

      await expect(getTip(page)).toHaveCount(0);
      await expect(button).toBeFocused();
    });

    test("describes the element with the tip's text", async ({ page }) => {
      await expect(
        page.getByRole("button", { name: "Salvar rascunho" }),
      ).toHaveAccessibleDescription(draftDescription);
      await expect(page.getByRole("link", { name: "Documentação" })).toHaveAccessibleDescription(
        docsDescription,
      );
      await expect(page.getByRole("button", { name: "Configurações" })).toHaveAccessibleDescription(
        settingsDescription,
      );
    });

    test("matches the accessible snapshot of the demos", async ({ page }) => {
      await expect(page.getByTestId("demo-description")).toMatchAriaSnapshot();
      await expect(page.getByTestId("demo-icon-button")).toMatchAriaSnapshot();
    });
  });

  test.describe("playground", () => {
    test("updates the tip's text when playground-description changes", async ({ page }) => {
      await page.getByTestId("tip-playground-description").locator("input").fill("Nova dica");

      await page.getByRole("button", { name: "Pré-visualização" }).hover();

      await expect(getTip(page)).toHaveText("Nova dica");
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    // Opened with the keyboard: a hovered tip may close while the check switches color schemes
    test("has no violations with a tip open", async ({ page }) => {
      await page.getByRole("button", { name: "Salvar rascunho" }).focus();
      await page.keyboard.press("Tab");
      await expect(getTip(page, docsDescription)).toBeVisible();

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveScreenshot({ fullPage: true });
    });

    test("matches last screenshot with a tip open", async ({ page }) => {
      await page.getByRole("button", { name: "Configurações" }).hover();
      // The tooltip's role is on a wrapper that covers the page: measure the box with the text
      const tipText = getTip(page).getByText(settingsDescription);
      await expect(tipText).toBeVisible();
      // The tip grows while it opens, and its transition may not have started yet when the
      // animations are read: measure it only once it's at its full size
      await expect(tipText).toHaveCSS("transform", "none");
      await waitForAnimations(page);

      // The tip opens below the demo, outside its box: capture the area that covers both
      await expect(page).toHaveScreenshot({
        clip: await getUnionBox(page.getByTestId("demo-icon-button"), tipText),
      });
    });
  });
});

/**
 * Open tips, or the one with the given text. Tips render outside the demos, in the page's overlay
 * container, and only while open (or closing).
 */
function getTip(page: Page, text?: string) {
  const tips = page.getByRole("tooltip");
  return text ? tips.filter({ hasText: text }) : tips;
}

/** Smallest box that covers both elements, in the page's coordinates. */
async function getUnionBox(first: Locator, second: Locator) {
  const [a, b] = await Promise.all([first.boundingBox(), second.boundingBox()]);
  if (!a || !b) throw new Error("Both elements must be visible");
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.max(a.x + a.width, b.x + b.width) - x,
    height: Math.max(a.y + a.height, b.y + b.height) - y,
  };
}
