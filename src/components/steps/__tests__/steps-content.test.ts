import { VStepperWindow, VStepperWindowItem } from "vuetify/components";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import StepsContent from "@/components/steps/steps-content.vue";
import StepsItem from "@/components/steps/steps-item.vue";
import type { StepsValue } from "@/components/steps/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

const testId = "steps-content-test-id";
const styleValue = "random-style";
const classValue = "random-class";

describe("StepsContent", () => {
  it("should exist", () => {
    const wrapper = mountStepsContent();
    expect(wrapper.exists()).toBeTruthy();
  });

  it("should contain primary component, with its items inside", () => {
    const wrapper = mountStepsContent();
    expect(findVStepperWindow(wrapper).exists()).toBeTruthy();
    expect(findVStepperWindow(wrapper).findAllComponents(VStepperWindowItem)).toHaveLength(2);
  });

  it('should inherit "data-testid" attribute on the v-stepper-window', () => {
    const wrapper = mountStepsContent();
    expect(findVStepperWindow(wrapper).attributes("data-testid")).toBe(testId);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountStepsContent();
    expect(findVStepperWindow(wrapper).attributes("style")).toBeUndefined();
    expect(findVStepperWindow(wrapper).classes()).not.toContain(classValue);
  });

  describe("props", () => {
    describe("modelValue", () => {
      it("should display the item of the given value", () => {
        const wrapper = mountStepsContent("address");

        expect(wrapper.text()).toBe("Endereço");
      });

      it("should display another item when it changes", async () => {
        const wrapper = mountStepsContent("data");
        await wrapper.setProps({ modelValue: "address" });
        await vi.runAllTimersAsync();

        expect(findVisibleItems(wrapper).map((item) => item.text())).toEqual(["Endereço"]);
      });

      // The content never changes its item by itself (the USteps changes the current step): this covers
      // the v-model contract
      it("should emit the value the window selects", async () => {
        const wrapper = mountStepsContent("data");
        findVStepperWindow(wrapper).vm.$emit("update:modelValue", "address");
        await nextTick();

        expect(wrapper.emitted("update:modelValue")).toEqual([["address"]]);
      });

      it("should display no item when empty", () => {
        const wrapper = mountStepsContent();

        expect(wrapper.text()).toBe("");
      });
    });
  });
});

const items = {
  components: { StepsItem },
  template: `
    <steps-item value="data">Dados</steps-item>
    <steps-item value="address">Endereço</steps-item>
  `,
};

function mountStepsContent(modelValue?: StepsValue) {
  return mount(StepsContent, {
    props: { modelValue },
    attrs: {
      "data-testid": testId,
      style: styleValue,
      class: classValue,
    },
    slots: { default: items },
    global: {
      plugins: [vueTestUtilsPluginUimed()],
      stubs: { transition: false },
    },
  });
}

function findVStepperWindow(wrapper: ReturnType<typeof mountStepsContent>) {
  return wrapper.findComponent(VStepperWindow);
}

function findVisibleItems(wrapper: ReturnType<typeof mountStepsContent>) {
  return wrapper
    .findAllComponents(VStepperWindowItem)
    .filter((item) => (item.element as HTMLElement).style.display !== "none");
}
