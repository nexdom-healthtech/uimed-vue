import type { IconButtonProps, IconButtonVariant } from "@/components/icon-button/types.ts";
import useVuetifyVariantColor from "@/composables/colors/use-vuetify-variant-color.ts";
import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import type { VIconBtn } from "vuetify/components";

type VuetifyVariant = NonNullable<ComponentProps<typeof VIconBtn>["variant"]>;

const iconButtonVariantToVuetifyVariant: Record<IconButtonVariant, VuetifyVariant> = {
  primary: "flat",
  secondary: "text",
};

/**
 * Maps the icon button's variant to Vuetify's: `primary` is a filled circle (`flat`), and
 * `secondary` only the icon (`text`).
 */
export function useIconButtonVariant(
  variant: MaybeRefOrGetter<IconButtonProps["variant"]>,
): ComputedRef<VuetifyVariant> {
  return computed(() => iconButtonVariantToVuetifyVariant[toValue(variant) ?? "primary"]);
}

/**
 * Maps the icon button's color to Vuetify's. The `secondary` variant has no fill, so its color is
 * the icon's, which takes the color's text shade to keep its contrast.
 */
export function useIconButtonColor(
  color: MaybeRefOrGetter<IconButtonProps["color"]>,
  variant: MaybeRefOrGetter<IconButtonProps["variant"]>,
) {
  return useVuetifyVariantColor(color, () => toValue(variant) !== "secondary");
}
