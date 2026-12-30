import { test, expect, type Page } from "@playwright/test";
import {
  expectNoA11yViolations,
  getClipboardWritePermissions,
  gotoPage,
  selectOption,
} from "@e2e/utils.ts";

test.describe("otp-field", () => {
  // The paste tests write to the clipboard, and paste from it with the keyboard
  test.use({
    permissions: async ({ browserName }, use) => use(getClipboardWritePermissions(browserName)),
  });

  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/otp-field");
  });

  test.describe("basic demo", () => {
    test("moves to the next box while typing and emits the code", async ({ page }) => {
      await getBox(page, "otp-field-demo-basic", 0).click();
      await page.keyboard.type("123");

      await expect(getBoxes(page, "otp-field-demo-basic")).toHaveText(["1", "2", "3", "", "", ""]);
      await expect(getActiveBox(page, "otp-field-demo-basic")).toHaveAttribute(
        "data-otp-index",
        "3",
      );
      await expect(getValue(page, "otp-field-demo-basic")).toHaveText('"123"');
      await expect(getInput(page, "otp-field-demo-basic")).toBeFocused();
    });

    test("deletes the previous character with Backspace", async ({ page }) => {
      await getBox(page, "otp-field-demo-basic", 0).click();
      await page.keyboard.type("123");

      await page.keyboard.press("Backspace");

      await expect(getBoxes(page, "otp-field-demo-basic")).toHaveText(["1", "2", "", "", "", ""]);
      await expect(getValue(page, "otp-field-demo-basic")).toHaveText('"12"');
    });

    test("moves between the filled boxes with the arrows, replacing the selected one", async ({
      page,
    }) => {
      await getBox(page, "otp-field-demo-basic", 0).click();
      await page.keyboard.type("123");
      // The field reads the caret from the browser's `selectionchange` event, which Chromium fires a
      // few milliseconds after the typing: an arrow pressed before it moves from the previous box
      await expect(getActiveBox(page, "otp-field-demo-basic")).toHaveAttribute(
        "data-otp-index",
        "3",
      );

      await page.keyboard.press("ArrowLeft");
      await expect(getActiveBox(page, "otp-field-demo-basic")).toHaveAttribute(
        "data-otp-index",
        "2",
      );
      await page.keyboard.press("ArrowLeft");
      await expect(getActiveBox(page, "otp-field-demo-basic")).toHaveAttribute(
        "data-otp-index",
        "1",
      );
      await page.keyboard.type("9");

      await expect(getValue(page, "otp-field-demo-basic")).toHaveText('"193"');
    });

    test("replaces the character of a clicked box", async ({ page }) => {
      await getBox(page, "otp-field-demo-basic", 0).click();
      await page.keyboard.type("123456");

      await getBox(page, "otp-field-demo-basic", 1).click();
      await page.keyboard.type("9");

      await expect(getBoxes(page, "otp-field-demo-basic")).toHaveText([
        "1",
        "9",
        "3",
        "4",
        "5",
        "6",
      ]);
      await expect(getValue(page, "otp-field-demo-basic")).toHaveText('"193456"');
    });

    test("deletes every character before the selected box with Ctrl+Backspace", async ({
      page,
    }) => {
      await getBox(page, "otp-field-demo-basic", 0).click();
      await page.keyboard.type("123456");

      await getBox(page, "otp-field-demo-basic", 3).click();
      await page.keyboard.press("Control+Backspace");

      await expect(getValue(page, "otp-field-demo-basic")).toHaveText('"56"');
    });

    test("discards what isn't a digit", async ({ page }) => {
      await getBox(page, "otp-field-demo-basic", 0).click();
      await page.keyboard.type("1a2 b-3");

      await expect(getValue(page, "otp-field-demo-basic")).toHaveText('"123"');
    });

    for (const pasted of ["123456", "123 456", "123-456", "12345678"]) {
      test(`distributes the pasted "${pasted}" through the boxes`, async ({ page }) => {
        await paste(page, "otp-field-demo-basic", pasted);

        await expect(getBoxes(page, "otp-field-demo-basic")).toHaveText([
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
        ]);
        await expect(getValue(page, "otp-field-demo-basic")).toHaveText('"123456"');
      });
    }

    test("lets the device fill in the code, with the numeric keyboard", async ({ page }) => {
      const input = getInput(page, "otp-field-demo-basic");

      await expect(input).toHaveAttribute("autocomplete", "one-time-code");
      await expect(input).toHaveAttribute("inputmode", "numeric");
    });

    test("names the field by its label and shows the hint while focused", async ({ page }) => {
      const field = page.getByTestId("otp-field-demo-basic");
      const input = getInput(page, "otp-field-demo-basic");
      await expect(input).toHaveAccessibleName("Código de verificação");
      await expect(field).not.toContainText("Enviamos o código para o seu e-mail");

      await getBox(page, "otp-field-demo-basic", 0).click();

      await expect(field).toContainText("Enviamos o código para o seu e-mail");
      await expect(input).toHaveAccessibleDescription("Enviamos o código para o seu e-mail");
    });

    test("matches the accessible snapshot of the basic demo", async ({ page }) => {
      await expect(page.getByTestId("demo-basic")).toMatchAriaSnapshot();
    });
  });

  test.describe("type and length demo", () => {
    test("accepts letters and digits, keeping their case", async ({ page }) => {
      await getBox(page, "otp-field-demo-text", 0).click();
      await page.keyboard.type("aB-3cD é9X1");

      await expect(getBoxes(page, "otp-field-demo-text")).toHaveCount(8);
      await expect(getValue(page, "otp-field-demo-text")).toHaveText('"aB3cD9X1"');
      await expect(getInput(page, "otp-field-demo-text")).toHaveAttribute("inputmode", "text");
    });

    test("limits the code to its length", async ({ page }) => {
      await getBox(page, "otp-field-demo-short", 0).click();
      await page.keyboard.type("1234");
      await expect(getValue(page, "otp-field-demo-short")).toHaveText('"1234"');

      // Typing on a full code replaces the selected box's character instead of adding one
      await page.keyboard.type("56");

      await expect(getBoxes(page, "otp-field-demo-short")).toHaveCount(4);
      await expect(getValue(page, "otp-field-demo-short")).toHaveText(/^"123\d"$/);
    });
  });

  test.describe("validation demo", () => {
    test("blocks the form while empty or incomplete", async ({ page }) => {
      const field = page.getByTestId("otp-field-demo-required");
      const input = getInput(page, "otp-field-demo-required");
      const submits = page.getByTestId("otp-field-demo-required-submits");
      const submit = page.getByTestId("otp-field-demo-required-submit");

      await submit.click();
      await expect(field).toContainText("Campo obrigatório");
      await expect(input).toHaveAttribute("aria-invalid", "true");

      await getBox(page, "otp-field-demo-required", 0).click();
      await page.keyboard.type("123");
      await expect(field).toContainText("Valor incompleto");

      await submit.click();
      await expect(submits).toHaveText("0 envio(s)");

      await getBox(page, "otp-field-demo-required", 3).click();
      await page.keyboard.type("456");
      await expect(field).not.toContainText("Valor incompleto");
      await expect(input).not.toHaveAttribute("aria-invalid");

      await submit.click();
      await expect(submits).toHaveText("1 envio(s)");
    });
  });

  test.describe("initial value demo", () => {
    test("fails the validation of a value out of the type, without changing it", async ({
      page,
    }) => {
      const input = getInput(page, "otp-field-demo-invalid");

      await input.focus();
      await input.blur();

      await expect(page.getByTestId("otp-field-demo-invalid")).toContainText("Valor inválido");
      await expect(getValue(page, "otp-field-demo-invalid")).toHaveText('"12ab56"');
    });
  });

  test.describe("states demos", () => {
    test("blocks edits while disabled", async ({ page }) => {
      const input = getInput(page, "otp-field-demo-disabled");

      await expect(input).toHaveValue("123456");
      await expect(input).toBeDisabled();
    });

    test("marks the field as busy while loading, still editable", async ({ page }) => {
      const field = page.getByTestId("otp-field-demo-loading");
      const input = getInput(page, "otp-field-demo-loading");

      await expect(input).toHaveAttribute("aria-busy", "true");
      await expect(input).toHaveAccessibleName("Carregando");
      // The bar only animates while on screen
      await field.scrollIntoViewIfNeeded();
      await expect(field.locator(".v-progress-linear--active")).toBeVisible();
      await expect(field.getByRole("progressbar")).toHaveCount(0);

      await getBox(page, "otp-field-demo-loading", 0).click();
      await page.keyboard.type("12");

      await expect(input).toHaveValue("12");
    });
  });

  test.describe("complete event demo", () => {
    test("emits once the user fills the last box, and again when replacing a character", async ({
      page,
    }) => {
      const count = page.getByTestId("otp-field-demo-complete-count");

      await getBox(page, "otp-field-demo-complete", 0).click();
      await page.keyboard.type("12345");
      await expect(count).toHaveText('0 código(s) completo(s): ""');

      await page.keyboard.type("6");
      await expect(count).toHaveText('1 código(s) completo(s): "123456"');

      await getBox(page, "otp-field-demo-complete", 0).click();
      await page.keyboard.type("7");
      await expect(count).toHaveText('2 código(s) completo(s): "723456"');
    });

    test("emits once when the user pastes the code", async ({ page }) => {
      await paste(page, "otp-field-demo-complete", "123456");

      await expect(page.getByTestId("otp-field-demo-complete-count")).toHaveText(
        '1 código(s) completo(s): "123456"',
      );
    });

    test("doesn't emit when the app sets the code", async ({ page }) => {
      await page.getByTestId("otp-field-demo-complete-fill").click();

      await expect(getBoxes(page, "otp-field-demo-complete")).toHaveText([
        "6",
        "5",
        "4",
        "3",
        "2",
        "1",
      ]);
      await expect(page.getByTestId("otp-field-demo-complete-count")).toHaveText(
        '0 código(s) completo(s): ""',
      );
    });
  });

  test.describe("playground", () => {
    test("updates the number of boxes when playground-length changes", async ({ page }) => {
      await selectOption(page, "otp-field-playground-length", "4");

      await expect(getBoxes(page, "otp-field-preview")).toHaveCount(4);
    });

    test("accepts letters when playground-type changes to text", async ({ page }) => {
      await selectOption(page, "otp-field-playground-type", "text");

      await expect(getInput(page, "otp-field-preview")).toHaveAttribute("inputmode", "text");
      await getBox(page, "otp-field-preview", 0).click();
      await page.keyboard.type("ab12");
      await expect(getInput(page, "otp-field-preview")).toHaveValue("ab12");
    });

    test("updates the label when playground-label changes", async ({ page }) => {
      const text = "Label do campo";
      await page.getByTestId("otp-field-playground-label").locator("input").fill(text);

      await expect(page.getByTestId("otp-field-preview")).toContainText(text);
      await expect(getInput(page, "otp-field-preview")).toHaveAccessibleName(text);
    });

    test("names the field in Portuguese without a label", async ({ page }) => {
      await page.getByTestId("otp-field-playground-label").locator("input").fill("");

      await expect(getInput(page, "otp-field-preview")).toHaveAccessibleName(
        "Insira o código de verificação",
      );
    });

    test("updates the hint when playground-hint changes", async ({ page }) => {
      const text = "Hint do campo";
      await page.getByTestId("otp-field-playground-hint").locator("input").fill(text);

      await getBox(page, "otp-field-preview", 0).click();
      await expect(page.getByTestId("otp-field-preview")).toContainText(text);
    });

    test("disables when playground-disabled is toggled", async ({ page }) => {
      await expect(getInput(page, "otp-field-preview")).toBeEnabled();

      await page.getByTestId("otp-field-playground-disabled").locator("input").click();
      await expect(getInput(page, "otp-field-preview")).toBeDisabled();
    });

    test("presents loading when playground-loading is toggled", async ({ page }) => {
      const preview = page.getByTestId("otp-field-preview");
      await expect(preview.locator(".v-progress-linear--active")).not.toBeAttached();
      await expect(getInput(page, "otp-field-preview")).not.toHaveAttribute("aria-busy");

      await page.getByTestId("otp-field-playground-loading").locator("input").click();
      await expect(preview.locator(".v-progress-linear--active")).toBeVisible();
      await expect(getInput(page, "otp-field-preview")).toHaveAttribute("aria-busy", "true");
    });

    test("requires a value when playground-required is toggled", async ({ page }) => {
      const input = getInput(page, "otp-field-preview");
      await page.getByTestId("otp-field-playground-required").locator("input").click();

      await input.focus();
      await input.blur();

      await expect(page.getByTestId("otp-field-preview")).toContainText("Campo obrigatório");
    });

    test("matches the accessible snapshot of the preview field in its default state", async ({
      page,
    }) => {
      await expect(page.getByTestId("otp-field-preview")).toMatchAriaSnapshot();
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations with the hint", async ({ page }) => {
      await getBox(page, "otp-field-demo-basic", 0).click();
      await expect(page.getByTestId("otp-field-demo-basic")).toContainText(
        "Enviamos o código para o seu e-mail",
      );

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await expect(page).toHaveScreenshot({ fullPage: true });
    });
  });
});

function getInput(page: Page, testId: string) {
  return page.getByTestId(testId).locator("input.v-otp-input__input");
}

function getBoxes(page: Page, testId: string) {
  return page.getByTestId(testId).locator(".v-otp-input__field");
}

function getBox(page: Page, testId: string, index: number) {
  return page.getByTestId(testId).locator(`[data-otp-index="${index}"]`);
}

function getActiveBox(page: Page, testId: string) {
  return page.getByTestId(testId).locator("[data-otp-index].v-field--focused");
}

function getValue(page: Page, testId: string) {
  return page.getByTestId(`${testId}-value`);
}

async function paste(page: Page, testId: string, text: string) {
  await page.evaluate((value) => navigator.clipboard.writeText(value), text);
  await getBox(page, testId, 0).click();
  await page.keyboard.press("ControlOrMeta+V");
}
