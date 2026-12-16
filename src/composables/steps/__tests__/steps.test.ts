import { ref } from "vue";
import type { StepsItem, StepsValue } from "@/components/steps/types.ts";
import { useCurrentStep } from "@/composables/steps/steps.ts";

const items: StepsItem[] = [
  { title: "Dados", value: "data" },
  { title: "Endereço", value: "address" },
];

describe("useCurrentStep", () => {
  it("should find the position of the step of the given value", () => {
    expect(useCurrentStep(items, "address").value).toBe(1);
  });

  it("should take the position of the steps without value as their value", () => {
    expect(useCurrentStep([{ title: "Dados" }, { title: "Endereço" }], 1).value).toBe(1);
  });

  it("should not take the position of the steps with a value", () => {
    expect(useCurrentStep(items, 0).value).toBe(-1);
  });

  it("should find no step when the value is empty or unknown", () => {
    expect(useCurrentStep(items, undefined).value).toBe(-1);
    expect(useCurrentStep(items, "other").value).toBe(-1);
  });

  it("should react to changes of the value and of the items", () => {
    const value = ref<StepsValue>("data");
    const steps = ref(items);
    const current = useCurrentStep(steps, value);
    expect(current.value).toBe(0);

    value.value = "address";
    expect(current.value).toBe(1);

    steps.value = [{ title: "Endereço", value: "address" }];
    expect(current.value).toBe(0);
  });
});
