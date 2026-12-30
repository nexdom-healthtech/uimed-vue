import * as components from "@/components/index.ts";

describe("components", () => {
  it("should be defined", () => {
    expect(components).not.toBeUndefined();
    expect(Object.keys(components).length).toBeGreaterThan(0);
  });

  it("should avoid breaking changes", () => {
    expect(components.UMain).not.toBeUndefined();
    expect(components.UButton).not.toBeUndefined();
    expect(components.UChips).not.toBeUndefined();
    expect(components.UIconButton).not.toBeUndefined();
    expect(components.UTextField).not.toBeUndefined();
    expect(components.UDateTimeField).not.toBeUndefined();
    expect(components.UFileField).not.toBeUndefined();
    expect(components.UDiagram).not.toBeUndefined();
    expect(components.UMaskField).not.toBeUndefined();
    expect(components.UOtpField).not.toBeUndefined();
    expect(components.URadio).not.toBeUndefined();
    expect(components.UContainer).not.toBeUndefined();
    expect(components.URow).not.toBeUndefined();
    expect(components.UColumn).not.toBeUndefined();
    expect(components.UForm).not.toBeUndefined();
    expect(components.USectionContent).not.toBeUndefined();
    expect(components.USection).not.toBeUndefined();
    expect(components.UTable).not.toBeUndefined();
    expect(components.UAdvancedTable).not.toBeUndefined();
    expect(components.UTabs).not.toBeUndefined();
    expect(components.UTabsContent).not.toBeUndefined();
    expect(components.UTabsItem).not.toBeUndefined();
    expect(components.UTip).not.toBeUndefined();
    expect(components.USteps).not.toBeUndefined();
    expect(components.UStepsContent).not.toBeUndefined();
    expect(components.UStepsItem).not.toBeUndefined();
    expect(components.UDetails).not.toBeUndefined();
    expect(components.UDetailsItem).not.toBeUndefined();
    expect(components.UImg).not.toBeUndefined();
    expect(components.ULink).not.toBeUndefined();
    expect(components.UDataSet).not.toBeUndefined();
    expect(components.UDataSetItem).not.toBeUndefined();
    expect(components.UDialog).not.toBeUndefined();
    expect(components.USideContent).not.toBeUndefined();
    expect(components.UPageTransition).not.toBeUndefined();
    expect(components.UAlert).not.toBeUndefined();
  });

  it("should prefix every exported component with 'U'", () => {
    for (const name of Object.keys(components)) {
      expect(name).toMatch(/^U[A-Z]/);
    }
  });
});
