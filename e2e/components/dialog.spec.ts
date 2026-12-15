import {
  expectNoA11yViolations,
  gotoPage,
  pauseClock,
  selectOption,
  waitForAnimations,
} from "@e2e/utils.ts";
import { test, expect, type Locator, type Page } from "@playwright/test";

const actionDuration = 1500;
const longTitle = "Um título longo o bastante para não caber em uma única linha da janela";

test.describe("dialog", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date() });
    await gotoPage(page, "guide/components/dialog");
  });

  test.describe("usage", () => {
    test("opens labelled by its title, focused on the first action", async ({ page }) => {
      await page.getByTestId("btn-basic").click();

      const dialog = getDialog(page);
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAccessibleName("Consulta agendada");
      await expect(dialog).toHaveAccessibleDescription("");
      await expect(dialog).toContainText("A consulta de Maria da Silva foi agendada");
      await expect(getActions(dialog)).toHaveText(["Fechar"]);
      await expect(getAction(dialog, "Fechar")).toBeFocused();
      await expect(getClose(dialog)).toBeVisible();
      await expect(getClose(dialog)).toBeEnabled();
    });

    test("closes by its action and returns the focus to the opener", async ({ page }) => {
      const opener = page.getByTestId("btn-basic");
      await opener.click();

      const dialog = getDialog(page);
      await getAction(dialog, "Fechar").click();

      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });

    test("closes by its close button and returns the focus to the opener", async ({ page }) => {
      const opener = page.getByTestId("btn-basic");
      await opener.click();

      const dialog = getDialog(page);
      await expect(getAction(dialog, "Fechar")).toBeFocused();
      await getClose(dialog).click();

      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });

    test("closes by its close button from the keyboard", async ({ page }) => {
      const opener = page.getByTestId("btn-basic");
      await opener.click();

      const dialog = getDialog(page);
      await expect(getAction(dialog, "Fechar")).toBeFocused();
      // The close button comes first in the dialog, so the focus wraps around to it
      await page.keyboard.press("Tab");
      await expect(getClose(dialog)).toBeFocused();
      await page.keyboard.press("Enter");

      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });

    test("closes by Esc and returns the focus to the opener", async ({ page }) => {
      const opener = page.getByTestId("btn-basic");
      await opener.click();

      const dialog = getDialog(page);
      await expect(getAction(dialog, "Fechar")).toBeFocused();
      await page.keyboard.press("Escape");

      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });

    test("returns the focus to the opener after a click on its text", async ({ page }) => {
      const opener = page.getByTestId("btn-basic");
      await opener.click();

      const dialog = getDialog(page);
      await expect(getAction(dialog, "Fechar")).toBeFocused();
      await dialog.getByText("A consulta de Maria da Silva").click();
      await expect(getAction(dialog, "Fechar")).not.toBeFocused();
      await page.keyboard.press("Escape");

      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });

    test("closes by a click outside it", async ({ page }) => {
      await page.getByTestId("btn-basic").click();

      const dialog = getDialog(page);
      await expect(getAction(dialog, "Fechar")).toBeFocused();
      await page.mouse.click(5, 5);

      await expect(dialog).toBeHidden();
    });
  });

  test.describe("closing", () => {
    for (const [way, close] of [
      ["Esc", (page: Page) => page.keyboard.press("Escape")],
      [
        "a click outside it",
        async (page: Page) => {
          await page.mouse.click(5, 5);
          // Vuetify closes on a click outside in a timeout, which the paused clock holds
          await page.clock.runFor(1);
        },
      ],
      ["its close button", (page: Page) => getClose(getDialog(page)).click()],
    ] as const) {
      test(`updates v-model only once it finishes leaving, after ${way}`, async ({ page }) => {
        const opener = page.getByTestId("btn-closing");
        const state = page.getByTestId("closing-state");
        await opener.click();

        const dialog = getDialog(page);
        // Without other focusable elements, the close button gets the focus
        await expect(getClose(dialog)).toBeFocused();
        await expect(state).toHaveText("v-model: true");

        // Holds the leave transition, which only ends once the clock resumes
        await pauseClock(page);
        await close(page);
        await expect(opener).toBeFocused();
        await expect(dialog.getByText("Feche esta janela")).toBeVisible();
        await expect(state).toHaveText("v-model: true");

        await page.clock.resume();

        await expect(dialog).toBeHidden();
        await expect(state).toHaveText("v-model: false");
        await expect(opener).toBeFocused();
      });
    }

    test("opens again after it was dismissed", async ({ page }) => {
      const opener = page.getByTestId("btn-closing");
      const state = page.getByTestId("closing-state");
      await opener.click();

      const dialog = getDialog(page);
      await expect(getClose(dialog)).toBeFocused();
      await getClose(dialog).click();
      await expect(dialog).toBeHidden();
      await expect(state).toHaveText("v-model: false");

      // Near the start of the button. In WebKit, sometimes, the button the demo's column stretches
      // shrinks to its content's width between the mousedown and the mouseup, and a click on its
      // center ends outside it, while its computed style doesn't change: it looks like a layout bug
      // of WebKit, which this click only works around
      await opener.click({ position: { x: 20, y: 18 } });

      await expect(dialog).toHaveAccessibleName("Fechando a janela");
      await expect(getClose(dialog)).toBeFocused();
      await expect(state).toHaveText("v-model: true");
    });
  });

  test.describe("forms", () => {
    test("focuses the first field and keeps the focus inside the dialog", async ({ page }) => {
      await page.getByTestId("btn-form").click();

      const dialog = getDialog(page);
      const field = dialog.getByRole("textbox", { name: "Nome" });
      await expect(field).toBeFocused();

      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(dialog.getByRole("button", { name: "Salvar" })).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(getClose(dialog)).toBeFocused();
      await page.keyboard.press("Tab");
      await expect(field).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(getClose(dialog)).toBeFocused();
      await page.keyboard.press("Shift+Tab");
      await expect(dialog.getByRole("button", { name: "Salvar" })).toBeFocused();
    });

    test("submits the form by an action, showing the progress while saving", async ({ page }) => {
      const opener = page.getByTestId("btn-form");
      await opener.click();

      const dialog = getDialog(page);
      const field = dialog.getByRole("textbox", { name: "Nome" });
      const cancel = dialog.getByRole("button", { name: "Cancelar" });
      const save = dialog.getByRole("button", { name: "Salvar" });
      await expect(field).toHaveValue("Maria da Silva");
      // The field is focused once the dialog finishes opening, before the clock pauses its transition
      await expect(field).toBeFocused();
      await field.fill("João Pereira");
      await pauseClock(page);
      await save.click();

      await expect(save.locator(".v-btn__loader")).toBeAttached();
      await expect(cancel).toBeDisabled();
      await expect(getClose(dialog)).toBeDisabled();
      await expect(dialog).toBeVisible();

      await page.clock.fastForward(actionDuration);
      await page.clock.resume();

      await expect(dialog).toBeHidden();
      await expect(page.getByTestId("form-result")).toHaveText("Nome: João Pereira");
      await expect(opener).toBeFocused();
    });

    test("keeps its close button disabled while saving, even when activated by the keyboard", async ({
      page,
    }) => {
      const opener = page.getByTestId("btn-form");
      await opener.click();

      const dialog = getDialog(page);
      const field = dialog.getByRole("textbox", { name: "Nome" });
      const close = getClose(dialog);
      await expect(field).toBeFocused();
      await field.fill("João Pereira");
      await pauseClock(page);
      // Submits the form from the close button, which keeps the focus while the action loads
      await close.focus();
      await dialog
        .getByRole("button", { name: "Salvar" })
        .evaluate((button: HTMLElement) => button.click());
      await expect(close).toBeDisabled();
      await expect(close).toBeFocused();

      await page.keyboard.press("Enter");
      await page.keyboard.press("Space");
      await page.clock.runFor(500);

      await expect(dialog).toHaveClass(/v-overlay--active/);
      await expect(page.getByTestId("form-result")).toHaveText("Nome: Maria da Silva");

      await page.clock.fastForward(actionDuration);
      await page.clock.resume();

      await expect(dialog).toBeHidden();
      await expect(page.getByTestId("form-result")).toHaveText("Nome: João Pereira");
      await expect(opener).toBeFocused();
    });

    test("stays open on Esc and a click outside while saving, and closes once saved", async ({
      page,
    }) => {
      const opener = page.getByTestId("btn-form");
      await opener.click();

      const dialog = getDialog(page);
      const field = dialog.getByRole("textbox", { name: "Nome" });
      // The field is focused once the dialog finishes opening, before the clock pauses its transition
      await expect(field).toBeFocused();
      await field.fill("João Pereira");
      await pauseClock(page);
      const save = dialog.getByRole("button", { name: "Salvar" });
      await save.click();
      await expect(save.locator(".v-btn__loader")).toBeAttached();

      await page.keyboard.press("Escape");
      // A click outside closes the dialog on the next timer, which the paused clock holds
      await page.mouse.click(5, 5);
      await page.clock.runFor(500);

      // The paused clock also holds the leave transition, so check that it didn't start
      await expect(dialog).toHaveClass(/v-overlay--active/);
      await expect(opener).not.toBeFocused();
      await expect(page.getByTestId("form-result")).toHaveText("Nome: Maria da Silva");

      await page.clock.fastForward(actionDuration);
      await page.clock.resume();

      await expect(dialog).toBeHidden();
      await expect(page.getByTestId("form-result")).toHaveText("Nome: João Pereira");
      await expect(opener).toBeFocused();
    });

    test("doesn't submit the form while a field is invalid", async ({ page }) => {
      await page.getByTestId("btn-form").click();

      const dialog = getDialog(page);
      await dialog.getByRole("textbox", { name: "Nome" }).fill("");
      await dialog.getByRole("button", { name: "Salvar" }).click();

      await expect(dialog.getByRole("alert")).toBeVisible();
      await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeEnabled();
      await expect(getClose(dialog)).toBeEnabled();
      await expect(dialog).toBeVisible();
      await expect(page.getByTestId("form-result")).toHaveText("Nome: Maria da Silva");
    });

    test("discards the changes once cancelled", async ({ page }) => {
      const opener = page.getByTestId("btn-form");
      await opener.click();

      const dialog = getDialog(page);
      await dialog.getByRole("textbox", { name: "Nome" }).fill("João Pereira");
      await dialog.getByRole("button", { name: "Cancelar" }).click();
      await expect(dialog).toBeHidden();

      await opener.click();
      await expect(dialog.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria da Silva");
      await expect(page.getByTestId("form-result")).toHaveText("Nome: Maria da Silva");
    });
  });

  test.describe("sizes", () => {
    for (const [size, width] of [
      ["small", 400],
      ["medium", 560],
      ["large", 800],
    ] as const) {
      test(`limits the ${size} dialog to ${width}px`, async ({ page }) => {
        await page.getByTestId(`btn-size-${size}`).click();

        const dialog = getDialog(page);
        await expect(dialog).toHaveAccessibleName(`Tamanho ${size}`);
        // The focus moves into the dialog once it finishes entering, which scales it, but the last
        // frame of the scale may still be on its way
        await expect(getAction(dialog, "Fechar")).toBeFocused();
        await expect.poll(() => getWidth(dialog)).toBe(width);
      });
    }
  });

  test.describe("long content", () => {
    test("scrolls only the content, keeping the title and actions visible", async ({ page }) => {
      await page.getByTestId("btn-long").click();

      const dialog = getDialog(page);
      const title = dialog.getByText("Termos de uso");
      const accept = dialog.getByRole("button", { name: "Aceitar" });
      const lastParagraph = dialog.getByTestId("long-paragraph-20");
      const content = dialog.locator(".v-card-text");
      await expect(title).toBeInViewport();
      await expect(accept).toBeInViewport();
      await expect(lastParagraph).not.toBeInViewport();
      const { scrollHeight, clientHeight } = await content.evaluate((element) => ({
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
      }));
      expect(scrollHeight).toBeGreaterThan(clientHeight);
      expect(await content.evaluate((element) => getComputedStyle(element).overflowY)).toBe("auto");

      await lastParagraph.scrollIntoViewIfNeeded();

      await expect(lastParagraph).toBeInViewport();
      await expect(title).toBeInViewport();
      await expect(accept).toBeInViewport();
      expect(await content.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    });
  });

  test.describe("tabs", () => {
    test("places horizontal tabs between the title and the content, from edge to edge", async ({
      page,
    }) => {
      const dialog = await openTabs(page, "btn-tabs");
      const tabList = dialog.getByRole("tablist");
      const card = await getBox(dialog.locator(".v-card"));
      const tabs = await getBox(tabList);
      const title = await getBox(dialog.locator(".v-card-title"));
      const content = await getBox(dialog.locator(".v-card-text"));

      await expect(dialog).toHaveAccessibleName("Pedido #1024");
      expect(tabs.x).toBe(card.x);
      expect(tabs.width).toBe(card.width);
      expect(tabs.y).toBeGreaterThan(title.y + title.height - 1);
      expect(content.y).toBeGreaterThanOrEqual(tabs.y + tabs.height);
      await expect(page.getByTestId("dialog-tabs-content").getByRole("tabpanel")).toHaveText(
        "3 itens, R$ 450,00 no total.",
      );
    });

    test("switches the content of the horizontal tabs, keeping them in place while it scrolls", async ({
      page,
    }) => {
      const dialog = await openTabs(page, "btn-tabs");
      const history = dialog.getByRole("tab", { name: "Histórico" });
      const content = dialog.locator(".v-card-text");

      await page.keyboard.press("End");
      await page.keyboard.press("Enter");
      await expect(history).toHaveAttribute("aria-selected", "true");
      // The content scrolls once it finishes switching, which moves the entries meanwhile
      await waitForAnimations(page);
      const lastEntry = dialog.getByText("40. Pedido atualizado.");
      await expect(lastEntry).not.toBeInViewport();

      const tabsHeight = (await getBox(dialog.getByRole("tablist"))).height;

      await lastEntry.scrollIntoViewIfNeeded();

      await expect(lastEntry).toBeInViewport();
      await expect(history).toBeInViewport();
      // The long content doesn't squeeze the tabs, nor scroll over them
      expect((await getBox(dialog.getByRole("tablist"))).height).toBe(tabsHeight);
      expect(tabsHeight).toBeGreaterThanOrEqual(48);
      expect((await getBox(content)).y).toBeGreaterThanOrEqual(
        (await getBox(dialog.getByRole("tablist"))).y + tabsHeight,
      );
      await expect(dialog.getByText("Pedido #1024")).toBeInViewport();
      expect(await content.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    });

    test("places vertical tabs at the left edge, beside the content", async ({ page }) => {
      const dialog = await openTabs(page, "btn-tabs-vertical");
      const tabList = dialog.getByRole("tablist");
      const card = await getBox(dialog.locator(".v-card"));
      const tabs = await getBox(tabList);
      const content = await getBox(dialog.locator(".v-card-text"));

      await expect(tabList).toHaveAttribute("aria-orientation", "vertical");
      expect(tabs.x).toBe(card.x);
      expect(content.x).toBeGreaterThanOrEqual(tabs.x + tabs.width);
      expect(content.y).toBe(tabs.y);
    });

    test("switches the content of the vertical tabs, scrolling it beside them", async ({
      page,
    }) => {
      const dialog = await openTabs(page, "btn-tabs-vertical");
      const items = dialog.getByRole("tab", { name: "Itens" });
      const history = dialog.getByRole("tab", { name: "Histórico" });
      const content = dialog.locator(".v-card-text");

      await page.keyboard.press("ArrowUp");
      await expect(history).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(history).toHaveAttribute("aria-selected", "true");
      // The content scrolls once it finishes switching, which moves the entries meanwhile
      await waitForAnimations(page);
      const lastEntry = dialog.getByText("40. Pedido atualizado.");
      await expect(lastEntry).not.toBeInViewport();

      await lastEntry.scrollIntoViewIfNeeded();

      await expect(lastEntry).toBeInViewport();
      await expect(items).toBeInViewport();
      await expect(dialog.getByText("Pedido #1024")).toBeInViewport();
      await expect(getAction(dialog, "Fechar")).toBeInViewport();
      // The content's row scrolls, keeping the tabs at its top
      expect(
        await content.evaluate((element) => element.parentElement?.scrollTop ?? 0),
      ).toBeGreaterThan(0);
    });
  });

  test.describe("confirmations from the dialog", () => {
    test("displays the confirmation over the dialog, handling Esc on top", async ({ page }) => {
      await page.getByTestId("btn-confirm").click();

      const dialog = getDialog(page);
      const remove = dialog.getByRole("button", { name: "Excluir" });
      await remove.click();

      const confirmation = page.getByRole("alertdialog");
      await expect(confirmation).toHaveAccessibleName("Excluir prontuário");
      await expect(confirmation.getByRole("button", { name: "Cancelar" })).toBeFocused();

      await page.keyboard.press("Escape");

      await expect(confirmation).toBeHidden();
      await expect(dialog).toBeVisible();
      await expect(remove).toBeFocused();
      await expect(page.getByTestId("confirm-result")).toHaveText("Prontuário: ativo");
    });

    test("closes only the confirmation on a click outside it", async ({ page }) => {
      await page.getByTestId("btn-confirm").click();

      const dialog = getDialog(page);
      const remove = dialog.getByRole("button", { name: "Excluir" });
      await remove.click();

      const confirmation = page.getByRole("alertdialog");
      await expect(confirmation.getByRole("button", { name: "Cancelar" })).toBeFocused();
      await page.mouse.click(5, 5);

      await expect(confirmation).toBeHidden();
      await expect(dialog).toBeVisible();
      await expect(remove).toBeFocused();

      await remove.click();
      await expect(confirmation.getByRole("button", { name: "Cancelar" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(confirmation).toBeHidden();
      await expect(remove).toBeFocused();
    });

    test("closes the dialog once the confirmed action ends", async ({ page }) => {
      const opener = page.getByTestId("btn-confirm");
      await opener.click();

      const dialog = getDialog(page);
      await dialog.getByRole("button", { name: "Excluir" }).click();

      const confirmation = page.getByRole("alertdialog");
      await confirmation.getByRole("button", { name: "Excluir" }).click();
      await page.clock.fastForward(actionDuration);

      await expect(confirmation).toBeHidden();
      await expect(dialog).toBeHidden();
      await expect(page.getByTestId("confirm-result")).toHaveText("Prontuário: excluído");
      await expect(opener).toBeFocused();
    });
  });

  test.describe("playground", () => {
    test("updates the title and content", async ({ page }) => {
      await page.getByTestId("dialog-playground-title").locator("input").fill("Novo título");
      await page.getByTestId("dialog-playground-content").locator("input").fill("Novo conteúdo");
      await page.getByTestId("dialog-playground-open").click();

      const dialog = getDialog(page);
      await expect(dialog).toHaveAccessibleName("Novo título");
      await expect(dialog).toContainText("Novo conteúdo");
    });

    test("keeps long titles in a single line", async ({ page }) => {
      await page.getByTestId("dialog-playground-title").locator("input").fill(longTitle);
      await selectOption(page, "dialog-playground-size", "small");
      await page.getByTestId("dialog-playground-open").click();

      const dialog = getDialog(page);
      await expect(dialog).toHaveAccessibleName(longTitle);
      const title = dialog.getByText(longTitle);
      await expect(title).toHaveCSS("white-space", "nowrap");
      await expect(title).toHaveCSS("text-overflow", "ellipsis");
      const { scrollWidth, clientWidth } = await title.evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }));
      expect(scrollWidth).toBeGreaterThan(clientWidth);

      // The title ends before the close button, which stays whole inside the card
      const titleBox = await getBox(title);
      const closeBox = await getBox(getClose(dialog));
      const cardBox = await getBox(dialog.locator(".v-card"));
      expect(titleBox.x + titleBox.width).toBeLessThanOrEqual(closeBox.x);
      expect(closeBox.x + closeBox.width).toBeLessThan(cardBox.x + cardBox.width);
    });

    test("updates the size", async ({ page }) => {
      await selectOption(page, "dialog-playground-size", "large");
      await page.getByTestId("dialog-playground-open").click();

      const dialog = getDialog(page);
      await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused();
      await expect.poll(() => getWidth(dialog)).toBe(800);
    });

    test("hides the actions", async ({ page }) => {
      await page.getByTestId("dialog-playground-actions").locator("input").click();
      const opener = page.getByTestId("dialog-playground-open");
      await opener.click();

      const dialog = getDialog(page);
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole("button")).toHaveCount(1);
      await expect(dialog.locator(".v-card-actions")).not.toBeAttached();

      // Without other focusable elements, the close button gets the focus, which still returns
      await expect(getClose(dialog)).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    // One dialog per test, since checking them all in both color schemes takes longer than a test's
    // timeout in WebKit
    for (const [testId, getFocused] of [
      ["btn-basic", (dialog: Locator) => getAction(dialog, "Fechar")],
      ["btn-closing", (dialog: Locator) => getClose(dialog)],
      ["btn-form", (dialog: Locator) => dialog.getByRole("textbox", { name: "Nome" })],
    ] as const) {
      test(`has no violations with the dialog of ${testId} open`, async ({ page }) => {
        await page.getByTestId(testId).click();
        await expect(getFocused(getDialog(page))).toBeFocused();

        await expectNoA11yViolations(page);
      });
    }

    for (const testId of ["btn-tabs", "btn-tabs-vertical"]) {
      test(`has no violations with the dialog of ${testId} open`, async ({ page }) => {
        await openTabs(page, testId);

        await expectNoA11yViolations(page);
      });
    }
  });

  test.describe("UI consistency", () => {
    test("matches last screenshots", async ({ page }) => {
      await page.getByTestId("btn-basic").click();
      const dialog = getDialog(page);
      await expect(getAction(dialog, "Fechar")).toBeFocused();
      await expect(dialog).toMatchAriaSnapshot();
      await expect(page).toHaveScreenshot();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();

      await page.getByTestId("btn-form").click();
      await expect(dialog.getByRole("textbox", { name: "Nome" })).toBeFocused();
      await expect(dialog).toMatchAriaSnapshot();
      await expect(page).toHaveScreenshot();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();

      await page.getByTestId("btn-long").click();
      await expect(dialog.getByRole("button", { name: "Aceitar" })).toBeInViewport();
      await expect(page).toHaveScreenshot();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();

      // A long title is cut before the close button
      await page.getByTestId("dialog-playground-title").locator("input").fill(longTitle);
      await selectOption(page, "dialog-playground-size", "small");
      const open = page.getByTestId("dialog-playground-open");
      // The steps above leave the page at varying scroll positions, so the screenshot's background
      // is fixed by centering the button before the click
      await open.evaluate((element) => element.scrollIntoView({ block: "center" }));
      await open.click();
      await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused();
      await expect(page).toHaveScreenshot();
    });

    test("matches last screenshots with tabs", async ({ page }) => {
      for (const testId of ["btn-tabs", "btn-tabs-vertical"]) {
        const dialog = await openTabs(page, testId);
        await expect(page).toHaveScreenshot();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
      }
    });
  });
});

/**
 * Opens a dialog with tabs, focused on its first tab. The opener is centered so the page behind
 * the dialog is the same on every run, and the mouse leaves it so no tab is hovered.
 */
async function openTabs(page: Page, testId: string) {
  const opener = page.getByTestId(testId);
  await opener.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await opener.click();
  await page.mouse.move(0, 0);
  const dialog = getDialog(page);
  await expect(dialog.getByRole("tab", { name: "Itens" })).toBeFocused();
  await waitForAnimations(page);
  return dialog;
}

function getDialog(page: Page) {
  return page.getByRole("dialog");
}

/** The "Fechar" button at the top right of the dialog, apart from its actions. */
function getClose(dialog: Locator) {
  return dialog.locator(".v-card-title").getByRole("button", { name: "Fechar" });
}

function getActions(dialog: Locator) {
  return dialog.locator(".v-card-actions").getByRole("button");
}

function getAction(dialog: Locator, name: string) {
  return dialog.locator(".v-card-actions").getByRole("button", { name });
}

async function getBox(locator: Locator) {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box ?? { x: 0, y: 0, width: 0, height: 0 };
}

async function getWidth(dialog: Locator) {
  return (await dialog.locator(".v-card").boundingBox())?.width;
}
