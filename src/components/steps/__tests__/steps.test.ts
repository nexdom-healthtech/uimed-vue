import { VDivider, VStepper, VStepperItem, VStepperWindow } from "vuetify/components";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import Steps from "@/components/steps/steps.vue";
import type { StepsItem, StepsValue } from "@/components/steps/types.ts";
import { icons } from "@/consts/icons.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

const testId = "steps-test-id";
const styleValue = "random-style";
const classValue = "random-class";

const items: StepsItem[] = [
  { title: "Dados", value: "data", icon: "account", complete: true },
  { title: "Endereço", value: "address", icon: "home", complete: true },
  { title: "Contato", value: "contact", icon: "info" },
];

describe("Steps", () => {
  it("should exist", () => {
    const wrapper = mountSteps();
    expect(wrapper.exists()).toBeTruthy();
  });

  it("should contain primary component, without a window of its own", () => {
    const wrapper = mountSteps();
    expect(findVStepper(wrapper).exists()).toBeTruthy();
    expect(wrapper.findComponent(VStepperWindow).exists()).toBeFalsy();
  });

  it('should inherit "data-testid" attribute on the v-stepper', () => {
    const wrapper = mountSteps();
    expect(findVStepper(wrapper).attributes("data-testid")).toBe(testId);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountSteps();
    expect(findVStepper(wrapper).attributes("style")).toBeUndefined();
    expect(findVStepper(wrapper).classes()).not.toContain(classValue);
  });

  it("should keep the underlying component's actions hidden", () => {
    const wrapper = mountSteps();
    expect(wrapper.find(".v-stepper-actions").exists()).toBeFalsy();
  });

  describe("props", () => {
    describe("items", () => {
      it("should render a step with the title and value of each item", () => {
        const wrapper = mountSteps();
        const steps = findVStepperItems(wrapper);

        expect(steps.map((step) => step.find(".v-stepper-item__title").text())).toEqual([
          "Dados",
          "Endereço",
          "Contato",
        ]);
        expect(steps.map((step) => step.props("value"))).toEqual(["data", "address", "contact"]);
      });

      it("should separate the steps with dividers", () => {
        const wrapper = mountSteps();
        expect(wrapper.findAllComponents(VDivider)).toHaveLength(2);
      });

      it("should draw the icon of each step that isn't complete", () => {
        const wrapper = mountSteps();

        expect(getIconPaths(wrapper)).toEqual([icons.complete, icons.complete, icons.info]);
      });

      it("should draw the check on the complete steps, and nothing else on them", () => {
        const wrapper = mountSteps({
          items: [
            { title: "Dados", complete: true },
            { title: "Endereço", icon: "home", complete: true },
          ],
        });

        expect(getIconPaths(wrapper)).toEqual([icons.complete, icons.complete]);
        expect(getAvatarTexts(wrapper)).toEqual(["", ""]);
      });

      it("should number the steps without an icon, from 1, whatever their value", () => {
        const wrapper = mountSteps({
          items: [
            { title: "Dados", value: "data" },
            { title: "Endereço", icon: "home" },
            { title: "Contato" },
          ],
        });

        expect(getAvatarTexts(wrapper)).toEqual(["1", "", "3"]);
        expect(getIconPaths(wrapper)).toEqual([icons.home]);
      });

      it("should leave the value of the steps unset when the items have none", () => {
        const wrapper = mountSteps({ items: [{ title: "Dados" }, { title: "Endereço" }] });

        expect(findVStepperItems(wrapper).map((step) => step.props("value"))).toEqual([
          undefined,
          undefined,
        ]);
      });

      it("should color the steps with the primary", () => {
        const wrapper = mountSteps();

        for (const step of findVStepperItems(wrapper)) {
          expect(step.props("color")).toBe("primary");
        }
      });

      it("should update the steps when the items change", async () => {
        const wrapper = mountSteps();
        await wrapper.setProps({ items: [{ title: "Outro", value: "other" }] });

        expect(findVStepperItems(wrapper).map((step) => step.props("title"))).toEqual(["Outro"]);
      });
    });

    describe("modelValue", () => {
      it("should mark the step of the given value as the current step", async () => {
        const wrapper = mountSteps({ modelValue: "address" });
        await nextTick();

        expect(getCurrentStates(wrapper)).toEqual([undefined, "step", undefined]);
        expect(getSelectedStates(wrapper)).toEqual([false, true, false]);
      });

      it("should make the first step the current one when empty, emitting its value", async () => {
        const wrapper = mountSteps();
        await vi.runAllTimersAsync();

        expect(getCurrentStates(wrapper)).toEqual(["step", undefined, undefined]);
        expect(wrapper.emitted("update:modelValue")).toEqual([["data"]]);
      });

      it("should emit the position of the first step when the items have no value", async () => {
        const wrapper = mountSteps({ items: [{ title: "Dados" }, { title: "Endereço" }] });
        await vi.runAllTimersAsync();

        expect(getCurrentStates(wrapper)).toEqual(["step", undefined]);
        expect(wrapper.emitted("update:modelValue")).toEqual([[0]]);
      });

      it("should mark another step as the current one when it changes", async () => {
        const wrapper = mountSteps({ modelValue: "data" });
        await wrapper.setProps({ modelValue: "contact" });
        await nextTick();

        expect(getCurrentStates(wrapper)).toEqual([undefined, undefined, "step"]);
      });
    });

    describe("navigable", () => {
      it("should keep every step disabled by default", () => {
        const wrapper = mountSteps({ modelValue: "contact" });

        expect(getDisabledStates(wrapper)).toEqual([true, true, true]);
      });

      it("should enable only the complete steps", () => {
        const wrapper = mountSteps({ modelValue: "contact", navigable: true });

        expect(getDisabledStates(wrapper)).toEqual([false, false, true]);
      });
    });
  });

  describe("behavior", () => {
    it("should emit the value of a complete step when it's clicked, if navigable", async () => {
      const wrapper = mountSteps({ modelValue: "contact", navigable: true });
      await findVStepperItems(wrapper)[0]!.trigger("click");

      expect(wrapper.emitted("update:modelValue")).toEqual([["data"]]);
      expect(getCurrentStates(wrapper)).toEqual(["step", undefined, undefined]);
    });

    it("should emit the position of a step without value when it's clicked", async () => {
      const wrapper = mountSteps({
        items: [{ title: "Dados", complete: true }, { title: "Endereço" }],
        modelValue: 1,
        navigable: true,
      });
      await findVStepperItems(wrapper)[0]!.trigger("click");

      expect(wrapper.emitted("update:modelValue")).toEqual([[0]]);
    });

    it("should keep the check on a complete step that becomes the current one", async () => {
      const wrapper = mountSteps({ modelValue: "data", navigable: true });
      await nextTick();

      expect(getIconPaths(wrapper)[0]).toBe(icons.complete);
    });
  });
});

