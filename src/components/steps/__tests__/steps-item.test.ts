import { VStepperWindowItem } from "vuetify/components";
import { mount } from "@vue/test-utils";
import { defineComponent } from "vue";
import StepsContent from "@/components/steps/steps-content.vue";
import StepsItem from "@/components/steps/steps-item.vue";
import type { StepsItemProps, StepsValue } from "@/components/steps/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

const testId = "steps-item-test-id";
const styleValue = "random-style";
const classValue = "random-class";

describe("StepsItem", () => {
  it("should exist", () => {
    const wrapper = mountStepsItem({ value: "data" }, "data");
    expect(wrapper.findComponent(StepsItem).exists()).toBeTruthy();
  });

  it("should contain primary component", () => {
    const wrapper = mountStepsItem({ value: "data" }, "data");
    expect(findVStepperWindowItem(wrapper).exists()).toBeTruthy();
  });

  it('should inherit "data-testid" attribute on the v-stepper-window-item', () => {
    const wrapper = mountStepsItem({ value: "data" }, "data");
    expect(findVStepperWindowItem(wrapper).attributes("data-testid")).toBe(testId);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountStepsItem({ value: "data" }, "data");
    expect(findVStepperWindowItem(wrapper).attributes("style")).toBeUndefined();
    expect(findVStepperWindowItem(wrapper).classes()).not.toContain(classValue);
  });

  describe("props", () => {
    describe("value", () => {
      it("should forward to the underlying component", () => {
        const wrapper = mountStepsItem({ value: "data" });
        expect(findVStepperWindowItem(wrapper).props("value")).toBe("data");
      });

      it("should be displayed when its step is the current one", () => {
        const wrapper = mountStepsItem({ value: "data" }, "data");
        expect(wrapper.text()).toBe("Test Content");
      });

      it("should take its position as the value when not set", () => {
        const wrapper = mountStepsItem({}, 0);
        expect(findVStepperWindowItem(wrapper).props("value")).toBeUndefined();
        expect(wrapper.text()).toBe("Test Content");
      });
    });
  });

  describe("slots", () => {
    describe("default", () => {
      it("should render the content only when its step is reached for the first time", async () => {
        const wrapper = mountStepsItem({ value: "data" }, "other");
        expect(wrapper.text()).toBe("");

        await wrapper.setProps({ modelValue: "data" });
        expect(wrapper.text()).toBe("Test Content");
      });

      it("should keep the content rendered, hidden, when another step is the current one", async () => {
        const wrapper = mountStepsItem({ value: "data" }, "data");
        await wrapper.setProps({ modelValue: "other" });
        await vi.runAllTimersAsync();

        expect(wrapper.text()).toBe("Test Content");
        expect((findVStepperWindowItem(wrapper).element as HTMLElement).style.display).toBe("none");
      });
    });
  });
});

/** Mounts the item inside a `UStepsContent`, where it must be placed. */
function mountStepsItem(props: StepsItemProps = {}, modelValue?: StepsValue) {
  return mount(StepsContent, {
    props: { modelValue },
    slots: {
      default: defineComponent({
        components: { StepsItem },
        setup: () => ({ props, testId, styleValue, classValue }),
        template: `
          <steps-item
            v-bind="props"
            :data-testid="testId"
            :style="styleValue"
            :class="classValue"
          >Test Content</steps-item>
        `,
      }),
    },
    global: {
      plugins: [vueTestUtilsPluginUimed()],
      stubs: { transition: false },
    },
  });
}

function findVStepperWindowItem(wrapper: ReturnType<typeof mountStepsItem>) {
  return wrapper.findComponent(VStepperWindowItem);
}
