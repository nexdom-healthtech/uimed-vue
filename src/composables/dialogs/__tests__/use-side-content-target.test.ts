import {
  provideSideContentTarget,
  useSideContentTarget,
} from "@/composables/dialogs/use-side-content-target.ts";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";

describe("useSideContentTarget", () => {
  it("should give the side content panels the selector of the element whose id the provider created", () => {
    let id = "";
    let selector = "";
    const Child = defineComponent({
      setup() {
        selector = useSideContentTarget();
        return () => null;
      },
    });
    mount({
      setup() {
        id = provideSideContentTarget();
        return () => h(Child);
      },
    });

    expect(id).toBeTruthy();
    expect(selector).toBe(`[id="${id}"]`);
  });

  it("should create a distinct id for each provider", () => {
    const ids: string[] = [];
    const Provider = defineComponent({
      setup() {
        ids.push(provideSideContentTarget());
        return () => null;
      },
    });
    mount({ render: () => [h(Provider), h(Provider)] });

    expect(ids).toHaveLength(2);
    expect(ids[0]).not.toBe(ids[1]);
  });

  it("should throw outside a provider, since side content panels require UMain", () => {
    expect(() =>
      mount({
        setup() {
          useSideContentTarget();
          return () => null;
        },
      }),
    ).toThrow("USideContent must be used inside UMain.");
  });
});
