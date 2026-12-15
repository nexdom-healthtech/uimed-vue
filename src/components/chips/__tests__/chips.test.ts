import { VChip, VRow } from "vuetify/components";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, h, nextTick, ref } from "vue";
import Chips from "@/components/chips/chips.vue";
import type { ChipsItem, ChipsProps } from "@/components/chips/types.ts";
import { colorToVuetifyColor, colorToVuetifyTextColor } from "@/composables/colors/constants.ts";
import type { ColorVariant, VuetifyColor, VuetifyTextColor } from "@/composables/colors/types.ts";
import { icons } from "@/consts/icons.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

const colors = Object.entries(colorToVuetifyColor) as [ColorVariant, VuetifyColor][];
const textColors = Object.entries(colorToVuetifyTextColor) as [ColorVariant, VuetifyTextColor][];

const testId = "chips-test-id";
const styleValue = "random-style";
const classValue = "random-class";

const items: ChipsItem[] = [{ text: "Ativos" }, { text: "Cardiologia" }, { text: "2026" }];

describe("Chips", () => {
  const attachedWrappers: VueWrapper[] = [];

  afterEach(() => {
    attachedWrappers.splice(0).forEach((wrapper) => wrapper.unmount());
  });

  it("should exist", () => {
    const wrapper = mountChips();
    expect(wrapper.exists()).toBeTruthy();
  });

  it("should render the chips as items of a list, wrapped by a compact row", () => {
    const wrapper = mountChips();
    const row = findVRow(wrapper);

    expect(row.props("tag")).toBe("ul");
    expect(row.props("density")).toBe("compact");
    expect(row.classes()).toEqual(expect.arrayContaining(["pa-0", "ma-0"]));
    expect(findVChips(wrapper)).toHaveLength(items.length);
    findVChips(wrapper).forEach((chip, index) => {
      expect(chip.props("tag")).toBe("li");
      expect(chip.text()).toBe(items[index]!.text);
    });
  });

  it("should render no chips without items", () => {
    const wrapper = mountChips({ items: [] });
    expect(findVChips(wrapper)).toHaveLength(0);
    expect(wrapper.find("ul").exists()).toBe(true);
  });

  it("should render chips that aren't clickable nor focusable", () => {
    const wrapper = mountChips();
    const chip = wrapper.find(".v-chip");

    expect(chip.classes()).not.toContain("v-chip--link");
    expect(chip.attributes("tabindex")).toBeUndefined();
    expect(wrapper.findAll("button")).toHaveLength(0);
  });

  it('should inherit "data-testid" attribute on the list', () => {
    const wrapper = mountChips();
    expect(findVRow(wrapper).attributes("data-testid")).toBe(testId);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountChips();
    expect(findVRow(wrapper).attributes("style")).toBeUndefined();
    expect(findVRow(wrapper).classes()).not.toContain(classValue);
  });

  describe("props", () => {
    describe("variant", () => {
      it.each([
        ["primary", "flat"],
        ["secondary", "outlined"],
      ] as const)(
        'should forward `variant="%s"` to Vuetify\'s `%s` variant',
        async (variant, vuetifyVariant) => {
          const wrapper = mountChips();
          await wrapper.setProps({ variant });
          findVChips(wrapper).forEach((chip) => expect(chip.props("variant")).toBe(vuetifyVariant));
        },
      );

      it("should default to the flat variant", () => {
        const wrapper = mountChips();
        findVChips(wrapper).forEach((chip) => expect(chip.props("variant")).toBe("flat"));
      });
    });

    describe("color", () => {
      it.each(colors)(
        'should forward `color="%s"` to Vuetify\'s `%s` color',
        async (color, vuetifyColor) => {
          const wrapper = mountChips();
          await wrapper.setProps({ color });
          findVChips(wrapper).forEach((chip) => expect(chip.props("color")).toBe(vuetifyColor));
        },
      );

      it("should have `primary` color by default", () => {
        const wrapper = mountChips();
        findVChips(wrapper).forEach((chip) => expect(chip.props("color")).toBe("primary"));
      });

      it.each(textColors)(
        'should forward `color="%s"` to Vuetify\'s `%s` text color in the secondary variant',
        async (color, vuetifyTextColor) => {
          const wrapper = mountChips();
          await wrapper.setProps({ color, variant: "secondary" });
          findVChips(wrapper).forEach((chip) => expect(chip.props("color")).toBe(vuetifyTextColor));
        },
      );
    });

    describe("closable", () => {
      it("should not show remove buttons by default", () => {
        const wrapper = mountChips();
        findVChips(wrapper).forEach((chip) => expect(chip.props("closable")).toBe(false));
        expect(wrapper.findAll("button")).toHaveLength(0);
      });

      it("should show a remove button named after each chip's text, with the close icon", () => {
        const wrapper = mountChips({ closable: true });
        const buttons = wrapper.findAll("button");

        expect(buttons.map((button) => button.attributes("aria-label"))).toEqual([
          "Remover Ativos",
          "Remover Cardiologia",
          "Remover 2026",
        ]);
        expect(buttons[0]!.find("path").attributes("d")).toBe(icons.close);
      });
    });
  });

  describe("events", () => {
    it("should emit `close` with the item and its position, keeping the chip", async () => {
      const wrapper = mountChips({ closable: true });

      await wrapper.findAll("button")[1]!.trigger("click");

      expect(wrapper.emitted("close")).toEqual([[items[1], 1]]);
      expect(findVChips(wrapper)).toHaveLength(items.length);
      expect(wrapper.findAll(".v-chip")).toHaveLength(items.length);
    });

    it("should emit `close` again when clicked again", async () => {
      const wrapper = mountChips({ closable: true });
      const button = wrapper.findAll("button")[0]!;

      await button.trigger("click");
      await button.trigger("click");

      expect(wrapper.emitted("close")).toEqual([
        [items[0], 0],
        [items[0], 0],
      ]);
    });
  });

  describe("focus", () => {
    it("should focus the next remove button once the parent removes the chip", async () => {
      const wrapper = mountRemovableChips();

      await clickRemove(wrapper, 0);

      expect(wrapper.findAll(".v-chip")).toHaveLength(2);
      expect(document.activeElement?.getAttribute("aria-label")).toBe("Remover Cardiologia");
    });

    it("should focus the last remove button when the last chip is removed", async () => {
      const wrapper = mountRemovableChips();

      await clickRemove(wrapper, 2);

      expect(document.activeElement?.getAttribute("aria-label")).toBe("Remover Cardiologia");
    });

    it("should leave the focus on the page when the last chip left is removed", async () => {
      const wrapper = mountRemovableChips([{ text: "Ativos" }]);

      await clickRemove(wrapper, 0);

      expect(wrapper.findAll(".v-chip")).toHaveLength(0);
      expect(document.activeElement).toBe(document.body);
    });

    it("should keep the focus when the parent doesn't remove the chip", async () => {
      const wrapper = mountChips({ closable: true }, true);
      const button = wrapper.findAll("button")[1]!;

      (button.element as HTMLElement).focus();
      await button.trigger("click");
      await nextTick();

      expect(document.activeElement).toBe(button.element);
    });
  });

  function mountChips(props: Partial<ChipsProps> = {}, attach = false) {
    const wrapper = mount(Chips, {
      props: { items, ...props },
      attrs: {
        "data-testid": testId,
        style: styleValue,
        class: classValue,
      },
      attachTo: attach ? document.body : undefined,
      global: {
        plugins: [vueTestUtilsPluginUimed()],
      },
    });
    if (attach) attachedWrappers.push(wrapper);
    return wrapper;
  }

  /** Mounts removable chips in a parent that removes the item of each `close`. */
  function mountRemovableChips(initialItems: ChipsItem[] = items) {
    const wrapper = mount(
      defineComponent({
        setup() {
          const chipsItems = ref([...initialItems]);
          return () =>
            h(Chips, {
              items: chipsItems.value,
              closable: true,
              onClose: (_: ChipsItem, index: number) => chipsItems.value.splice(index, 1),
            });
        },
      }),
      { attachTo: document.body, global: { plugins: [vueTestUtilsPluginUimed()] } },
    );
    attachedWrappers.push(wrapper);
    return wrapper;
  }
});

/** Focuses and clicks the remove button at `index`, as clicking it does, and waits the update. */
async function clickRemove(wrapper: VueWrapper, index: number) {
  const button = wrapper.findAll("button")[index]!;
  (button.element as HTMLElement).focus();
  await button.trigger("click");
  await nextTick();
}

function findVRow(wrapper: VueWrapper) {
  return wrapper.findComponent(VRow);
}

function findVChips(wrapper: VueWrapper) {
  return wrapper.findAllComponents(VChip);
}