function mountSteps(
  props: { items?: StepsItem[]; modelValue?: StepsValue; navigable?: boolean } = {},
) {
  return mount(Steps, {
    props: { items, ...props },
    attrs: {
      "data-testid": testId,
      style: styleValue,
      class: classValue,
    },
    global: {
      plugins: [vueTestUtilsPluginUimed()],
    },
  });
}

function findVStepper(wrapper: ReturnType<typeof mountSteps>) {
  return wrapper.findComponent(VStepper);
}

function findVStepperItems(wrapper: ReturnType<typeof mountSteps>) {
  return wrapper.findAllComponents(VStepperItem);
}

function getIconPaths(wrapper: ReturnType<typeof mountSteps>) {
  return wrapper.findAll(".v-stepper-item__avatar path").map((path) => path.attributes("d"));
}

function getAvatarTexts(wrapper: ReturnType<typeof mountSteps>) {
  return wrapper.findAll(".v-stepper-item__avatar").map((avatar) => avatar.text());
}

function getCurrentStates(wrapper: ReturnType<typeof mountSteps>) {
  return findVStepperItems(wrapper).map((step) => step.attributes("aria-current"));
}

function getSelectedStates(wrapper: ReturnType<typeof mountSteps>) {
  return findVStepperItems(wrapper).map((step) => step.classes("v-stepper-item--selected"));
}

function getDisabledStates(wrapper: ReturnType<typeof mountSteps>) {
  return findVStepperItems(wrapper).map((step) => step.attributes("disabled") !== undefined);
}
