import { ref } from "vue";
import { colorToVuetifyColor, colorToVuetifyTextColor } from "@/composables/colors/constants.ts";
import type { ColorVariant } from "@/composables/colors/types.ts";
import useVuetifyVariantColor from "@/composables/colors/use-vuetify-variant-color.ts";

const colors = Object.keys(colorToVuetifyColor) as ColorVariant[];

describe("useVuetifyVariantColor", () => {
  it.each(colors)('should return the fill of "%s" when filled', (color) => {
    expect(useVuetifyVariantColor(color, true).value).toBe(colorToVuetifyColor[color]);
  });

  it.each(colors)('should return the text shade of "%s" when not filled', (color) => {
    expect(useVuetifyVariantColor(color, false).value).toBe(colorToVuetifyTextColor[color]);
  });

  it("should default to primary when the color is omitted", () => {
    expect(useVuetifyVariantColor(undefined, true).value).toBe("primary");
    expect(useVuetifyVariantColor(undefined, false).value).toBe("primary-text");
  });

  it("should react to changes of the color and of the fill", () => {
    const color = ref<ColorVariant | undefined>("danger");
    const filled = ref(true);
    const result = useVuetifyVariantColor(color, filled);
    expect(result.value).toBe("error");

    filled.value = false;
    expect(result.value).toBe("error-text");

    color.value = "positive";
    expect(result.value).toBe("success-text");

    filled.value = true;
    expect(result.value).toBe("success");
  });

  it("should accept getters", () => {
    expect(
      useVuetifyVariantColor(
        () => "caution",
        () => false,
      ).value,
    ).toBe("warning-text");
  });
});
