import type { ColorVariant, VuetifyColor, VuetifyTextColor } from "@/composables/colors/types.ts";
import useVuetifyColor from "@/composables/colors/use-vuetify-color.ts";
import useVuetifyTextColor from "@/composables/colors/use-vuetify-text-color.ts";
import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from "vue";

/**
 * Maps a color to Vuetify's for a component whose variants may have no fill, e.g. an outlined
 * button. A filled variant takes the color as its fill; a variant without one takes it as its text
 * and border, in the color's text shade, to keep WCAG AA's contrast on the surface and background.
 */
export default function useVuetifyVariantColor(
  color: MaybeRefOrGetter<ColorVariant | undefined>,
  filled: MaybeRefOrGetter<boolean>,
): ComputedRef<VuetifyColor | VuetifyTextColor> {
  const fillColor = useVuetifyColor(color);
  const textColor = useVuetifyTextColor(color);

  return computed(() => (toValue(filled) ? fillColor.value : textColor.value));
}
