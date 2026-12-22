import { getClipboardWritePermissions, gotoPage } from "@e2e/utils.ts";
import { icons } from "@/consts/icons.ts";
import { test, expect, type Page } from "@playwright/test";

// The names and SVG paths of the library's map of icons, whose names the page lists in its own copy
const mappedIcons = Object.entries(icons);
const names = mappedIcons.map(([name]) => name);

test.describe("icons", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/icons");
  });

  test.describe("list", () => {
    test("lists exactly the icons of the library, in order, with the name below the button that copies it", async ({
      page,
    }) => {
      const items = getItems(page);

      await expect(items).toHaveCount(names.length);
      await expect(items.locator("code")).toHaveText(names);
      for (const [index, icon] of names.entries()) {
        await expect(items.nth(index).getByRole("button")).toHaveAccessibleName(
          `Copiar o nome ${icon}`,
        );
      }
      await expect(getCount(page)).toHaveText(`${names.length} ícones`);
      await expect(getCount(page)).toHaveAttribute("aria-live", "polite");
    });

    test("draws each icon as an SVG with its path, hidden from screen readers", async ({
      page,
    }) => {
      const items = await getItems(page).all();
      expect(items).toHaveLength(names.length);

      for (const [index, item] of items.entries()) {
        const icon = item.locator(".v-icon");
        const svg = icon.locator("svg");

        await expect(icon).toHaveAttribute("aria-hidden", "true");
        await expect(svg).toBeVisible();
        await expect(svg).toHaveAttribute("aria-hidden", "true");
        await expect(svg.locator("path")).toHaveAttribute("d", mappedIcons[index][1]);
      }
    });

    test("matches the accessible snapshot of the list", async ({ page }) => {
      await expect(getList(page)).toMatchAriaSnapshot();
    });
  });

  test.describe("search", () => {
    test("filters by name, ignoring case and accents", async ({ page }) => {
      await getSearch(page).fill("PILL");
      await expect(getNames(page)).toHaveText(["pill"]);
      await expect(getCount(page)).toHaveText("1 ícone");

      await getSearch(page).fill("Clipboard");
      await expect(getNames(page)).toHaveText(["clipboardText", "clipboardTextAlternative"]);
      await expect(getCount(page)).toHaveText("2 ícones");

      await getSearch(page).fill("flásk");
      await expect(getNames(page)).toHaveText(["flask", "flaskAlternative"]);
    });

    test("ignores spaces around the search", async ({ page }) => {
      await getSearch(page).fill("  hospital  ");

      await expect(getNames(page)).toHaveText(["hospital"]);
    });

    test("tells when no icon is found, and lists every icon again once cleared", async ({
      page,
    }) => {
      await getSearch(page).fill("xyz");

      await expect(getCount(page)).toHaveText("Nenhum ícone encontrado.");
      await expect(getList(page)).not.toBeAttached();

      await page
        .getByTestId("icons-search")
        .getByRole("button", { name: /limpar/i })
        .click();

      await expect(getSearch(page)).toHaveValue("");
      await expect(getItems(page)).toHaveCount(names.length);
      await expect(getCount(page)).toHaveText(`${names.length} ícones`);
    });
  });

  test.describe("copy", () => {
    test.describe("when the browser allows writing to the clipboard", () => {
      test.use({
        permissions: async ({ browserName }, use) => use(getClipboardWritePermissions(browserName)),
      });

      test("copies the name of the clicked icon and confirms it", async ({ page }) => {
        await getCopyButton(page, "homeAlternative").click();

        await expect(getToast(page, "success")).toHaveText(/Nome "homeAlternative" copiado\./);
        await expectCopied(page, "homeAlternative");
      });

      test("copies by keyboard", async ({ page }) => {
        await getCopyButton(page, "pill").focus();
        await page.keyboard.press("Enter");

        await expect(getToast(page, "success")).toHaveText(/Nome "pill" copiado\./);
        await expectCopied(page, "pill");
      });
    });

    test.describe("when the clipboard rejects the copy", () => {
      test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => {
          Object.defineProperty(navigator, "clipboard", {
            value: { writeText: () => Promise.reject(new Error("Write permission denied.")) },
          });
        });
        await page.reload();
      });

      test("asks to select the name instead", async ({ page }) => {
        await getCopyButton(page, "home").click();

        await expect(getToast(page, "error")).toHaveText(
          /Não foi possível copiar\. Selecione o nome "home" abaixo do ícone\./,
        );
      });
    });

    test.describe("when the browser has no clipboard", () => {
      test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => {
          Object.defineProperty(navigator, "clipboard", { value: undefined });
        });
        await page.reload();
      });

      test("asks to select the name instead", async ({ page }) => {
        await getCopyButton(page, "cog").click();

        await expect(getToast(page, "error")).toHaveText(
          /Não foi possível copiar\. Selecione o nome "cog" abaixo do ícone\./,
        );
      });
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await page.evaluate(() => document.fonts.ready);
      // Chromium lays out the icons' names in one monospace font and switches to another, a pixel
      // shorter, on the first full-page capture. Without this capture, the first one of the check
      // never matches the baseline, and the retries until the page is stable exceed the timeout
      // when the browsers run in parallel
      await page.screenshot({ fullPage: true });
      await expect(page).toHaveScreenshot({ fullPage: true });
    });
  });
});

function getSearch(page: Page) {
  return page.getByRole("textbox", { name: "Buscar ícone" });
}

function getCount(page: Page) {
  return page.getByTestId("icons-count");
}

function getList(page: Page) {
  return page.getByTestId("icons-list");
}

function getItems(page: Page) {
  return getList(page).getByRole("listitem");
}

function getNames(page: Page) {
  return getItems(page).locator("code");
}

function getCopyButton(page: Page, icon: string) {
  return page.getByRole("button", { name: `Copiar o nome ${icon}`, exact: true });
}

/** The toast of the given color, which also holds its close button */
function getToast(page: Page, color: "success" | "error") {
  return page.locator(`.v-overlay-container .v-snackbar__wrapper.bg-${color}`);
}

/**
 * Pastes the clipboard into the search with the keyboard and expects the copied name there. WebKit
 * rejects reading the clipboard from the page (`navigator.clipboard.readText()`), even with the
 * `clipboard-read` permission.
 */
async function expectCopied(page: Page, name: string) {
  const search = getSearch(page);
  await search.focus();
  await search.press("ControlOrMeta+V");
  await expect(search).toHaveValue(name);
}
