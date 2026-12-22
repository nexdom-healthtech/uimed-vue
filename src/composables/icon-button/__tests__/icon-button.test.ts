import { ref } from "vue";
import type { IconButtonVariant } from "@/components/icon-button/types.ts";
import type { ColorVariant } from "@/composables/colors/types.ts";
import { useIconButtonColor, useIconButtonVariant } from "@/composables/icon-button/icon-button.ts";

describe("useIconButtonVariant", () => {
  it.each([
    ["primary", "flat"],
    ["secondary", "text"],
  ] as const)('should map "%s" to Vuetify\'s "%s"', (variant, vuetifyVariant) => {
    expect(useIconButtonVariant(variant).value).toBe(vuetifyVariant);
  });

  it('should be "flat" by default', () => {
    expect(useIconButtonVariant(undefined).value).toBe("flat");
  });

  it("should follow changes of the variant", () => {
    const variant = ref<IconButtonVariant>("primary");
    const result = useIconButtonVariant(variant);

    variant.value = "secondary";
    expect(result.value).toBe("text");
  });
});

describe("useIconButtonColor", () => {
  it("should use the fill color in the primary variant", () => {
    expect(useIconButtonColor("danger", "primary").value).toBe("error");
  });

  it("should use the fill color by default", () => {
    expect(useIconButtonColor("danger", undefined).value).toBe("error");
    expect(useIconButtonColor(undefined, undefined).value).toBe("primary");
  });

  it("should use the text shade of the color in the secondary variant", () => {
    expect(useIconButtonColor("danger", "secondary").value).toBe("error-text");
    expect(useIconButtonColor(undefined, "secondary").value).toBe("primary-text");
  });

  it("should follow changes of the color and the variant", () => {
    const color = ref<ColorVariant>("tertiary");
    const variant = ref<IconButtonVariant>("primary");
    const result = useIconButtonColor(color, variant);
    expect(result.value).toBe("tertiary");

    variant.value = "secondary";
    expect(result.value).toBe("tertiary-text");

    color.value = "caution";
    expect(result.value).toBe("warning-text");
  });
});
