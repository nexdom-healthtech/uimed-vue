import { required } from "@/composables/inputs/rules.ts";
import FieldLoader from "@/components/inputs/field-loader.vue";
import OtpField from "@/components/inputs/otp-field/otp-field.vue";
import type { OtpFieldProps } from "@/components/inputs/otp-field/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";
import { flushPromises, mount } from "@vue/test-utils";
import { defineComponent, h, ref } from "vue";
import { VForm, VInput, VLabel, VOtpInput, VProgressLinear } from "vuetify/components";

const testId = "otp-field-test-id";
const styleValue = "random-style";
const classValue = "random-class";

describe("OtpField", () => {
  it("should wrap the OTP input in an input with the given data-testid", () => {
    const wrapper = mountOtpField();

    expect(findVInput(wrapper).exists()).toBe(true);
    expect(findVOtpInput(wrapper).exists()).toBe(true);
    expect(wrapper.attributes("data-testid")).toBe(testId);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountOtpField();

    expect(wrapper.attributes("style")).toBeUndefined();
    expect(wrapper.attributes("class")).not.toContain(classValue);
    expect(findInput(wrapper).attributes("style")).toBeUndefined();
  });

  it("should render one outlined box per character, 6 by default", async () => {
    const wrapper = mountOtpField();

    expect(wrapper.findAll(".v-otp-input .v-field")).toHaveLength(6);
    expect(wrapper.findAll(".v-field--variant-outlined")).toHaveLength(6);

    await wrapper.setProps({ length: 4 });

    expect(findVOtpInput(wrapper).props("length")).toBe(4);
    expect(wrapper.findAll(".v-otp-input .v-field")).toHaveLength(4);
  });

  it("should let the device fill in the code it receives", () => {
    const input = findInput(mountOtpField());

    expect(input.attributes("autocomplete")).toBe("one-time-code");
    expect(input.attributes("type")).toBe("text");
  });

  describe("type", () => {
    it("should accept only digits with the numeric keyboard by default", () => {
      const wrapper = mountOtpField();

      expect(findVOtpInput(wrapper).props("pattern")).toBe("numeric");
      expect(findInput(wrapper).attributes("inputmode")).toBe("numeric");
    });

    it("should accept letters and digits with the text keyboard when text", () => {
      const wrapper = mountOtpField({ type: "text" });

      expect(findVOtpInput(wrapper).props("pattern")).toBe("alphanumeric");
      expect(findInput(wrapper).attributes("inputmode")).toBe("text");
    });

    it.each<[OtpFieldProps["type"], string, string]>([
      ["number", "1a2 b3-4!56789", "123456"],
      ["text", "aB-3 ç dé9X1", "aB3d9X"],
    ])(
      'should keep, of type "%s", only the accepted characters of "%s"',
      async (type, typed, value) => {
        const wrapper = mountOtpField({ type });

        await typeText(wrapper, typed);

        expect(findInput(wrapper).element.value).toBe(value);
        expect(wrapper.emitted("update:modelValue")).toEqual([[value]]);
      },
    );
  });

  describe("modelValue", () => {
    it("should be an empty string by default", () => {
      const wrapper = mountOtpField();

      expect(wrapper.props("modelValue")).toBe("");
      expect(findVOtpInput(wrapper).props("modelValue")).toBe("");
      expect(findVInput(wrapper).props("modelValue")).toBe("");
    });

    it("should show the value in the boxes and validate it", () => {
      const wrapper = mountOtpField({ modelValue: "123" });

      expect(findVOtpInput(wrapper).props("modelValue")).toBe("123");
      expect(findVInput(wrapper).props("modelValue")).toBe("123");
      expect(findInput(wrapper).element.value).toBe("123");
      expect(wrapper.findAll(".v-otp-input__field").map((field) => field.text())).toEqual([
        "1",
        "2",
        "3",
        "",
        "",
        "",
      ]);
    });

    it("should emit the typed code", async () => {
      const wrapper = mountOtpField({ modelValue: "12" });

      await typeText(wrapper, "123");

      expect(wrapper.emitted("update:modelValue")).toEqual([["123"]]);
    });

    it("should validate a value out of the type or longer than the length as invalid", async () => {
      const wrapper = mountOtpField({ modelValue: "12a456" });

      expect(await findVInput(wrapper).vm.validate()).toEqual(["Valor inválido"]);

      await wrapper.setProps({ modelValue: "1234567" });
      expect(await findVInput(wrapper).vm.validate()).toEqual(["Valor inválido"]);
      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    });
  });

  describe("complete", () => {
    it("should emit the code when the user fills its last character", async () => {
      const wrapper = mountOtpField({ modelValue: "12345" });

      await typeText(wrapper, "12345");
      expect(wrapper.emitted("complete")).toBeUndefined();

      await typeText(wrapper, "123456");
      expect(wrapper.emitted("complete")).toEqual([["123456"]]);
    });

    it("should emit the code when the user pastes it", async () => {
      const wrapper = mountOtpField();

      await paste(wrapper, "123-456");

      expect(wrapper.emitted("update:modelValue")).toEqual([["123456"]]);
      expect(wrapper.emitted("complete")).toEqual([["123456"]]);
    });

    it("should not emit when the app sets the model", async () => {
      const wrapper = mountOtpField();

      await wrapper.setProps({ modelValue: "123456" });
      await flushPromises();

      expect(findInput(wrapper).element.value).toBe("123456");
      expect(wrapper.emitted("complete")).toBeUndefined();
    });

    it("should not emit Vuetify's own events", async () => {
      const wrapper = mountOtpField();

      await typeText(wrapper, "123456");

      expect(findVOtpInput(wrapper).emitted("finish")).toEqual([["123456"]]);
      expect(Object.keys(wrapper.emitted())).not.toContain("finish");
    });
  });

  describe("label", () => {
    it("should show the label and name the input with it", () => {
      const wrapper = mountOtpField({ label: "Código" });

      expect(wrapper.findComponent(VLabel).props("text")).toBe("Código");
      expect(findInput(wrapper).attributes("aria-label")).toBe("Código");
      expect(findInput(wrapper).attributes("aria-labelledby")).toBeUndefined();
    });

    it.each([undefined, ""])("should name the input in pt-BR with the label %j", (label) => {
      const wrapper = mountOtpField({ label });

      expect(wrapper.findComponent(VLabel).exists()).toBe(false);
      expect(findInput(wrapper).attributes("aria-label")).toBe("Insira o código de verificação");
    });
  });

  describe("hint", () => {
    it("should show the hint only while the field has the focus", async () => {
      const wrapper = mountOtpField({ hint: "Enviamos o código" });
      const vInput = findVInput(wrapper);

      expect(vInput.props("hint")).toBe("Enviamos o código");
      expect(vInput.props("focused")).toBe(false);
      expect(wrapper.text()).not.toContain("Enviamos o código");

      await findInput(wrapper).trigger("focus");
      expect(vInput.props("focused")).toBe(true);
      expect(wrapper.text()).toContain("Enviamos o código");

      await findInput(wrapper).trigger("blur");
      expect(vInput.props("focused")).toBe(false);
    });

    it("should describe the input with the messages", () => {
      const wrapper = mountOtpField({ hint: "Enviamos o código" });
      const messagesId = wrapper.find(".v-input__details").attributes("id");

      expect(messagesId).toBeTruthy();
      expect(findInput(wrapper).attributes("aria-describedby")).toBe(messagesId);
    });
  });

  describe("required and validation", () => {
    it("should generate the required rule", async () => {
      const wrapper = mountOtpField({ required: true });
      const vInput = findVInput(wrapper);

      expect(vInput.props("rules")).toHaveLength(3);
      expect(vInput.props("rules")).toContain(required);
      expect(await vInput.vm.validate()).toEqual(["Campo obrigatório"]);
    });

    it("should only validate the code by default", async () => {
      const vInput = findVInput(mountOtpField());

      expect(vInput.props("rules")).toHaveLength(2);
      expect(vInput.props("rules")).not.toContain(required);
      expect(await vInput.vm.validate()).toEqual([]);
    });

    it("should show the error and mark the boxes and the input as invalid", async () => {
      const wrapper = mountOtpField({ modelValue: "123" });
      const input = findInput(wrapper);
      expect(findVOtpInput(wrapper).props("error")).toBe(false);
      expect(input.attributes("aria-invalid")).toBeUndefined();

      await findVInput(wrapper).vm.validate();
      await flushPromises();

      expect(wrapper.text()).toContain("Valor incompleto");
      expect(findVOtpInput(wrapper).props("error")).toBe(true);
      expect(wrapper.findAll(".v-field--error")).toHaveLength(6);
      expect(input.attributes("aria-invalid")).toBe("true");
      expect(wrapper.findComponent(FieldLoader).props("color")).toBe("error");
    });

    it("should validate after typing", async () => {
      const wrapper = mountOtpField();
      // Lets the validation of the mount finish, so it doesn't overwrite the one of the typing
      await flushPromises();

      await typeText(wrapper, "12");

      expect(wrapper.text()).toContain("Valor incompleto");
    });

    it("should block the submission of the form while invalid", async () => {
      const form = mountInForm({ required: true });

      expect(await form.findComponent(VForm).vm.validate()).toMatchObject({
        valid: false,
        errors: [{ errorMessages: ["Campo obrigatório"] }],
      });

      await typeText(form, "123");
      expect(await form.findComponent(VForm).vm.validate()).toMatchObject({
        valid: false,
        errors: [{ errorMessages: ["Valor incompleto"] }],
      });

      await typeText(form, "123456");
      expect(await form.findComponent(VForm).vm.validate()).toMatchObject({ valid: true });
    });
  });

  describe("disabled", () => {
    it("should disable the input and the field", async () => {
      const wrapper = mountOtpField();
      expect(findInput(wrapper).attributes("disabled")).toBeUndefined();
      expect(findVInput(wrapper).props("disabled")).toBe(false);

      await wrapper.setProps({ disabled: true });

      expect(findInput(wrapper).attributes("disabled")).toBeDefined();
      expect(findVOtpInput(wrapper).props("disabled")).toBe(true);
      expect(findVInput(wrapper).props("disabled")).toBe(true);
    });
  });

  describe("editing", () => {
    it("should let pasting and Ctrl+Backspace edit the value", async () => {
      const wrapper = mountOtpField({ modelValue: "123456" });

      await pressDelete(wrapper, "Backspace");
      expect(wrapper.emitted("update:modelValue")).toEqual([[""]]);

      await paste(wrapper, "654321");
      expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["654321"]);
    });
  });

  describe("loading", () => {
    it("should show the field's loader without Vuetify's overlay and mark the input as busy", async () => {
      const wrapper = mountOtpField();
      await wrapper.setProps({ loading: true });

      const loader = wrapper.findComponent(FieldLoader);
      expect(loader.props("isActive")).toBe(true);
      expect(loader.props("absolute")).toBe(true);
      expect(loader.props("color")).toBeUndefined();
      expect(findVOtpInput(wrapper).props("loading")).toBe(false);
      expect(findInput(wrapper).attributes("aria-busy")).toBe("true");
    });

    it("should keep the loader inactive and the input not busy by default", () => {
      const wrapper = mountOtpField();

      expect(wrapper.findComponent(FieldLoader).props("isActive")).toBe(false);
      expect(wrapper.findAllComponents(VProgressLinear).every((bar) => !bar.props("active"))).toBe(
        true,
      );
      expect(findInput(wrapper).attributes("aria-busy")).toBeUndefined();
    });
  });
});

