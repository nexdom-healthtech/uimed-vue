import type { ChipsItem, ChipsProps, ChipsVariant } from "@/components/chips/types.ts";
import useVuetifyVariantColor from "@/composables/colors/use-vuetify-variant-color.ts";
import { computed, toValue, watch, type ComputedRef, type MaybeRefOrGetter } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import type { VChip } from "vuetify/components";

type VuetifyVariant = NonNullable<ComponentProps<typeof VChip>["variant"]>;

const chipsVariantToVuetifyVariant: Record<ChipsVariant, VuetifyVariant> = {
  primary: "flat",
  secondary: "outlined",
};

export function useChipsVariant(
  variant: MaybeRefOrGetter<ChipsProps["variant"]>,
): ComputedRef<VuetifyVariant> {
  return computed(() => chipsVariantToVuetifyVariant[toValue(variant) ?? "primary"]);
}

/**
 * Maps the chips' color to Vuetify's. Secondary (outlined) chips have no fill, so their color is
 * the text's, which takes the color's text shade to keep WCAG AA's contrast.
 */
export function useChipsColor(
  color: MaybeRefOrGetter<ChipsProps["color"]>,
  variant: MaybeRefOrGetter<ChipsProps["variant"]>,
) {
  return useVuetifyVariantColor(color, () => toValue(variant) !== "secondary");
}

/**
 * Moves the focus when the parent removes a chip whose remove button was clicked, since the button
 * that had it no longer exists: to the remove button now at the same position, or to the last one
 * when the removed chip was the last. Without chips left, the focus stays on the page. Internal to
 * the chips component.
 * @param items - The chips' items.
 * @param list - The component that renders the chips' list, whose only buttons are the remove
 * buttons, or nothing while it isn't rendered.
 * @returns `onClose`, to call with the chip's position when its remove button is clicked.
 */
export function useChipsFocus(
  items: MaybeRefOrGetter<ChipsItem[]>,
  list: MaybeRefOrGetter<{ $el: Element } | null>,
): { onClose: (index: number) => void } {
  /** Position of the chip whose remove button was clicked, until the items change. */
  let closedIndex: number | undefined;

  watch(
    () => toValue(items).length,
    () => {
      const index = closedIndex;
      closedIndex = undefined;
      // The focus only moves when it was lost with the removed button, and not when it's still on
      // the page's elements, e.g. when the parent added a chip instead, or removed one later from
      // another element
      if (index === undefined || !hasLostFocus()) return;

      const buttons = [...(toValue(list)?.$el.querySelectorAll<HTMLElement>("button") ?? [])];
      buttons.at(Math.min(index, buttons.length - 1))?.focus();
    },
    { flush: "post" },
  );

  function onClose(index: number) {
    closedIndex = index;
  }

  return { onClose };
}

/** Whether the focus is on nothing but the page's body, e.g. after its element was removed. */
function hasLostFocus() {
  return document.activeElement === document.body;
}
