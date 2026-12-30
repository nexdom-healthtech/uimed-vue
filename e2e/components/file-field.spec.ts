import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage, selectOption, waitForAnimations } from "@e2e/utils.ts";

const pdf = { name: "laudo.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(1500) };
const png = { name: "foto.png", mimeType: "image/png", buffer: Buffer.alloc(500) };
const txt = { name: "notas.txt", mimeType: "text/plain", buffer: Buffer.alloc(10) };
const typeError = "Tipo de arquivo não permitido";

test.describe("file-field", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/file-field");
  });

  test.describe("selection", () => {
    for (const key of ["Enter", "Space"]) {
      test(`opens the file picker with ${key} and shows the file`, async ({ page }) => {
        const field = page.getByTestId("file-field-demo-basic");
        // Waits before focusing, since the page only reports the pickers opened after Playwright
        // starts intercepting them, which an immediate Enter outruns
        const fileChooser = page.waitForEvent("filechooser");
        await getInput(field).focus();
        await page.keyboard.press(key);
        await (await fileChooser).setFiles(pdf);

        await expect(field.locator(".v-chip")).toHaveText("laudo.pdf (1.5 kB)");
      });
    }

    test("opens the file picker on click, also on the files icon", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-basic");
      for (const target of [".v-field__field", ".v-field__append-inner .v-icon"]) {
        const fileChooser = page.waitForEvent("filechooser");
        await field.locator(target).click();
        expect((await fileChooser).isMultiple()).toBe(false);
      }
    });

    test("describes the input with the full name of the file", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-basic");
      const name = "resultado-do-exame-de-sangue.pdf";
      await getInput(field).setInputFiles({ ...pdf, name });

      await expect(field.locator(".v-chip")).not.toContainText(name);
      await expect(getInput(field)).toHaveAccessibleName("Laudo");
      await expect(getInput(field)).toHaveAccessibleDescription(`Arquivo selecionado: ${name}`);
    });

    test("counts several files, with their total size", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-multiple");
      await getInput(field).setInputFiles([pdf, png]);

      await expect(field.locator(".v-chip")).toHaveText(["laudo.pdf (1.5 kB)", "foto.png (500 B)"]);
      await expect(field.locator(".v-counter")).toHaveText("2 arquivo(s) (2.0 kB no total)");
    });

    test("clears the file with the mouse", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-basic");
      await getInput(field).setInputFiles(pdf);
      await getClear(field).click();

      await expect(field.locator(".v-chip")).toHaveCount(0);
      await expect(getInput(field)).toHaveValue("");
    });

    test("clears the file with the keyboard, moving the focus to the field", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-basic");
      await getInput(field).setInputFiles(pdf);
      await getInput(field).focus();
      await page.keyboard.press("Tab");
      await expect(getClear(field)).toBeFocused();
      await expect(getClear(field)).toHaveAccessibleName("Limpar Laudo");
      await page.keyboard.press("Enter");

      await expect(field.locator(".v-chip")).toHaveCount(0);
      await expect(getInput(field)).toBeFocused();
    });

    test("doesn't let a readonly file be cleared", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-readonly");

      await expect(field.locator(".v-chip")).toBeVisible();
      await expect(getClear(field)).toHaveCount(0);
    });
  });

  test.describe("validation", () => {
    test("keeps the refused files, with an error that names them", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-accept");
      await getInput(field).setInputFiles([pdf, png]);
      await expect(field).not.toContainText(typeError);

      await getInput(field).setInputFiles([pdf, txt]);
      await getInput(field).blur();
      await expect(field.locator(".v-chip")).toHaveCount(2);
      await expect(field.locator(".v-messages")).toHaveText(`${typeError}: notas.txt`);
    });

    test("refuses a dropped file of another type", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-accept");
      const dataTransfer = await page.evaluateHandle(() => {
        const transfer = new DataTransfer();
        transfer.items.add(new File(["a"], "notas.txt", { type: "text/plain" }));
        // A file created by a script isn't in the file system, so WebKit fails to read its entry.
        // Without entries, the field takes the files themselves
        DataTransferItem.prototype.webkitGetAsEntry = () => null;
        return transfer;
      });
      await field.locator(".v-field").dispatchEvent("drop", { dataTransfer });

      await expect(field.locator(".v-chip")).toContainText("notas.txt");
      await expect(field.locator(".v-messages")).toHaveText(`${typeError}: notas.txt`);
    });

    test("only submits the form with a valid file", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-required");
      const submit = page.getByTestId("demo-required").getByRole("button", { name: "Enviar" });
      const submits = page.getByTestId("file-field-demo-submits");

      await submit.click();
      await expect(field).toContainText("Campo obrigatório");

      await getInput(field).setInputFiles(txt);
      await submit.click();
      await expect(field).toContainText(`${typeError}: notas.txt`);
      await expect(submits).toHaveText("0 envio(s)");

      await getInput(field).setInputFiles(pdf);
      await submit.click();
      await expect(submits).toHaveText("1 envio(s)");
    });
  });

  test.describe("playground", () => {
    test("updates the texts and the accepted types", async ({ page }) => {
      const preview = page.getByTestId("file-field-preview");
      await getPlaygroundInput(page, "label").fill("Contrato");
      await getPlaygroundInput(page, "placeholder").fill("Escolha o contrato");
      await getPlaygroundInput(page, "hint").fill("Assinado");
      await getPlaygroundInput(page, "accept").fill(".pdf");
      await getInput(preview).focus();

      await expect(getInput(preview)).toHaveAccessibleName("Contrato");
      await expect(getInput(preview)).toHaveAttribute("accept", ".pdf");
      await expect(preview.getByPlaceholder("Escolha o contrato")).toBeVisible();
      await expect(preview).toContainText("Assinado");
    });

    test("updates the variant", async ({ page }) => {
      const preview = page.getByTestId("file-field-preview");
      await expect(preview.locator(".v-field--variant-underlined")).toBeAttached();

      await selectOption(page, "file-field-playground-variant", "secondary");
      await expect(preview.locator(".v-field--variant-outlined")).toBeAttached();
    });

    test("updates the states", async ({ page }) => {
      const preview = page.getByTestId("file-field-preview");
      await getPlaygroundInput(page, "multiple").click();
      await expect(getInput(preview)).toHaveAttribute("multiple");

      await getPlaygroundInput(page, "loading").click();
      await expect(getInput(preview)).toHaveAttribute("aria-busy", "true");

      await getPlaygroundInput(page, "readonly").click();
      await expect(getInput(preview)).toHaveAttribute("readonly");

      await getPlaygroundInput(page, "disabled").click();
      await expect(getInput(preview)).toBeDisabled();
    });
  });

  test.describe("accessible snapshots", () => {
    test("matches the field with files", async ({ page }) => {
      const field = page.getByTestId("file-field-demo-multiple");
      await getInput(field).setInputFiles([pdf, png]);
      await expect(field.locator(".v-counter")).toBeVisible();

      await expect(field).toMatchAriaSnapshot();
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations with files and the hint", async ({ page }) => {
      await getInput(page.getByTestId("file-field-demo-basic")).setInputFiles(pdf);
      await getInput(page.getByTestId("file-field-demo-multiple")).setInputFiles([pdf, png]);
      const field = page.getByTestId("file-field-demo-accept");
      await getInput(field).focus();
      await expect(field).toContainText("PDF ou imagens");

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await expect(page).toHaveScreenshot({ fullPage: true });
    });

    test("matches last screenshot with files and an error", async ({ page }) => {
      await selectFiles(page);

      await expect(page).toHaveScreenshot({ fullPage: true });
    });
  });
});

