import { VIcon, VIconBtn, VTooltip } from "vuetify/components";
import { mdiHomeOutline, mdiHospitalBuilding } from "@mdi/js";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import IconButton from "@/components/icon-button/icon-button.vue";
import type { IconButtonProps } from "@/components/icon-button/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";
import type { ColorVariant, VuetifyColor, VuetifyTextColor } from "@/composables/colors/types.ts";
import { colorToVuetifyColor, colorToVuetifyTextColor } from "@/composables/colors/constants.ts";
import { icons } from "@/consts/icons.ts";

const colors = Object.entries(colorToVuetifyColor) as [ColorVariant, VuetifyColor][];
const label = "Editar paciente";

describe("IconButton", () => {
  it("should render a single button", () => {
    const wrapper = mountIconButton();

    expect(findVIconBtn(wrapper).exists()).toBeTruthy();
    expect(wrapper.findAll("button")).toHaveLength(1);
  });

  it('should not submit forms, with `type="button"`', () => {
    const wrapper = mountIconButton();

    expect(findButton(wrapper).attributes("type")).toBe("button");
  });

  it("should be small", () => {
    const wrapper = mountIconButton();

    expect(findVIconBtn(wrapper).props("size")).toBe("small");
    expect(findButton(wrapper).classes()).toContain("v-icon-btn--small");
  });

  it("should have the flat look by default", () => {
    const wrapper = mountIconButton();

    expect(findVIconBtn(wrapper).props("variant")).toBe("flat");
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountIconButton({}, { style: "random-style", class: "random-class" });

    // Vuetify may render the button without any style attribute
    expect(findButton(wrapper).attributes("style") ?? "").not.toContain("random-style");
    expect(findButton(wrapper).classes()).not.toContain("random-class");
  });

  describe("props", () => {
    describe("icon", () => {
      it("should draw the icon of the given name", () => {
        const wrapper = mountIconButton({ icon: "hospital" });

        expect(findVIconBtn(wrapper).props("icon")).toBe(icons.hospital);
        expect(findVIcon(wrapper).find("path").attributes("d")).toBe(mdiHospitalBuilding);
      });

      it("should follow changes of the icon", async () => {
        const wrapper = mountIconButton({ icon: "home" });

        await wrapper.setProps({ icon: "homeAlternative" });

        expect(findVIcon(wrapper).find("path").attributes("d")).toBe(mdiHomeOutline);
      });

      it("should hide the icon from assistive technologies", () => {
        const wrapper = mountIconButton();

        expect(findVIcon(wrapper).attributes("aria-hidden")).toBe("true");
      });
    });

    describe("label", () => {
      it("should be the accessible name of the button", () => {
        const wrapper = mountIconButton();

        expect(findButton(wrapper).attributes("aria-label")).toBe(label);
        expect(wrapper.text()).toBe("");
      });
    });

    describe("color", () => {
      it.each(colors)(
        'should forward `color="%s"` to Vuetify\'s `%s` color',
        async (color, vuetifyColor) => {
          const wrapper = mountIconButton();

          await wrapper.setProps({ color });

          expect(findVIconBtn(wrapper).props("color")).toBe(vuetifyColor);
          expect(findButton(wrapper).classes()).toContain(`bg-${vuetifyColor}`);
        },
      );

      it("should have `primary` color by default", () => {
        const wrapper = mountIconButton();

        expect(findVIconBtn(wrapper).props("color")).toBe("primary");
      });
    });

    describe("variant", () => {
      it('should keep the flat look with `variant="primary"`', () => {
        const wrapper = mountIconButton({ variant: "primary" });

        expect(findVIconBtn(wrapper).props("variant")).toBe("flat");
      });

      it('should draw only the icon, without a fill, with `variant="secondary"`', () => {
        const wrapper = mountIconButton({ variant: "secondary" });

        expect(findVIconBtn(wrapper).props("variant")).toBe("text");
        expect(
          findButton(wrapper)
            .classes()
            .filter((name) => name.startsWith("bg-")),
        ).toEqual([]);
      });

      it.each(Object.entries(colorToVuetifyTextColor) as [ColorVariant, VuetifyTextColor][])(
        'should draw the icon in the text shade of `color="%s"` (`%s`) with `variant="secondary"`',
        (color, textColor) => {
          const wrapper = mountIconButton({ variant: "secondary", color });

          expect(findVIconBtn(wrapper).props("color")).toBe(textColor);
          expect(findButton(wrapper).classes()).toContain(`text-${textColor}`);
        },
      );
    });

    describe("dataTestid", () => {
      it('should set the "data-testid" attribute on the button', () => {
        const wrapper = mountIconButton({ dataTestid: "icon-button-test-id" });

        expect(findButton(wrapper).attributes("data-testid")).toBe("icon-button-test-id");
      });

      it('should not set the "data-testid" attribute by default', () => {
        const wrapper = mountIconButton();

        expect(findButton(wrapper).attributes("data-testid")).toBeUndefined();
      });
    });
  });

  describe("tip", () => {
    afterEach(() => {
      document.body.innerHTML = "";
    });

    it("should show the label as a tip below the button", async () => {
      const wrapper = mountIconButton();
      // The button's template ref is only set once it's mounted
      await nextTick();
      const tooltip = findVTooltip(wrapper);

      expect(tooltip.props("activator")).toBe(findButton(wrapper).element);
      expect(tooltip.props("text")).toBe(label);
      expect(tooltip.props("location")).toBe("bottom");
    });

    it("should not render the tip before the button is hovered or focused", () => {
      mountIconButton({}, {}, true);

      expect(findTooltip()).toBeNull();
    });

    it("should show the tip while the button is hovered, without describing the button", async () => {
      const wrapper = mountIconButton({}, {}, true);
      // The tooltip binds its events to the button once it has the button's template ref
      await vi.runAllTimersAsync();

      await findButton(wrapper).trigger("mouseenter");
      await vi.runAllTimersAsync();

      expect(findTooltip()?.closest(".v-overlay--active")).toBeInstanceOf(HTMLElement);
      expect(findTooltip()?.textContent).toBe(label);
      expect(findButton(wrapper).attributes("aria-describedby")).toBeUndefined();
      wrapper.unmount();
    });

    it("should follow changes of the label", async () => {
      const wrapper = mountIconButton();

      await wrapper.setProps({ label: "Alterar paciente" });

      expect(findVTooltip(wrapper).props("text")).toBe("Alterar paciente");
    });
  });

  describe("onClick", () => {
    it("should be called with the native `MouseEvent` when clicked", async () => {
      const onClick = vi.fn();
      const wrapper = mountIconButton({ onClick });

      await findButton(wrapper).trigger("click");

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
    });

    it("should not be called before being clicked", () => {
      const onClick = vi.fn();
      mountIconButton({ onClick });

      expect(onClick).not.toHaveBeenCalled();
    });

    it("should show a ripple where it's pressed", async () => {
      const wrapper = mountIconButton({ onClick: vi.fn() });

      expect(getRipple(wrapper)?.enabled).toBe(true);

      await findButton(wrapper).trigger("mousedown", { clientX: 4, clientY: 4 });

      expect(wrapper.find(".v-ripple__container").exists()).toBe(true);
    });

    it("should not show a ripple without a click listener", async () => {
      const wrapper = mountIconButton();

      expect(getRipple(wrapper)?.enabled).toBe(false);

      await findButton(wrapper).trigger("mousedown", { clientX: 4, clientY: 4 });

      expect(wrapper.find(".v-ripple__container").exists()).toBe(false);
    });

    it("should follow a click listener set or removed later", async () => {
      const wrapper = mountIconButton();

      await wrapper.setProps({ onClick: vi.fn() });
      expect(getRipple(wrapper)?.enabled).toBe(true);

      await wrapper.setProps({ onClick: undefined });
      expect(getRipple(wrapper)?.enabled).toBe(false);
    });
  });
});

