import { defineComponent, h, useTemplateRef } from "vue";
import { mount } from "@vue/test-utils";
import { useTipActivator } from "@/composables/tip/use-tip-activator.ts";

describe("useTipActivator", () => {
  it("should be the first focusable element inside the wrapper", () => {
    const wrapper = mountWithActivator(() => [
      h("span", "Texto"),
      h("button", { id: "first" }),
      h("a", { href: "#", id: "second" }),
    ]);

    expect(getActivator(wrapper)).toBe(wrapper.find("#first").element);
  });

  it("should skip elements that can't get the focus", () => {
    const wrapper = mountWithActivator(() => [
      h("button", { disabled: true }),
      h("span", { tabindex: "-1" }),
      h("a", { href: "#", id: "link" }),
    ]);

    expect(getActivator(wrapper)).toBe(wrapper.find("#link").element);
  });

  it("should be the wrapper itself when nothing inside it can get the focus", () => {
    const wrapper = mountWithActivator(() => [h("span", "Texto")]);

    expect(getActivator(wrapper)).toBe(wrapper.find("[data-wrapper]").element);
  });

  it("should be empty when the wrapper isn't rendered", () => {
    const wrapper = mountWithActivator(() => [h("button")], false);

    expect(getActivator(wrapper)).toBeUndefined();
  });

  it("should follow changes of the content", async () => {
    const wrapper = mountWithActivator((showLink) =>
      showLink ? [h("a", { href: "#", id: "link" })] : [h("button", { id: "button" })],
    );

    expect(getActivator(wrapper)).toBe(wrapper.find("#button").element);

    await wrapper.setProps({ showLink: true });

    expect(getActivator(wrapper)).toBe(wrapper.find("#link").element);
  });
});

function mountWithActivator(
  content: (showLink: boolean) => ReturnType<typeof h>[],
  rendersWrapper = true,
) {
  return mount(
    defineComponent({
      props: { showLink: { type: Boolean, default: false } },
      setup(props, { expose }) {
        const activator = useTipActivator(useTemplateRef<Element>("wrapper"));
        expose({ activator });
        return () =>
          rendersWrapper
            ? h("div", { ref: "wrapper", "data-wrapper": "" }, content(props.showLink))
            : h("div");
      },
    }),
  );
}

function getActivator(wrapper: ReturnType<typeof mountWithActivator>) {
  return (wrapper.vm as unknown as { activator: Element | undefined }).activator;
}
