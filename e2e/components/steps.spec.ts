import { test, expect, type Locator, type Page } from "@playwright/test";
import { expectNoA11yViolations, gotoPage, waitForAnimations } from "@e2e/utils.ts";

test.describe("steps", () => {
  test.beforeEach(async ({ page }) => {
    await gotoPage(page, "guide/components/steps");
  });

  test.describe("demos", () => {
    test("makes the first step the current one when the v-model is empty", async ({ page }) => {
      const steps = page.getByTestId("demo-steps-basic");

      await expect(getCurrentStep(steps)).toHaveText("Dados pessoais");
      await expect(page.getByTestId("demo-steps-basic-content")).toHaveText(
        "Nome, data de nascimento e documentos",
      );
      await expect(page.getByTestId("demo-steps-basic-value")).toHaveText("Passo atual: dados");
      await expect(getSectionButton(page, "basic", "Voltar")).toBeDisabled();
    });

    test("advances and goes back with the buttons, marking the steps left behind as complete", async ({
      page,
    }) => {
      const steps = page.getByTestId("demo-steps-basic");
      const content = page.getByTestId("demo-steps-basic-content");
      const value = page.getByTestId("demo-steps-basic-value");

      await getSectionButton(page, "basic", "Avançar").click();

      await expect(getCurrentStep(steps)).toHaveText("Endereço");
      await expect(getStep(steps, "Dados pessoais")).toContainClass("v-stepper-item--complete");
      await expect(content.getByText("Rua, número, bairro e CEP")).toBeVisible();
      await expect(content.getByText("Nome, data de nascimento e documentos")).toBeHidden();
      await expect(value).toHaveText("Passo atual: endereco");

      await getSectionButton(page, "basic", "Avançar").click();

      await expect(getCurrentStep(steps)).toHaveText("Confirmação");
      await expect(getSectionButton(page, "basic", "Avançar")).toBeDisabled();

      await getSectionButton(page, "basic", "Voltar").click();

      await expect(getCurrentStep(steps)).toHaveText("Endereço");
      await expect(getStep(steps, "Endereço")).toContainClass("v-stepper-item--complete");
      await expect(value).toHaveText("Passo atual: endereco");
    });

    test("doesn't let the steps be clicked without navigable", async ({ page }) => {
      const steps = page.getByTestId("demo-steps-basic");

      await getSectionButton(page, "basic", "Avançar").click();

      for (const name of ["Dados pessoais", "Endereço", "Confirmação"]) {
        await expect(getStep(steps, name)).toBeDisabled();
      }
    });

    test("goes back to a complete step when it's clicked, with navigable", async ({ page }) => {
      const steps = page.getByTestId("demo-steps-navigable");
      const value = page.getByTestId("demo-steps-navigable-value");

      await getSectionButton(page, "navigable", "Avançar").click();
      await getSectionButton(page, "navigable", "Avançar").click();

      await expect(getStep(steps, "Dados pessoais")).toBeEnabled();
      await expect(getStep(steps, "Endereço")).toBeEnabled();
      await expect(getStep(steps, "Confirmação")).toBeDisabled();

      await getStep(steps, "Dados pessoais").click();

      await expect(getCurrentStep(steps)).toHaveText("Dados pessoais");
      await expect(
        page.getByTestId("demo-steps-navigable-content").getByText(/^Nome, data de nascimento/),
      ).toBeVisible();
      await expect(value).toHaveText("Passo atual: dados");

      await getStep(steps, "Endereço").click();

      await expect(getCurrentStep(steps)).toHaveText("Endereço");
      await expect(value).toHaveText("Passo atual: endereco");
    });

    test("numbers the steps without an icon, and binds them to the contents by position", async ({
      page,
    }) => {
      const steps = page.getByTestId("demo-steps-index");
      const avatars = steps.locator(".v-stepper-item__avatar");

      await expect(avatars).toHaveText(["", "2", "3"]);
      await expect(avatars.first().locator("svg")).toBeVisible();
      await expect(getCurrentStep(steps)).toHaveText(/Pagamento$/);
      await expect(page.getByTestId("demo-steps-index-content")).toHaveText(
        "Informe a forma de pagamento",
      );
      await expect(page.getByTestId("demo-steps-index-value")).toHaveText("Passo atual: 1");
    });

    test("matches the accessible snapshot of the basic demo", async ({ page }) => {
      await expect(getBasicDemo(page)).toMatchAriaSnapshot();
    });
  });

  test.describe("accessibility", () => {
    test("has no violations", async ({ page }) => {
      await expectNoA11yViolations(page);
    });

    test("has no violations with complete steps that can be clicked", async ({ page }) => {
      await getSectionButton(page, "navigable", "Avançar").click();
      await getSectionButton(page, "navigable", "Avançar").click();
      await expect(getCurrentStep(page.getByTestId("demo-steps-navigable"))).toHaveText(
        "Confirmação",
      );
      await waitForAnimations(page);

      await expectNoA11yViolations(page);
    });
  });

  test.describe("UI consistency", () => {
    test("matches last screenshot", async ({ page }) => {
      await expect(page).toHaveScreenshot({ fullPage: true });
    });

    test("matches last screenshot with complete steps that can be clicked", async ({ page }) => {
      await getSectionButton(page, "navigable", "Avançar").click();
      await getSectionButton(page, "navigable", "Avançar").click();
      await getStep(page.getByTestId("demo-steps-navigable"), "Endereço").click();
      await expect(getCurrentStep(page.getByTestId("demo-steps-navigable"))).toHaveText("Endereço");
      // Moves the mouse away from the clicked step, so the screenshot doesn't take its hover
      await page.mouse.move(0, 0);
      await waitForAnimations(page);

      await expect(page.getByTestId("demo-steps-navigable-section")).toHaveScreenshot();
    });
  });
});

function getStep(steps: Locator, name: string) {
  return steps.getByRole("button", { name });
}

function getCurrentStep(steps: Locator) {
  return steps.locator('[aria-current="step"]');
}

function getSectionButton(page: Page, demo: string, name: string) {
  return page.getByTestId(`demo-steps-${demo}-section`).getByRole("button", { name, exact: true });
}

function getBasicDemo(page: Page) {
  return page.locator(".demo").filter({ has: page.getByTestId("demo-steps-basic") });
}
