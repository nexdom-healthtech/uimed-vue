import { test, expect, type Locator, type Page } from "@playwright/test";
import { expectLoadingAnnouncement, expectNoA11yViolations, gotoPage } from "@e2e/utils.ts";

const url = "guide/components/diagram";
const label = "Localização de Florianópolis";

test.describe("diagram", () => {
  test.describe("demos", () => {
    test.beforeEach(async ({ page }) => {
      await gotoPage(page, url);
      await expect(getDrawing(getHierarchy(page))).toBeVisible();
      await expect(getDrawing(getUpdate(page))).toBeVisible();
    });

    test("draws a card for each item, linked to its parents", async ({ page }) => {
      const drawing = getDrawing(getHierarchy(page));

      await expect(drawing.locator(".node")).toHaveCount(5);
      await expect(drawing.locator(".edgePaths path")).toHaveCount(4);
      await expect(drawing.locator(".node").first()).toHaveText("BrasilPaís");
    });

    test("highlights only the selected item with the primary color", async ({ page }) => {
      const cards = getDrawing(getHierarchy(page)).locator(".node rect");

      await expect(cards.last()).toHaveCSS("stroke", "rgb(7, 77, 49)");
      await expect(cards.last()).toHaveCSS("stroke-width", "3px");
      await expect(cards.first()).not.toHaveCSS("stroke", "rgb(7, 77, 49)");
    });

    test("describes the items in a list for assistive technologies", async ({ page }) => {
      await expect(getHierarchy(page)).toMatchAriaSnapshot({ name: "hierarchy.aria.yml" });
      await expect(getHierarchy(page).getByRole("img")).toHaveCount(0);
    });

    test("shrinks to fit a narrow screen, without scrolling or taking the focus", async ({
      page,
    }) => {
      const sheet = getHierarchy(page);
      const naturalWidth = (await getDrawing(sheet).boundingBox())!.width;

      await page.setViewportSize({ width: 320, height: 720 });

      await expect
        .poll(async () => (await getDrawing(sheet).boundingBox())!.width)
        .toBeLessThan(naturalWidth);
      const { drawing, available, overflow } = await sheet.evaluate((element) => ({
        drawing: element.querySelector("svg")!.getBoundingClientRect().width,
        available: element.getBoundingClientRect().width,
        overflow: element.scrollWidth - element.clientWidth,
      }));
      expect(drawing).toBeLessThanOrEqual(available);
      expect(overflow).toBe(0);
      await expect(sheet.locator("[tabindex]")).toHaveCount(0);
    });

    test("keeps only the background without items, and draws them when they're back", async ({
      page,
    }) => {
      const sheet = getUpdate(page);
      const toggle = page.getByTestId("demo-diagram-toggle");

      await toggle.click();
      await expect(getDrawing(sheet)).toHaveCount(0);
      await expect(sheet.getByRole("list")).toHaveCount(0);
      expect((await sheet.boundingBox())!.height).toBe(100);

      await toggle.click();
      await expect(getDrawing(sheet).locator(".node")).toHaveCount(2);
    });
  });

  test.describe("loading", () => {
    test("announces the loading in the served page", async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
      const page = await context.newPage();
      await page.goto(url);

      await expectLoadingAnnouncement(page.locator(".demo .v-skeleton-loader"), 2);
      await expect(getHierarchy(page).getByRole("list", { name: label })).toBeAttached();
      await context.close();
    });

    test("shows the list in place of the diagram when it can't be loaded", async ({ page }) => {
      await blockMermaid(page);
      await gotoPage(page, url);

      const list = getHierarchy(page).getByRole("list", { name: label });
      await expect(getHierarchy(page).locator(".d-sr-only")).toHaveCount(0);
      await expect(list.getByRole("listitem")).toHaveCount(5);
      await expect(getDrawing(getHierarchy(page))).toHaveCount(0);
      await expect(getHierarchy(page).locator(".v-skeleton-loader")).toHaveCount(0);
      await expect(getHierarchy(page)).toHaveScreenshot("failure.png");
      await expectNoA11yViolations(page);
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await gotoPage(page, url);
      await expect(getDrawing(getHierarchy(page))).toBeVisible();
      await expect(getDrawing(getUpdate(page))).toBeVisible();
      await expectNoA11yViolations(page);

      await page.getByTestId("demo-diagram-toggle").click();
      await expect(getDrawing(getUpdate(page))).toHaveCount(0);
      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await gotoPage(page, url);
      await expect(getDrawing(getHierarchy(page))).toBeVisible();
      await expect(getDrawing(getUpdate(page))).toBeVisible();

      await expect(page).toHaveScreenshot({ fullPage: true });
    });
  });
});

function getHierarchy(page: Page) {
  return page.getByTestId("demo-diagram-hierarchy");
}

function getUpdate(page: Page) {
  return page.getByTestId("demo-diagram-update");
}

function getDrawing(diagram: Locator) {
  return diagram.locator("svg.mermaid");
}

/** Fails the requests of the chunks that aren't part of the page, which are Mermaid's */
async function blockMermaid(page: Page) {
  await page.route(/\/chunks\/(?!theme|framework|metadata)[^/]+\.js$/, (route) => route.abort());
}
