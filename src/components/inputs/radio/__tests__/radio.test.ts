import Radio from "@/components/inputs/radio/radio.vue";
import type { RadioItem, RadioProps } from "@/components/inputs/radio/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { VForm, VRadioGroup } from "vuetify/components";

const testId = "radio-test-id";
const styleValue = "random-style";
const classValue = "random-class";
const label = "Tipo de pessoa";
const items: RadioItem<unknown>[] = [
  { label: "Física", value: "F" },
  { label: "Jurídica", value: "J" },
];

describe("Radio", () => {
  it("should render the group with the given data-testid", () => {
    const wrapper = mountRadio();

    expect(findGroup(wrapper).exists()).toBe(true);
    expect(wrapper.attributes("data-testid")).toBe(testId);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountRadio();

    expect(wrapper.attributes("style")).toBeUndefined();
    expect(wrapper.attributes("class")).not.toContain(classValue);
  });

  it("should name the group of options with the label", () => {
    const wrapper = mountRadio();
    const labelId = wrapper.find("[role='radiogroup']").attributes("aria-labelledby");

    expect(wrapper.find(`[id='${labelId}']`).text()).toBe(label);
  });

  describe("items", () => {
    it("should render one named option per item, in the same group", async () => {
      const wrapper = mountRadio();
      const inputs = findInputs(wrapper);

      expect(wrapper.findAll(".v-radio").map((radio) => radio.text())).toEqual([
        "Física",
        "Jurídica",
      ]);
      expect(inputs.map((input) => input.attributes("type"))).toEqual(["radio", "radio"]);
      expect(inputs[0].attributes("name")).toBeTruthy();
      expect(inputs[0].attributes("name")).toBe(inputs[1].attributes("name"));

      await wrapper.setProps({ items: [...items, { label: "Outra", value: "O" }] });

      expect(findInputs(wrapper)).toHaveLength(3);
    });

    it("should disable only the disabled items", () => {
      const wrapper = mountRadio({
        items: [items[0], { ...items[1], disabled: true }],
      });

      expect(getDisabled(wrapper)).toEqual([false, true]);
    });
  });

  describe("modelValue", () => {
    it("should have no option selected by default", () => {
      expect(getChecked(mountRadio())).toEqual([false, false]);
    });

    it.each<[string, unknown, unknown]>([
      ["strings", "F", "J"],
      ["booleans", true, false],
      ["numbers", 1, 0],
      ["objects", { id: 1 }, { id: 2 }],
    ])("should select and emit %s", async (_, first, second) => {
      const wrapper = mountRadio({
        modelValue: first,
        items: [
          { label: "Primeira", value: first },
          { label: "Segunda", value: second },
        ],
      });
      expect(getChecked(wrapper)).toEqual([true, false]);

      await findInputs(wrapper)[1].setValue(true);

      expect(wrapper.emitted("update:modelValue")).toEqual([[second]]);
      expect(getChecked(wrapper)).toEqual([false, true]);
    });
  });

  describe("vertical", () => {
    it("should display the options in a row by default, and in a column when vertical", async () => {
      const wrapper = mountRadio();
      expect(findGroup(wrapper).props("inline")).toBe(true);

      await wrapper.setProps({ vertical: true });

      expect(findGroup(wrapper).props("inline")).toBe(false);
    });
  });

  describe("disabled", () => {
    it("should disable every option, also the ones with disabled set to false", async () => {
      const wrapper = mountRadio({ items: [items[0], { ...items[1], disabled: false }] });
      expect(getDisabled(wrapper)).toEqual([false, false]);

      await wrapper.setProps({ disabled: true });

      expect(getDisabled(wrapper)).toEqual([true, true]);
    });
  });

  describe("required", () => {
    it("should tell assistive technologies that the field is required", async () => {
      const wrapper = mountRadio();
      const group = wrapper.find("[role='radiogroup']");
      expect(group.attributes("aria-required")).toBeUndefined();

      await wrapper.setProps({ required: true });

      expect(group.attributes("aria-required")).toBe("true");
    });

    it("should block the form until an option is selected, even one whose value is false", async () => {
      const form = mountInForm();
      const { validate } = form.findComponent(VForm).vm;

      expect(await validate()).toMatchObject({
        valid: false,
        errors: [{ errorMessages: ["Campo obrigatório"] }],
      });

      await findInputs(form)[1].setValue(true);

      expect(await validate()).toMatchObject({ valid: true });
    });
  });
});

function mountRadio(props?: Partial<RadioProps<unknown>> & { modelValue?: unknown }) {
  return mount(Radio<unknown>, {
    props: { label, items, ...props },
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

function mountInForm() {
  const Form = defineComponent(() => {
    const value = ref<boolean>();
    return () =>
      h(VForm, null, () =>
        h(Radio<boolean>, {
          label: "Possui convênio?",
          items: [
            { label: "Sim", value: true },
            { label: "Não", value: false },
          ],
          required: true,
          modelValue: value.value,
          "onUpdate:modelValue": (newValue?: boolean) => (value.value = newValue),
        }),
      );
  });

  return mount(Form, { global: { plugins: [vueTestUtilsPluginUimed()] } });
}

function findGroup(wrapper: VueWrapper) {
  return wrapper.findComponent(VRadioGroup);
}

function findInputs(wrapper: VueWrapper) {
  return wrapper.findAll<HTMLInputElement>("input");
}

function getChecked(wrapper: VueWrapper) {
  return findInputs(wrapper).map((input) => input.element.checked);
}

function getDisabled(wrapper: VueWrapper) {
  return findInputs(wrapper).map((input) => input.element.disabled);
}
