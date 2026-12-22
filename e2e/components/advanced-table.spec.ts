import { test, expect, type Locator, type Page } from "@playwright/test";
import {
  expectLoadingAnnouncement,
  expectNoA11yViolations,
  gotoPage,
  selectOption,
} from "@e2e/utils.ts";

test.describe("advanced-table", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/advanced-table");
  });

  test.describe("demos", () => {
    test("renders the columns in order and a row per record", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-items");

      await expect(getColumnHeaders(table)).toHaveText([
        "Processo",
        "Sistema",
        "Situação",
        "Tentativas",
      ]);
      await expect(getBodyRows(table)).toHaveCount(3);
      await expect(getBodyRows(table).first().getByRole("cell")).toHaveText([
        "Cadastro de beneficiário",
        "Portal",
        "Erro",
        "3",
      ]);
    });

    test("doesn't render the bar nor the page controls without actions and with one page", async ({
      page,
    }) => {
      const table = page.getByTestId("demo-advanced-table-items");

      await expect(table.getByRole("button")).toHaveCount(0);
      await expect(table.getByRole("navigation")).toHaveCount(0);
    });

    test("sorts the records initially by the given column", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-sort");

      await expect(getColumnCells(table, 4)).toHaveText(["5", "3", "1", "1"]);
    });

    test("sorts the records by the clicked column, and inverts the order on a second click", async ({
      page,
    }) => {
      const table = page.getByTestId("demo-advanced-table-sort");
      const header = getColumnHeaders(table).filter({ hasText: "Sistema" });

      await header.click();
      await expect(getColumnCells(table, 2)).toHaveText([
        "Comercial",
        "Financeiro",
        "Portal",
        "Prestador",
      ]);

      await header.click();
      await expect(getColumnCells(table, 2)).toHaveText([
        "Prestador",
        "Portal",
        "Financeiro",
        "Comercial",
      ]);
    });

    test("splits the records into pages, with the controls at the end of the table", async ({
      page,
    }) => {
      const table = page.getByTestId("demo-advanced-table-pagination");
      const pagination = table.getByRole("navigation");

      await expect(getBodyRows(table)).toHaveCount(5);
      await expect(pagination.getByRole("button", { name: /página \d/i })).toHaveCount(2);
      await expect(page.getByTestId("demo-advanced-table-pagination-page")).toHaveText(
        "Página atual: 1",
      );

      const [tableBox, paginationBox] = await Promise.all([
        table.locator("table").boundingBox(),
        pagination.boundingBox(),
      ]);
      expect(getRight(paginationBox)).toBeCloseTo(getRight(tableBox), 0);
    });

    test("goes to the next page", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-pagination");

      await table.getByRole("button", { name: "Próxima página" }).click();

      await expect(getBodyRows(table)).toHaveCount(3);
      await expect(getBodyRows(table).first()).toContainText("Cadastro de prestador");
      await expect(page.getByTestId("demo-advanced-table-pagination-page")).toHaveText(
        "Página atual: 2",
      );
    });

    test("filters the records by the search of the app, in every property", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-search");
      const field = page.getByTestId("demo-advanced-table-search-field").getByRole("textbox");

      await field.fill("FINANCEIRO");

      await expect(getBodyRows(table)).toHaveCount(2);
      await expect(getColumnCells(table, 2)).toHaveText(["Financeiro", "Financeiro"]);
      await expect(table.getByRole("navigation")).toHaveCount(0);
    });

    test("goes back to the first page when the search changes", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-search");
      const field = page.getByTestId("demo-advanced-table-search-field").getByRole("textbox");

      await table.getByRole("button", { name: "Próxima página" }).click();
      await expect(getBodyRows(table)).toHaveCount(3);

      await field.fill("e");

      await expect(table.getByRole("button", { name: /página 1/i })).toHaveAttribute(
        "aria-current",
        "true",
      );
    });

    test("tells no record matches the search", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-search");
      const field = page.getByTestId("demo-advanced-table-search-field").getByRole("textbox");

      await field.fill("inexistente");

      await expect(table.locator("tbody")).toHaveText("Nenhum resultado para a pesquisa.");
    });

    test("renders the actions of each record in the Ações column, on a single line", async ({
      page,
    }) => {
      const table = page.getByTestId("demo-advanced-table-item-actions");
      const rows = getBodyRows(table);

      await expect(getColumnHeaders(table).last()).toHaveText("Ações");
      await expect(rows.nth(0).getByRole("button")).toHaveText(["", ""]);
      await expect(rows.nth(0).getByRole("button", { name: "Corrigir" })).toBeVisible();
      await expect(rows.nth(1).getByRole("button", { name: "Corrigir" })).toHaveCount(0);
      await expect(rows.nth(1).getByRole("button", { name: "Excluir" })).toBeVisible();

      const [fix, remove] = await Promise.all([
        rows.nth(0).getByRole("button", { name: "Corrigir" }).boundingBox(),
        rows.nth(0).getByRole("button", { name: "Excluir" }).boundingBox(),
      ]);
      expect(fix?.y).toBe(remove?.y);
      expect(getRight(fix)).toBeLessThan(remove?.x ?? 0);
    });

    test("shows the label of a record's action in a tip while it's hovered", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-item-actions");

      await getBodyRows(table).nth(0).getByRole("button", { name: "Corrigir" }).hover();

      await expect(page.getByRole("tooltip")).toHaveText("Corrigir");
      await expect(
        getBodyRows(table).nth(0).getByRole("button", { name: "Corrigir" }),
      ).toHaveAccessibleDescription("");
    });

    test("calls the clicked action with its own record", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-item-actions");

      await getBodyRows(table).nth(2).getByRole("button", { name: "Excluir" }).click();

      await expect(page.getByTestId("demo-advanced-table-item-actions-last")).toHaveText(
        "Última ação: Excluir Envio de fatura",
      );
    });

    test("selects records, highlights their rows and announces how many are selected", async ({
      page,
    }) => {
      const table = page.getByTestId("demo-advanced-table-selection");
      const rows = getBodyRows(table);

      await expect(table.locator("output")).toHaveText("");
      await table.getByRole("checkbox", { name: "Selecionar Cadastro de beneficiário" }).check();
      await table.getByRole("checkbox", { name: "Selecionar Envio de fatura" }).check();

      await expect(table.locator("output")).toHaveText("2 itens selecionados");
      await expect(rows.nth(0)).toContainClass("bg-success");
      await expect(rows.nth(1)).not.toContainClass("bg-success");
      await expect(table.getByRole("checkbox", { name: "Selecionar todos" })).toBeChecked({
        indeterminate: true,
      });
    });

    test("shows the selection actions with the count while records are selected", async ({
      page,
    }) => {
      const table = page.getByTestId("demo-advanced-table-selection");

      await expect(table.getByRole("button", { name: /^(Reenviar|Descartar)/ })).toHaveCount(0);
      await expect(table.getByRole("button", { name: "Limpar seleção" })).toHaveCount(0);
      await table.getByRole("checkbox", { name: "Selecionar Cadastro de beneficiário" }).check();

      await expect(table.getByRole("button", { name: /^(Reenviar|Descartar)/ })).toHaveText([
        "Reenviar 1",
        "Descartar 1",
      ]);
      await expect(table.getByRole("separator")).toHaveCount(0);
      await expect(table.getByRole("button", { name: "Limpar seleção" })).toBeVisible();
    });

    test("shows the bar only while records are selected, announcing the first selection", async ({
      page,
    }) => {
      const table = page.getByTestId("demo-advanced-table-selection");
      const status = table.getByRole("status");
      // From the demo's top, since checking a record can scroll the page
      const tableTop = async () =>
        ((await table.getByRole("table").boundingBox())?.y ?? 0) -
        ((await table.boundingBox())?.y ?? 0);
      const topWithoutBar = await tableTop();

      await expect(status).toBeAttached();
      await expect(status).toHaveText("");
      await table.getByRole("checkbox", { name: "Selecionar Cadastro de beneficiário" }).check();

      await expect(status).toHaveText("1 item selecionado");
      await expect(status).toBeVisible();
      expect(await tableTop()).toBeGreaterThan(topWithoutBar);

      await table.getByRole("button", { name: "Limpar seleção" }).click();

      await expect(status).toHaveText("");
      await expect.poll(tableTop).toBe(topWithoutBar);
    });

    test("selects only the records of the current page from the header", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-selection");

      await table.getByRole("checkbox", { name: "Selecionar todos" }).check();

      await expect(table.locator("output")).toHaveText("5 itens selecionados");
      await table.getByRole("button", { name: "Próxima página" }).click();
      await expect(table.getByRole("checkbox", { name: /^Selecionar (?!todos)/ })).toHaveCount(3);
      for (const checkbox of await table
        .getByRole("checkbox", { name: /^Selecionar (?!todos)/ })
        .all()) {
        await expect(checkbox).not.toBeChecked();
      }
    });

    test("calls the selection action with the selected records", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-selection");

      await table.getByRole("checkbox", { name: "Selecionar Cadastro de beneficiário" }).check();
      await table.getByRole("checkbox", { name: "Selecionar Envio de fatura" }).check();
      await table.getByRole("button", { name: "Reenviar 2" }).click();

      await expect(page.getByTestId("demo-advanced-table-selection-last")).toHaveText(
        "Última ação: Reenviar 1, 3",
      );
      await expect(table.locator("output")).toHaveText("2 itens selecionados");
    });

    test("clears the selection when the app clears it after an action", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-selection");

      await table.getByRole("checkbox", { name: "Selecionar Autorização de exame" }).check();
      await table.getByRole("button", { name: "Descartar 1" }).click();

      await expect(page.getByTestId("demo-advanced-table-selection-last")).toHaveText(
        "Última ação: Descartar 2",
      );
      await expect(table.locator("output")).toHaveText("");
      await expect(table.getByRole("button", { name: "Limpar seleção" })).toHaveCount(0);
    });

    test("clears the selection with the clear button", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-selection");

      await table.getByRole("checkbox", { name: "Selecionar todos" }).check();
      await table.getByRole("button", { name: "Limpar seleção" }).click();

      await expect(table.locator("output")).toHaveText("");
      await expect(table.getByRole("checkbox", { name: "Selecionar todos" })).not.toBeChecked();
      await expect(getBodyRows(table).first()).not.toContainClass("bg-success");
    });

    test("renders the cells of a column through its slot", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-slots");

      await expect(getColumnCells(table, 3).locator(".v-chip")).toHaveText([
        "Erro",
        "Pendente",
        "Concluído",
      ]);
      await expect(getColumnCells(table, 1)).toHaveText([
        "Cadastro de beneficiário",
        "Autorização de exame",
        "Envio de fatura",
      ]);
    });

    test("tells there are no records", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-empty");

      await expect(table.locator("tbody")).toHaveText("Nenhum registro encontrado.");
      await expect(table.getByRole("button")).toHaveCount(0);
    });

    test("renders the loading skeleton in the loading demo", async ({ page }) => {
      await expect(page.getByTestId("demo-advanced-table-loading")).toHaveCount(0);
      await expect(page.locator(".vp-doc .v-skeleton-loader__bone").first()).toBeVisible();
      await expectLoadingAnnouncement(page.locator(".vp-doc .v-skeleton-loader"), 1);
    });

    test("renders the table inside a section, with the section's actions", async ({ page }) => {
      const section = page.getByTestId("demo-advanced-table-section");

      await expect(getBodyRows(section)).toHaveCount(2);
      await expect(section.getByRole("button", { name: "Alterar" })).toHaveCount(2);
      await expect(
        section.getByRole("button", { name: /^(Mostrar histórico|Incluir)$/ }),
      ).toHaveText(["Mostrar histórico", "Incluir"]);
    });

    test("matches the accessible snapshot of the selection demo", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-selection");
      await table.getByRole("checkbox", { name: "Selecionar Cadastro de beneficiário" }).check();

      await expect(table).toMatchAriaSnapshot();
    });

    test("matches the accessible snapshot of the item actions demo", async ({ page }) => {
      await expect(page.getByTestId("demo-advanced-table-item-actions")).toMatchAriaSnapshot();
    });
  });

  test.describe("playground", () => {
    test("hides the Ações column when playground-item-actions is toggled", async ({ page }) => {
      const preview = getPreview(page);
      await expect(getColumnHeaders(preview).last()).toHaveText("Ações");

      await page.getByTestId("advanced-table-playground-item-actions").locator("input").click();

      await expect(getColumnHeaders(preview).last()).toHaveText("Tentativas");
      await expect(preview.getByRole("button", { name: "Alterar" })).toHaveCount(0);
    });

    test("hides the checkboxes when playground-selectable is toggled", async ({ page }) => {
      const preview = getPreview(page);
      await expect(preview.getByRole("checkbox")).toHaveCount(6);

      await page.getByTestId("advanced-table-playground-selectable").locator("input").click();

      await expect(preview.getByRole("checkbox")).toHaveCount(0);
      await expect(preview.locator("output")).toHaveCount(0);
    });

    test("tells there are no records when playground-empty is toggled", async ({ page }) => {
      await page.getByTestId("advanced-table-playground-empty").locator("input").click();

      await expect(getPreview(page).locator("tbody")).toHaveText("Nenhum registro encontrado.");
    });

    test("filters the records by the playground's search", async ({ page }) => {
      await page.getByTestId("advanced-table-playground-search").locator("input").fill("portal");

      await expect(getBodyRows(getPreview(page))).toHaveCount(2);
    });

    test("shows a skeleton loader when playground-loading is toggled", async ({ page }) => {
      const preview = getPreview(page);
      const previewArea = page.locator(".playground-preview");
      await expect(preview).toBeVisible();

      await page.getByTestId("advanced-table-playground-loading").locator("input").click();

      await expect(preview).toBeHidden();
      await expect(previewArea.locator(".v-skeleton-loader__bone").first()).toBeVisible();
      await expect(previewArea.getByRole("alert", { name: "Carregando..." })).toBeVisible();
    });

    test("updates the records per page when playground-items-per-page changes", async ({
      page,
    }) => {
      const preview = getPreview(page);
      await expect(getBodyRows(preview)).toHaveCount(5);

      await selectOption(page, "advanced-table-playground-items-per-page", "3");

      await expect(getBodyRows(preview)).toHaveCount(3);
      await expect(
        preview.getByRole("navigation").getByRole("button", { name: /página \d/i }),
      ).toHaveCount(3);
    });
  });

  test.describe("accessibility", () => {
    // Axe checks the page's many demos in both color schemes, which takes over 20s in WebKit with a
    // single worker, close to the default timeout when the browsers run in parallel
    test.beforeEach(() => {
      test.slow();
    });

    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations with selected rows and an open tip", async ({ page }) => {
      const selection = page.getByTestId("demo-advanced-table-selection");
      await selection
        .getByRole("checkbox", { name: "Selecionar Cadastro de beneficiário" })
        .check();
      await page
        .getByTestId("demo-advanced-table-item-actions")
        .getByRole("button", { name: "Corrigir" })
        .hover();
      await expect(page.getByRole("tooltip")).toBeVisible();

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await expect(page).toHaveScreenshot({ fullPage: true, timeout: 15_000 });
    });

    test("matches last screenshot of the selected rows", async ({ page }) => {
      const table = page.getByTestId("demo-advanced-table-selection");
      await table.getByRole("checkbox", { name: "Selecionar Cadastro de beneficiário" }).check();
      await table.getByRole("checkbox", { name: "Selecionar Envio de fatura" }).check();

      await expect(table).toHaveScreenshot();
    });
  });
});

function getPreview(page: Page) {
  return page.getByTestId("advanced-table-preview");
}

/** Headers of the columns, without the one of the checkboxes, which has no text */
function getColumnHeaders(table: Locator) {
  return table.getByRole("columnheader").filter({ hasText: /\S/ });
}

function getBodyRows(table: Locator) {
  return table.locator("tbody tr");
}

/** Cells of the given column of a table without checkboxes, counted from 1 */
function getColumnCells(table: Locator, column: number) {
  return getBodyRows(table).locator(`td:nth-child(${column})`);
}

type Box = Awaited<ReturnType<Locator["boundingBox"]>>;

function getRight(box: Box) {
  return (box?.x ?? 0) + (box?.width ?? 0);
}