function mountOtpField(props: Partial<OtpFieldProps> & { modelValue?: string } = {}) {
  return mount(OtpField, {
    props,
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

function mountInForm(props: Partial<OtpFieldProps>) {
  const Form = defineComponent(() => {
    const code = ref("");
    return () =>
      h(VForm, null, () =>
        h(OtpField, {
          ...props,
          modelValue: code.value,
          "onUpdate:modelValue": (value: string) => (code.value = value),
        }),
      );
  });

  return mount(Form, { global: { plugins: [vueTestUtilsPluginUimed()] } });
}

type Wrapper = ReturnType<typeof mount>;

function findVInput(wrapper: Wrapper) {
  return wrapper.findComponent(VInput);
}

function findVOtpInput(wrapper: Wrapper) {
  return wrapper.findComponent(VOtpInput);
}

function findInput(wrapper: Wrapper) {
  return wrapper.find<HTMLInputElement>("input.v-otp-input__input");
}

// Vue's invoker ignores events not newer than its listener (`e._vts <= invoker.attached`), and the
// fake timers freeze the clock
function advanceClock() {
  vi.setSystemTime(Date.now() + 1);
}

async function typeText(wrapper: Wrapper, value: string) {
  const input = findInput(wrapper).element;
  input.value = value;
  advanceClock();
  input.dispatchEvent(new InputEvent("input", { inputType: "insertText", bubbles: true }));
  await flushPromises();
}

async function paste(wrapper: Wrapper, text: string) {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
  advanceClock();
  findInput(wrapper).element.dispatchEvent(event);
  await flushPromises();
}

async function pressDelete(wrapper: Wrapper, key: string) {
  advanceClock();
  findInput(wrapper).element.dispatchEvent(
    new KeyboardEvent("keydown", { key, ctrlKey: true, bubbles: true, cancelable: true }),
  );
  await flushPromises();
}
