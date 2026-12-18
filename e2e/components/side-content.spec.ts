import { expectNoA11yViolations, gotoPage, waitForAnimations } from "@e2e/utils.ts";
import { test, expect, type Locator, type Page } from "@playwright/test";

const longTitle = "Um título longo o bastante para não caber em uma única linha do painel";

test.describe("side content", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/side-content");
  });

  test.describe("usage", () => {
    test("opens from the right, labelled by its title, focused on the first field", async ({
      page,
    }) => {
      const demo = page.getByTestId("demo-filters");
      await page.getByTestId("btn-filters").click();

      const panel = getPanel(page, "side-content-filters");
      await expectOpen(panel, "Filtros");
      await expect(panel).toHaveAttribute("aria-modal", "true");
      await expect(getActions(panel)).toHaveText(["Limpar filtros", "Aplicar"]);
      await expect(panel.getByRole("combobox", { name: "Situação" })).toBeFocused();

      // 400px wide, against the right of the app, below its app bar and over its footer
      await waitForAnimations(page);
      const panelBox = await getBox(panel);
      const demoBox = await getBox(demo);
      const appBarBox = await getBox(demo.locator("header"));
      const footerBox = await getBox(demo.locator("footer"));
      expect(panelBox.width).toBe(400);
      expect(panelBox.x + panelBox.width).toBeCloseTo(demoBox.x + demoBox.width, 0);
      expect(panelBox.y).toBeCloseTo(appBarBox.y + appBarBox.height, 0);
      expect(panelBox.y + panelBox.height).toBeCloseTo(demoBox.y + demoBox.height, 0);
      expect(panelBox.y + panelBox.height).toBeGreaterThan(footerBox.y);
    });

    test("applies the filters and closes, returning the focus to the opener", async ({ page }) => {
      const opener = page.getByTestId("btn-filters");
      const result = page.getByTestId("filters-result");
      await opener.click();

      const panel = getPanel(page, "side-content-filters");
      await panel.getByRole("checkbox", { name: "Somente incompletos" }).check();
      await expect(result).toHaveText("Situação: Ativa · Somente incompletos: não");
      await getAction(panel, "Aplicar").click();

      await expectClosed(panel);
      await expect(opener).toBeFocused();
      await expect(result).toHaveText("Situação: Ativa · Somente incompletos: sim");
    });

    test("clears the filters to their defaults, staying open", async ({ page }) => {
      await page.getByTestId("btn-filters").click();
      const panel = getPanel(page, "side-content-filters");
      const checkbox = panel.getByRole("checkbox", { name: "Somente incompletos" });
      await checkbox.check();
      await getAction(panel, "Aplicar").click();
      await expectClosed(panel);

      await page.getByTestId("btn-filters").click();
      await expect(checkbox).toBeChecked();
      await getAction(panel, "Limpar filtros").click();

      await expect(checkbox).not.toBeChecked();
      await expectOpen(panel, "Filtros");
    });

    test("discards the changes when closed without applying", async ({ page }) => {
      const result = page.getByTestId("filters-result");
      await page.getByTestId("btn-filters").click();
      const panel = getPanel(page, "side-content-filters");
      const checkbox = panel.getByRole("checkbox", { name: "Somente incompletos" });
      await checkbox.check();
      await getClose(panel).click();
      await expectClosed(panel);
      await expect(result).toHaveText("Situação: Ativa · Somente incompletos: não");

      await page.getByTestId("btn-filters").click();

      await expect(checkbox).not.toBeChecked();
    });

    test("closes the field's list on Esc before the side content", async ({ page }) => {
      await page.getByTestId("btn-filters").click();
      const panel = getPanel(page, "side-content-filters");
      const field = panel.getByRole("combobox", { name: "Situação" });
      await expect(field).toBeFocused();
      await field.click();
      await expect(page.getByRole("listbox")).toBeVisible();

      await page.keyboard.press("Escape");
      await expect(page.getByRole("listbox")).toBeHidden();
      await expectOpen(panel, "Filtros");

      await page.keyboard.press("Escape");
      await expectClosed(panel);
      await expect(page.getByTestId("btn-filters")).toBeFocused();
    });

    test("keeps the focus inside while open", async ({ page }) => {
      await page.getByTestId("btn-filters").click();
      const panel = getPanel(page, "side-content-filters");
      await expect(panel.getByRole("combobox", { name: "Situação" })).toBeFocused();

      // Field, its clear button (when filled) and its menu button, checkbox, actions and close
      for (let index = 0; index < 8; index++) {
        await page.keyboard.press("Tab");
        await expect(panel.locator(":focus")).toHaveCount(1);
      }
    });
  });

  test.describe("closing", () => {
    for (const [way, close] of [
      ["Esc", (page: Page) => page.keyboard.press("Escape")],
      [
        "a click outside it",
        // On the scrim, at the top left: the side content covers its middle
        (page: Page) =>
          page
            .getByTestId("demo-closing")
            .locator(".v-navigation-drawer__scrim")
            .click({ position: { x: 5, y: 5 } }),
      ],
      [
        "its close button",
        (page: Page) => getClose(getPanel(page, "side-content-closing")).click(),
      ],
    ] as const) {
      test(`closes by ${way} and returns the focus to the opener`, async ({ page }) => {
        const opener = page.getByTestId("btn-closing");
        const state = page.getByTestId("closing-state");
        await opener.click();

        const panel = getPanel(page, "side-content-closing");
        // Without other focusable elements, the close button gets the focus
        await expect(getClose(panel)).toBeFocused();
        await expect(state).toHaveText("v-model: true");

        await close(page);

        await expectClosed(panel);
        await expect(state).toHaveText("v-model: false");
        await expect(opener).toBeFocused();
      });
    }

    test("closes by its close button from the keyboard", async ({ page }) => {
      const opener = page.getByTestId("btn-closing");
      await opener.click();
      const panel = getPanel(page, "side-content-closing");
      await expect(getClose(panel)).toBeFocused();

      await page.keyboard.press("Enter");

      await expectClosed(panel);
      await expect(opener).toBeFocused();
    });
  });

  test.describe("long content", () => {
    test("scrolls only the content, keeping the title and actions in place", async ({ page }) => {
      await page.getByTestId("btn-long").click();
      const panel = getPanel(page, "side-content-long");
      await expectOpen(panel, "Unidades");
      await expect(panel.getByRole("checkbox", { name: "Unidade 1", exact: true })).toBeFocused();
      await waitForAnimations(page);

      const title = panel.getByText("Unidades", { exact: true });
      const action = getAction(panel, "Fechar");
      const content = panel.locator(".v-card-text");
      const last = page.getByTestId("long-item-30");
      const [titleBox, actionBox] = [await getBox(title), await getBox(action)];
      const panelBox = await getBox(panel);
      expect(titleBox.y).toBeGreaterThanOrEqual(panelBox.y);
      expect(actionBox.y + actionBox.height).toBeLessThanOrEqual(panelBox.y + panelBox.height);
      // The last item is below the content's visible area
      expect((await getBox(last)).y).toBeGreaterThan(
        (await getBox(content)).y + (await getBox(content)).height,
      );

      await content.evaluate((element) => (element.scrollTop = element.scrollHeight));

      const contentBox = await getBox(content);
      const lastBox = await getBox(last);
      expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(contentBox.y + contentBox.height + 1);
      expect(await getBox(title)).toEqual(titleBox);
      expect(await getBox(action)).toEqual(actionBox);
    });
  });

  test.describe("playground", () => {
    test("updates the title and content", async ({ page }) => {
      await page.getByTestId("side-content-playground-title").locator("input").fill("Ordenação");
      await page.getByTestId("side-content-playground-content").locator("input").fill("Por nome");
      await page.getByTestId("side-content-playground-open").click();

      const panel = getPanel(page, "side-content-playground");
      await expectOpen(panel, "Ordenação");
      await expect(panel).toContainText("Por nome");
    });

    test("keeps long titles in a single line", async ({ page }) => {
      await page.getByTestId("side-content-playground-title").locator("input").fill(longTitle);
      await page.getByTestId("side-content-playground-open").click();

      const panel = getPanel(page, "side-content-playground");
      await expectOpen(panel, longTitle);
      const title = panel.getByText(longTitle);
      await expect(title).toHaveCSS("text-overflow", "ellipsis");
      await expect(title).toHaveCSS("white-space", "nowrap");
      await expect(getClose(panel)).toBeInViewport();
    });

    test("hides the actions", async ({ page }) => {
      await page.getByTestId("side-content-playground-actions").locator("input").uncheck();
      await page.getByTestId("side-content-playground-open").click();

      const panel = getPanel(page, "side-content-playground");
      await expect(getClose(panel)).toBeFocused();
      await expect(getActions(panel)).toHaveCount(0);
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations with a side content panel open", async ({ page }) => {
      for (const [testId, panelTestId] of [
        ["btn-filters", "side-content-filters"],
        ["btn-closing", "side-content-closing"],
        ["btn-long", "side-content-long"],
      ] as const) {
        await page.getByTestId(testId).click();
        const panel = getPanel(page, panelTestId);
        await expect(panel.locator(":focus")).toHaveCount(1);

        await expectNoA11yViolations(page);

        await page.keyboard.press("Escape");
        await expectClosed(panel);
      }
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshots", async ({ page }) => {
      // The side content panels take the demos' height, the screen's, so each demo goes to the top,
      // without the docs' header over it
      await page.addStyleTag({ content: ".VPNav, .VPLocalNav { visibility: hidden; }" });
      const filters = page.getByTestId("demo-filters");
      await filters.evaluate((demo) => demo.scrollIntoView());
      await page.getByTestId("btn-filters").click();
      const panel = getPanel(page, "side-content-filters");
      await expect(panel.getByRole("combobox", { name: "Situação" })).toBeFocused();
      await waitForAnimations(page);
      await expect(panel).toMatchAriaSnapshot();
      await expect(filters).toHaveScreenshot();
      await page.keyboard.press("Escape");
      await expectClosed(panel);

      const long = page.getByTestId("demo-long");
      await long.evaluate((demo) => demo.scrollIntoView());
      await page.getByTestId("btn-long").click();
      const units = getPanel(page, "side-content-long");
      await expect(units.getByRole("checkbox", { name: "Unidade 1", exact: true })).toBeFocused();
      await waitForAnimations(page);
      await expect(long).toHaveScreenshot();
    });
  });
});

/**
 * The side content panel with the test id. Not by its role and name: a closed panel stays in the
 * page, out of view and `inert`, so the playground's, titled "Filtros" too, would match.
 */
function getPanel(page: Page, testId: string) {
  return page.getByTestId(testId);
}

/** Checks that the side content is open, in view and reachable. */
async function expectOpen(panel: Locator, name: string) {
  await expect(panel).toHaveRole("dialog");
  await expect(panel).toHaveAccessibleName(name);
  await expect(panel).not.toHaveAttribute("inert");
  await expect(panel).toBeInViewport();
}

/**
 * Checks that the side content is closed: out of view and `inert`, so neither the keyboard nor
 * screen readers reach it.
 */
async function expectClosed(panel: Locator) {
  await expect(panel).toHaveAttribute("inert");
  await expect(panel).not.toBeInViewport();
}

function getClose(panel: Locator) {
  return panel.getByRole("button", { name: "Fechar", exact: true }).first();
}

function getActions(panel: Locator) {
  return panel.locator(".v-card-actions").getByRole("button");
}

function getAction(panel: Locator, name: string) {
  return panel.locator(".v-card-actions").getByRole("button", { name, exact: true });
}

async function getBox(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box!;
}
