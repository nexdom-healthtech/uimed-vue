import { mount, type VueWrapper } from "@vue/test-utils";
import { nextTick, ref } from "vue";
import type { ChipsItem, ChipsVariant } from "@/components/chips/types.ts";
import { useChipsColor, useChipsFocus, useChipsVariant } from "@/composables/chips/chips.ts";
import type { ColorVariant } from "@/composables/colors/types.ts";

describe("useChipsVariant", () => {
  it.each([
    ["primary", "flat"],
    ["secondary", "outlined"],
  ] as const)('should map "%s" to Vuetify\'s "%s" variant', (variant, vuetifyVariant) => {
    expect(useChipsVariant(variant).value).toBe(vuetifyVariant);
  });

  it("should default to the flat variant", () => {
    expect(useChipsVariant(undefined).value).toBe("flat");
  });

  it("should react to changes", () => {
    const variant = ref<ChipsVariant | undefined>("secondary");
    const result = useChipsVariant(variant);
    expect(result.value).toBe("outlined");

    variant.value = "primary";
    expect(result.value).toBe("flat");
  });
});

describe("useChipsColor", () => {
  it("should fill primary chips with the color", () => {
    expect(useChipsColor("danger", "primary").value).toBe("error");
    expect(useChipsColor("danger", undefined).value).toBe("error");
  });

  it("should take the color's text shade in secondary chips", () => {
    expect(useChipsColor("danger", "secondary").value).toBe("error-text");
  });

  it("should react to changes", () => {
    const color = ref<ColorVariant | undefined>(undefined);
    const variant = ref<ChipsVariant | undefined>("secondary");
    const result = useChipsColor(color, variant);
    expect(result.value).toBe("primary-text");

    color.value = "positive";
    expect(result.value).toBe("success-text");

    variant.value = "primary";
    expect(result.value).toBe("success");
  });
});

describe("useChipsFocus", () => {
  const wrappers: VueWrapper[] = [];

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    document.body.innerHTML = "";
  });

  /**
   * Mounts a list with a remove button per item, as the chips render it, and the composable on it.
   * The items change as the parent changes them, and the buttons as the chips render them.
   */
  function mountList(texts: string[], { withList = true } = {}) {
    const items = ref<ChipsItem[]>([]);
    const list = document.createElement("ul");
    const outside = document.createElement("button");
    document.body.append(list, outside);

    let onClose: (index: number) => void = () => {};
    const wrapper = mount({
      setup() {
        ({ onClose } = useChipsFocus(items, () => (withList ? { $el: list } : null)));
        return () => null;
      },
    });
    wrappers.push(wrapper);

    const getButtons = () => [...list.querySelectorAll("button")];

    function appendItem(text: string) {
      items.value = [...items.value, { text }];
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.textContent = text;
      item.append(button);
      list.append(item);
    }
    texts.forEach(appendItem);

    return {
      outside,
      getButton: (text: string) => getButtons().find((button) => button.textContent === text),
      /** Clicks the remove button at `index`, focusing it, as clicking does. */
      close: (index: number) => {
        getButtons()[index]?.focus();
        onClose(index);
      },
      remove: async (index: number) => {
        items.value = items.value.filter((_, itemIndex) => itemIndex !== index);
        list.children[index]?.remove();
        await nextTick();
      },
      add: async (text: string) => {
        appendItem(text);
        await nextTick();
      },
    };
  }

  it("should focus the remove button now at the removed chip's position", async () => {
    const { close, remove, getButton } = mountList(["A", "B", "C"]);

    close(1);
    await remove(1);

    expect(document.activeElement).toBe(getButton("C"));
  });

  it("should focus the first remove button when the first chip is removed", async () => {
    const { close, remove, getButton } = mountList(["A", "B", "C"]);

    close(0);
    await remove(0);

    expect(document.activeElement).toBe(getButton("B"));
  });

  it("should focus the last remove button when the last chip is removed", async () => {
    const { close, remove, getButton } = mountList(["A", "B", "C"]);

    close(2);
    await remove(2);

    expect(document.activeElement).toBe(getButton("B"));
  });

  it("should leave the focus on the page when no chips remain", async () => {
    const { close, remove } = mountList(["A"]);

    close(0);
    await remove(0);

    expect(document.activeElement).toBe(document.body);
  });

  it("should not move the focus when the items change without a remove button clicked", async () => {
    const { remove } = mountList(["A", "B", "C"]);

    await remove(0);

    expect(document.activeElement).toBe(document.body);
  });

  it("should not move the focus when it moved elsewhere before the chip was removed", async () => {
    const { close, remove, outside } = mountList(["A", "B", "C"]);

    close(1);
    outside.focus();
    await remove(1);

    expect(document.activeElement).toBe(outside);
  });

  it("should move the focus only on the first change after the click", async () => {
    const { close, remove, add, getButton } = mountList(["A", "B", "C"]);

    close(1);
    await add("D");
    expect(document.activeElement).toBe(getButton("B"));

    getButton("B")?.blur();
    await remove(0);

    expect(document.activeElement).toBe(document.body);
  });

  it("should not move the focus while the list isn't rendered", async () => {
    const { close, remove } = mountList(["A", "B"], { withList: false });

    close(0);
    await remove(0);

    expect(document.activeElement).toBe(document.body);
  });
});
