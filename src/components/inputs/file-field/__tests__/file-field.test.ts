import FileField from "@/components/inputs/file-field/file-field.vue";
import FieldLoader from "@/components/inputs/field-loader.vue";
import Form from "@/components/form/form.vue";
import { icons } from "@/consts/icons.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { h } from "vue";
import { VChip, VFileInput } from "vuetify/components";

const testId = "file-field-test-id";
const pdf = new File(["abc"], "laudo.pdf", { type: "application/pdf" });
const png = new File(["abcde"], "foto.png", { type: "image/png" });

describe("FileField", () => {
  it("should inherit only the test id", () => {
    const wrapper = mountFileField({}, { class: "random-class", style: "color: red" });

    expect(wrapper.attributes("data-testid")).toBe(testId);
    expect(wrapper.classes()).not.toContain("random-class");
    expect(wrapper.attributes("style")).toBeUndefined();
  });

  describe("selection", () => {
    it("should emit the selected file", async () => {
      const wrapper = mountFileField();
      await select(wrapper, [pdf]);

      expect(wrapper.emitted("update:modelValue")).toEqual([[pdf]]);
      expect(wrapper.emitted("update:modelValue")?.[0][0]).toBe(pdf);
    });

    it.each([true, ""])("should emit the list of files with multiple=%j", async (multiple) => {
      const wrapper = mountFileField({ multiple });
      expect(wrapper.find("input").attributes()).toHaveProperty("multiple");
      await select(wrapper, [pdf, png]);

      expect(wrapper.emitted("update:modelValue")).toEqual([[[pdf, png]]]);
    });

    it("should show each file as a chip, with its size", () => {
      const wrapper = mountFileField({ multiple: true, modelValue: [pdf, png] });

      expect(wrapper.findAllComponents(VChip).map((chip) => chip.text())).toEqual([
        "laudo.pdf (3 B)",
        "foto.png (5 B)",
      ]);
    });

    it("should count the files only with multiple", async () => {
      const wrapper = mountFileField({ multiple: true, modelValue: [pdf, png] });
      expect(wrapper.findComponent(VFileInput).props("counter")).toBe(true);
      expect(wrapper.find(".v-counter").text()).toBe("2 arquivo(s) (8 B no total)");

      await wrapper.setProps({ multiple: false, modelValue: pdf });
      expect(wrapper.findComponent(VFileInput).props("counter")).toBe(false);
      expect(wrapper.find(".v-counter").attributes("style")).toContain("display: none");
    });

    it("should describe the input with its messages and the selected files", async () => {
      const wrapper = mountFileField();
      const input = wrapper.find("input");
      const messagesId = `${input.attributes("id")}-messages`;
      expect(input.attributes("aria-describedby")).toBe(messagesId);
      expect(wrapper.find("[hidden]").exists()).toBe(false);

      await wrapper.setProps({ modelValue: pdf });
      const description = wrapper.find("[hidden]");
      expect(description.text()).toBe("Arquivo selecionado: laudo.pdf");
      expect(description.attributes("id")).toBe(`${input.attributes("id")}-files`);
      expect(input.attributes("aria-describedby")).toBe(
        `${messagesId} ${description.attributes("id")}`,
      );
      expect(wrapper.find(`[id="${messagesId}"]`).exists()).toBe(true);
    });
  });

  describe("clear", () => {
    it("should clear the file on click", async () => {
      const wrapper = mountFileField({ modelValue: pdf });
      await getClear(wrapper).trigger("click");
      await flushPromises();

      expect(wrapper.emitted("update:modelValue")).toEqual([[undefined]]);
    });

    it.each(["Enter", " "])("should clear the files with the key %j", async (key) => {
      const wrapper = mountFileField({ multiple: true, modelValue: [pdf] });
      const clear = getClear(wrapper);
      expect(clear.attributes("tabindex")).toBe("0");
      expect(clear.attributes("role")).toBe("button");

      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      clear.element.dispatchEvent(event);
      await flushPromises();

      expect(event.defaultPrevented).toBe(true);
      expect(wrapper.emitted("update:modelValue")).toEqual([[[]]]);
    });

    it("should ignore the other keys", async () => {
      const wrapper = mountFileField({ modelValue: pdf });
      await getClear(wrapper).trigger("keydown", { key: "a" });
      await flushPromises();

      expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    });

    it("should be named after the label", async () => {
      const wrapper = mountFileField({ modelValue: pdf });
      expect(getClear(wrapper).attributes("aria-label")).toBe("Limpar");

      await wrapper.setProps({ label: "Laudo" });
      expect(getClear(wrapper).attributes("aria-label")).toBe("Limpar Laudo");
    });

    it.each(["readonly", "disabled"])("should not be available while %s", (state) => {
      const wrapper = mountFileField({ modelValue: pdf, [state]: true });

      expect(wrapper.find(".v-field__clearable").exists()).toBe(false);
    });
  });

  describe("validation", () => {
    it("should keep a refused file, with an error", async () => {
      const wrapper = mountFileField({ accept: ".pdf" });
      await select(wrapper, [png]);
      await wrapper.setProps({ modelValue: png });
      await flushPromises();

      expect(wrapper.find("input").attributes("accept")).toBe(".pdf");
      expect(wrapper.emitted("update:modelValue")).toEqual([[png]]);
      expect(wrapper.findComponent(VChip).text()).toContain("foto.png");
      expect(wrapper.find(".v-messages").text()).toBe("Tipo de arquivo não permitido: foto.png");
    });

    it.each([
      ["without a required file", { required: true }, 0],
      ["with a refused file", { accept: ".pdf", modelValue: png }, 0],
      ["with a valid file", { required: true, accept: ".pdf", modelValue: pdf }, 1],
      ["without an optional file", { accept: ".pdf" }, 1],
    ])("should handle the form's submission %s", async (_, props, submissions) => {
      const wrapper = mount(Form, {
        slots: { default: () => h(FileField, props) },
        global: { plugins: [vueTestUtilsPluginUimed()] },
      });
      await wrapper.trigger("submit");
      await flushPromises();

      expect(wrapper.emitted("submit") ?? []).toHaveLength(submissions);
    });
  });

  describe("appearance", () => {
    it.each([
      [undefined, "underlined"],
      ["primary", "underlined"],
      ["secondary", "outlined"],
    ])("should map the variant %s to %s", (variant, vuetifyVariant) => {
      const wrapper = mountFileField({ variant });

      expect(wrapper.findComponent(VFileInput).props("variant")).toBe(vuetifyVariant);
    });

    it("should only draw the upload icon, inside the field and hidden from screen readers", () => {
      const wrapper = mountFileField({ readonly: true });
      const drawn = wrapper.findAll(".v-icon");

      expect(drawn).toHaveLength(1);
      expect(wrapper.find(".v-field__append-inner path").attributes("d")).toBe(icons.upload);
      expect(drawn[0].attributes("aria-hidden")).toBe("true");
      expect(wrapper.find(".v-input__prepend").exists()).toBe(false);
    });

    it("should show the label, the placeholder and the hint", async () => {
      const wrapper = mountFileField({ placeholder: "Escolha", hint: "Até 3" });
      expect(wrapper.find("input[inert]").attributes("placeholder")).toBe("Escolha");

      await wrapper.setProps({ label: "Laudo" });
      expect(wrapper.find("label").text()).toBe("Laudo");
      await wrapper.find("input").trigger("focus");
      expect(wrapper.find(".v-messages").text()).toBe("Até 3");
    });

    it("should forward disabled to the input and its icon", () => {
      const wrapper = mountFileField({ disabled: true });

      expect(wrapper.find("input").attributes()).toHaveProperty("disabled");
      expect(wrapper.find(".v-icon").classes()).toContain("v-icon--disabled");
    });

    it("should show the loader and mark the input as busy while loading", async () => {
      const wrapper = mountFileField();
      expect(wrapper.find("input").attributes("aria-busy")).toBeUndefined();
      expect(wrapper.findComponent(FieldLoader).props("isActive")).toBe(false);

      await wrapper.setProps({ loading: true });
      expect(wrapper.find("input").attributes("aria-busy")).toBe("true");
      expect(wrapper.findComponent(FieldLoader).props("isActive")).toBe(true);
    });
  });
});

function mountFileField(props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) {
  return mount(FileField as any, {
    props: { dataTestid: testId, ...props },
    attrs,
    global: { plugins: [vueTestUtilsPluginUimed()] },
  }) as VueWrapper;
}

/** Selects the files as the browser's file picker does */
async function select(wrapper: VueWrapper, files: File[]) {
  const input = wrapper.find("input[type='file']");
  Object.defineProperty(input.element, "files", { value: files, configurable: true });
  await input.trigger("change");
}

function getClear(wrapper: VueWrapper) {
  return wrapper.find(".v-field__clearable .v-icon");
}