/** Fills the demos with a file, several files and a refused file */
async function selectFiles(page: Page) {
  await getInput(page.getByTestId("file-field-demo-basic")).setInputFiles(pdf);
  await getInput(page.getByTestId("file-field-demo-multiple")).setInputFiles([pdf, png]);
  const refused = page.getByTestId("file-field-demo-accept");
  await getInput(refused).setInputFiles([png, txt]);
  await getInput(refused).blur();
  await expect(refused.locator(".v-messages")).toHaveText(`${typeError}: notas.txt`);

  // The error and the counters slide in, and count as visible while still transparent. Their
  // transitions may not have started yet when the animations are read, so check their position first
  await expect(refused.locator(".v-messages__message")).toHaveCSS("transform", "none");
  for (const testId of ["file-field-demo-multiple", "file-field-demo-accept"]) {
    await expect(page.getByTestId(testId).locator(".v-counter")).toHaveCSS("transform", "none");
  }
  await waitForAnimations(page);
}

function getInput(field: Locator) {
  return field.locator("input[type='file']");
}

function getClear(field: Locator) {
  return field.getByRole("button", { name: "Limpar" });
}

function getPlaygroundInput(page: Page, action: string) {
  return page.getByTestId(`file-field-playground-${action}`).locator("input");
}