function mountIconButton(
  props: Partial<IconButtonProps> = {},
  attrs: Record<string, unknown> = {},
  attached = false,
) {
  return mount(IconButton, {
    props: { icon: "cog", label, ...props },
    attrs,
    // Attached to the page's body only where the tip opens, so its tooltip can be found there
    attachTo: attached ? document.body : undefined,
    global: {
      plugins: [vueTestUtilsPluginUimed()],
    },
  });
}

function findButton(wrapper: ReturnType<typeof mountIconButton>) {
  return wrapper.find("button");
}

function findVTooltip(wrapper: ReturnType<typeof mountIconButton>) {
  return wrapper.findComponent(VTooltip);
}

function findTooltip() {
  return document.body.querySelector('[role="tooltip"]');
}

function findVIconBtn(wrapper: ReturnType<typeof mountIconButton>) {
  return wrapper.findComponent(VIconBtn);
}

function findVIcon(wrapper: ReturnType<typeof mountIconButton>) {
  return wrapper.findComponent(VIcon);
}

/** State that Vuetify's ripple directive keeps on the element it's applied to */
function getRipple(wrapper: ReturnType<typeof mountIconButton>) {
  return (findButton(wrapper).element as HTMLElement & { _ripple?: { enabled?: boolean } })._ripple;
}
