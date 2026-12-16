import { VAlert } from "vuetify/components";
import { mount } from "@vue/test-utils";
import Alert from "@/components/alert/alert.vue";
import type { AlertProps } from "@/components/alert/types.ts";
import { icons } from "@/consts/icons.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

const message = "2 cidades marcadas já estão nesta área. Retire-as para incluir.";

describe("Alert", () => {
  it("should exist", () => {
    const wrapper = mountAlert();
    expect(wrapper.exists()).toBeTruthy();
    expect(findVAlert(wrapper).exists()).toBeTruthy();
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountAlert({}, { style: "random-style", class: "random-class" });
    expect(wrapper.attributes("style") ?? "").not.toContain("random-style");
    expect(wrapper.classes()).not.toContain("random-class");
  });

  it("should not render a title nor a close button", () => {
    const wrapper = mountAlert();
    expect(wrapper.find(".v-alert-title").exists()).toBeFalsy();
    expect(wrapper.find(".v-alert__close").exists()).toBeFalsy();
  });

  describe("props", () => {
    describe("message", () => {
      it("should be displayed as the alert's text", () => {
        const wrapper = mountAlert();
        expect(findVAlert(wrapper).props("text")).toBe(message);
        expect(wrapper.find(".v-alert__content").text()).toBe(message);
      });

      it("should not interpret HTML", () => {
        const wrapper = mountAlert({ message: "<b>Erro</b>" });
        expect(wrapper.find(".v-alert__content").text()).toBe("<b>Erro</b>");
        expect(wrapper.find("b").exists()).toBeFalsy();
      });
    });

    describe("color", () => {
      it.each([
        ["positive", "success", "status"],
        ["informative", "info", "status"],
        ["caution", "warning", "status"],
        ["danger", "error", "alert"],
      ] as const)("should apply the fill, icon and role of %s", (color, vuetifyColor, role) => {
        const wrapper = mountAlert({ color });
        expect(findVAlert(wrapper).props("type")).toBe(vuetifyColor);
        expect(wrapper.classes()).toContain(`bg-${vuetifyColor}`);
        expect(wrapper.find(".v-alert__prepend path").attributes("d")).toBe(icons[vuetifyColor]);
        expect(wrapper.attributes("role")).toBe(role);
      });

      it("should be informative by default", () => {
        const wrapper = mountAlert();
        expect(findVAlert(wrapper).props("type")).toBe("info");
        expect(wrapper.classes()).toContain("bg-info");
        expect(wrapper.find(".v-alert__prepend path").attributes("d")).toBe(icons.info);
        expect(wrapper.attributes("role")).toBe("status");
      });
    });

    describe("dataTestid", () => {
      it("should forward to v-alert", () => {
        const wrapper = mountAlert({ dataTestid: "alert-test-id" });
        expect(wrapper.attributes("data-testid")).toBe("alert-test-id");
      });

      it("should be undefined by default", () => {
        const wrapper = mountAlert();
        expect(wrapper.attributes("data-testid")).toBeUndefined();
      });
    });
  });
});

function mountAlert(props: Partial<AlertProps> = {}, attrs: Record<string, unknown> = {}) {
  return mount(Alert, {
    props: { message, ...props },
    attrs,
    global: {
      plugins: [vueTestUtilsPluginUimed()],
      // The alert's attributes, such as its role, go through its transition to its element
      stubs: { transition: false },
    },
  });
}

function findVAlert(wrapper: ReturnType<typeof mountAlert>) {
  return wrapper.findComponent(VAlert);
}
