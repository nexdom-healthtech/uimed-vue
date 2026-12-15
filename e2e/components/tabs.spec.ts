import { test, expect, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage, waitForAnimations } from "@e2e/utils.ts";

test.describe("tabs", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/tabs");
  });

  test.describe("demos", () => {
    test("selects the first tab and shows its content when the v-model is empty", async ({
      page,
    }) => {
      const tabs = page.getByTestId("demo-tabs-basic");
      const content = page.getByTestId("demo-tabs-basic-content");

      await expect(tabs.getByRole("tab", { name: "Itens" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(content.getByRole("tabpanel")).toHaveText("3 itens, R$ 450,00 no total");
      await expect(page.getByTestId("demo-tabs-basic-value")).toHaveText("Aba selecionada: itens");
    });

    test("shows the content of a tab when it's clicked, hiding the previous one", async ({
      page,
    }) => {
      const tabs = page.getByTestId("demo-tabs-basic");
      const content = page.getByTestId("demo-tabs-basic-content");

      await tabs.getByRole("tab", { name: "Pagamento" }).click();

      await expect(tabs.getByRole("tab", { name: "Pagamento" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(tabs.getByRole("tab", { name: "Itens" })).toHaveAttribute(
        "aria-selected",
        "false",
      );
      await expect(content.getByText("Cartão de crédito, em 3 parcelas")).toBeVisible();
      await expect(content.getByText("3 itens, R$ 450,00 no total")).toBeHidden();
      await expect(page.getByTestId("demo-tabs-basic-value")).toHaveText(
        "Aba selecionada: pagamento",
      );
    });

    test("moves the focus with the arrow keys, Home and End, and selects with Enter or Space", async ({
      page,
    }) => {
      const tabs = page.getByTestId("demo-tabs-basic");
      const items = tabs.getByRole("tab", { name: "Itens" });
      const payment = tabs.getByRole("tab", { name: "Pagamento" });
      const delivery = tabs.getByRole("tab", { name: "Entrega" });
      const content = page.getByTestId("demo-tabs-basic-content");

      await items.focus();
      await page.keyboard.press("ArrowRight");
      await expect(payment).toBeFocused();
      // Moving the focus doesn't select the tab
      await expect(items).toHaveAttribute("aria-selected", "true");
      await expect(payment).toHaveAttribute("aria-selected", "false");

      await page.keyboard.press("End");
      await expect(delivery).toBeFocused();
      await page.keyboard.press("Home");
      await expect(items).toBeFocused();
      // From the first tab, the left arrow goes around to the last one
      await page.keyboard.press("ArrowLeft");
      await expect(delivery).toBeFocused();

      await page.keyboard.press("Enter");
      await expect(delivery).toHaveAttribute("aria-selected", "true");
      await expect(content.getByText("Previsão de entrega em 5 dias úteis")).toBeVisible();

      await page.keyboard.press("ArrowLeft");
      await expect(payment).toBeFocused();
      await page.keyboard.press("Space");
      await expect(payment).toHaveAttribute("aria-selected", "true");
      await expect(content.getByText("Cartão de crédito, em 3 parcelas")).toBeVisible();
      await expect(content.getByText("Previsão de entrega em 5 dias úteis")).toBeHidden();
    });

    test("pairs the tabs without value with their contents by position", async ({ page }) => {
      const tabs = page.getByTestId("demo-tabs-index");
      const content = page.getByTestId("demo-tabs-index-content");
      const value = page.getByTestId("demo-tabs-index-value");

      await expect(tabs.getByRole("tab", { name: "Abertos" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(content.getByText("Pedidos aguardando aprovação")).toBeVisible();
      await expect(value).toHaveText("Aba selecionada: 0");

      await tabs.getByRole("tab", { name: "Concluídos" }).click();

      await expect(content.getByText("Pedidos já entregues")).toBeVisible();
      await expect(content.getByText("Pedidos aguardando aprovação")).toBeHidden();
      await expect(value).toHaveText("Aba selecionada: 1");
    });

    test("scrolls the tabs that don't fit with the arrows on the sides", async ({ page }) => {
      const tabs = page.getByTestId("demo-tabs-many");
      const prev = tabs.locator(".v-slide-group__prev");
      const next = tabs.locator(".v-slide-group__next");
      const container = tabs.locator(".v-slide-group__container");
      const december = tabs.getByRole("tab", { name: "Dezembro" });

      await expect(prev).toBeVisible();
      await expect(next).toBeVisible();
      await expect(prev).toContainClass("v-slide-group__prev--disabled");
      await expect(december).not.toBeInViewport();

      await next.click();

      await expect(prev).not.toContainClass("v-slide-group__prev--disabled");
      await expect
        .poll(() => container.evaluate((element) => element.scrollLeft))
        .toBeGreaterThan(0);

      await december.click();
      await expect(december).toHaveAttribute("aria-selected", "true");
      await expect(
        page.getByTestId("demo-tabs-many-content").getByText("Pedidos de Dezembro"),
      ).toBeVisible();
    });

    test("hides the scroll arrows on screens narrower than 1145px", async ({ page }) => {
      const tabs = page.getByTestId("demo-tabs-many");

      await page.setViewportSize({ width: 1144, height: 720 });
      await expect(tabs.locator(".v-slide-group__next")).toHaveCount(0);

      await page.setViewportSize({ width: 1145, height: 720 });
      await expect(tabs.locator(".v-slide-group__next")).toBeVisible();
    });

    test("opens a dialog focused on the selected tab, switching its contents", async ({ page }) => {
      await page.getByTestId("btn-tabs-dialog").click();

      const dialog = page.getByRole("dialog");
      const content = page.getByTestId("demo-tabs-dialog-content");
      await expect(dialog).toHaveAccessibleName("Pedido #1024");
      await expect(dialog.getByRole("tab", { name: "Itens" })).toBeFocused();
      await expect(content.getByRole("tabpanel")).toHaveText("3 itens, R$ 450,00 no total.");

      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("Enter");

      await expect(dialog.getByRole("tab", { name: "Pagamento" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(content.getByText("Cartão de crédito, em 3 parcelas.")).toBeVisible();
      await expect(content.getByText("3 itens, R$ 450,00 no total.")).toBeHidden();
    });

    test("stacks the vertical tabs in a column, beside their content", async ({ page }) => {
      const tabs = page.getByTestId("demo-tabs-vertical");
      const content = page.getByTestId("demo-tabs-vertical-content");
      const first = await tabs.getByRole("tab", { name: "Itens" }).boundingBox();
      const second = await tabs.getByRole("tab", { name: "Pagamento" }).boundingBox();
      const tabsBox = await tabs.boundingBox();
      const contentBox = await content.boundingBox();

      await expect(tabs).toHaveRole("tablist");
      await expect(tabs).toHaveAttribute("aria-orientation", "vertical");
      expect(second!.x).toBe(first!.x);
      expect(second!.y).toBeGreaterThan(first!.y);
      expect(contentBox!.x).toBeGreaterThanOrEqual(tabsBox!.x + tabsBox!.width);
    });

    test("selects the vertical tabs by click, and moves the focus with the arrows up and down", async ({
      page,
    }) => {
      const tabs = page.getByTestId("demo-tabs-vertical");
      const content = page.getByTestId("demo-tabs-vertical-content");
      const items = tabs.getByRole("tab", { name: "Itens" });
      const payment = tabs.getByRole("tab", { name: "Pagamento" });
      const notes = tabs.getByRole("tab", { name: "Observações" });

      await expect(items).toHaveAttribute("aria-selected", "true");
      await expect(content.getByRole("tabpanel")).toHaveText("3 itens, R$ 450,00 no total");

      await payment.click();
      await expect(payment).toHaveAttribute("aria-selected", "true");
      await expect(content.getByText("Cartão de crédito, em 3 parcelas")).toBeVisible();
      await expect(content.getByText("3 itens, R$ 450,00 no total")).toBeHidden();

      await page.keyboard.press("ArrowUp");
      await expect(items).toBeFocused();
      // From the first tab, the up arrow goes around to the last one
      await page.keyboard.press("ArrowUp");
      await expect(notes).toBeFocused();
      await expect(payment).toHaveAttribute("aria-selected", "true");

      await page.keyboard.press("Enter");
      await expect(notes).toHaveAttribute("aria-selected", "true");
      await expect(content.getByText("Nenhuma observação")).toBeVisible();
    });

    test("opens a dialog with vertical tabs focused on the selected tab, switching its contents", async ({
      page,
    }) => {
      await openVerticalDialog(page);

      const dialog = page.getByRole("dialog");
      const content = page.getByTestId("demo-tabs-vertical-dialog-content");
      await expect(dialog).toHaveAccessibleName("Pedido #1024");
      await expect(content.getByRole("tabpanel")).toHaveText("3 itens, R$ 450,00 no total.");

      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");

      await expect(dialog.getByRole("tab", { name: "Pagamento" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      await expect(content.getByText("Cartão de crédito, em 3 parcelas.")).toBeVisible();
      await expect(content.getByText("3 itens, R$ 450,00 no total.")).toBeHidden();
    });

    test("matches the accessible snapshot of the basic demo", async ({ page }) => {
      await expect(getBasicDemo(page)).toMatchAriaSnapshot();
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations after selecting another tab", async ({ page }) => {
      await page.getByTestId("demo-tabs-basic").getByRole("tab", { name: "Entrega" }).click();
      await expect(
        page
          .getByTestId("demo-tabs-basic-content")
          .getByText("Previsão de entrega em 5 dias úteis"),
      ).toBeVisible();
      await waitForAnimations(page);

      await expectNoA11yViolations(page);
    });

    test("has no violations in the dialog", async ({ page }) => {
      await openDialog(page);

      await expectNoA11yViolations(page);
    });

    test("has no violations in the dialog with vertical tabs", async ({ page }) => {
      await openVerticalDialog(page);

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await expect(page).toHaveScreenshot({ fullPage: true });
    });

    test("matches last screenshot of the dialog", async ({ page }) => {
      await openDialog(page);

      await expect(page).toHaveScreenshot();
    });

    test("matches last screenshot of the dialog with vertical tabs", async ({ page }) => {
      await openVerticalDialog(page);

      await expect(page).toHaveScreenshot();
    });
  });
});

async function openDialog(page: Page) {
  const opener = page.getByTestId("btn-tabs-dialog");
  // Centers the button so the page behind the dialog is the same on every run
  await opener.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await opener.click();
  await expect(page.getByRole("dialog").getByRole("tab", { name: "Itens" })).toBeFocused();
  await waitForAnimations(page);
}

async function openVerticalDialog(page: Page) {
  const opener = page.getByTestId("btn-tabs-vertical-dialog");
  // Centers the button so the page behind the dialog is the same on every run
  await opener.evaluate((element) => element.scrollIntoView({ block: "center" }));
  await opener.click();
  // The dialog opens under the mouse, which would leave a tab hovered in the screenshot
  await page.mouse.move(0, 0);
  await expect(page.getByRole("dialog").getByRole("tab", { name: "Itens" })).toBeFocused();
  await waitForAnimations(page);
}

function getBasicDemo(page: Page) {
  return page.locator(".demo").filter({ has: page.getByTestId("demo-tabs-basic") });
}
