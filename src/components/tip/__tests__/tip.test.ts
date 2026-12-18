import { createSSRApp, h, nextTick } from "vue";
import { VTooltip } from "vuetify/components";
import { flushPromises, mount, renderToString } from "@vue/test-utils";
import Tip from "@/components/tip/tip.vue";
import type { TipProps } from "@/components/tip/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

const description = "Preferências do sistema e da sua conta";

/** Tips mounted by the tests, unmounted after each one so their tooltips leave the page's body. */
const wrappers: { unmount: () => void }[] = [];

describe("Tip", () => {
  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
  });

  it("should render the slot inside an inline wrapper", async () => {
    const wrapper = await mountTip();

    expect(wrapper.find("div").classes()).toEqual(["d-inline-flex"]);
    expect(wrapper.find("div > button").text()).toBe("Configurações");
  });

  it("should open the tip from the focusable element in the slot", async () => {
    const wrapper = await mountTip();

    expect(findVTooltip(wrapper).props("activator")).toBe(wrapper.find("button").element);
  });

  it("should show the tip below the element, centered", async () => {
    const wrapper = await mountTip();

    expect(findVTooltip(wrapper).props("location")).toBe("bottom");
  });

  it("should describe the element with the tip's text, hidden, even while the tip is closed", async () => {
    const wrapper = await mountTip();

    const descriptionElement = findDescription(wrapper);
    expect(descriptionElement?.textContent).toBe(description);
    expect(descriptionElement?.hidden).toBe(true);
    expect(descriptionElement?.parentElement).toBe(wrapper.find("div").element);
  });

  it("should show the description while the element is hovered", async () => {
    const wrapper = await mountTip();

    await wrapper.find("button").trigger("mouseenter");
    await vi.runAllTimersAsync();

    expect(isTooltipActive()).toBe(true);
    expect(findTooltip()?.textContent).toBe(description);
  });

  it("should not render the tip before the element is hovered or focused", async () => {
    await mountTip();

    expect(findTooltip()).toBeNull();
  });

  it("should not inherit unexpected attributes", async () => {
    const wrapper = await mountTip({}, { style: "color: red", class: "random-class" });

    expect(wrapper.find("div").attributes("style")).toBeUndefined();
    expect(wrapper.find("div").classes()).not.toContain("random-class");
  });

  it("should hydrate the server's markup without mismatches", async () => {
    const slots = { default: () => h("button", { type: "button" }, "Configurações") };
    const html = await renderToString(Tip, {
      props: { description },
      slots,
      global: { plugins: [vueTestUtilsPluginUimed()] },
    });
    vi.mocked(console.warn).mockClear();
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.append(container);

    const app = createSSRApp(() => h(Tip, { description }, slots));
    app.use(vueTestUtilsPluginUimed());
    app.mount(container);
    await flushPromises();
    wrappers.push(app);

    expect(vi.mocked(console.warn).mock.calls.flat().join("\n")).not.toContain("Hydration");
    const describedBy = container.querySelector("button")?.getAttribute("aria-describedby");
    expect(container.querySelector(`[id="${describedBy}"]`)?.textContent).toBe(description);
  });

  describe("props", () => {
    describe("description", () => {
      it("should be the tip's text", async () => {
        const wrapper = await mountTip();

        expect(findVTooltip(wrapper).props("text")).toBe(description);
      });

      it("should follow changes of the description", async () => {
        const wrapper = await mountTip();

        await wrapper.setProps({ description: "Outra dica" });

        expect(findVTooltip(wrapper).props("text")).toBe("Outra dica");
        expect(findDescription(wrapper)?.textContent).toBe("Outra dica");
      });
    });

    describe("dataTestid", () => {
      it('should set the "data-testid" attribute on the wrapper', async () => {
        const wrapper = await mountTip({ dataTestid: "tip-test-id" });

        expect(wrapper.find("div").attributes("data-testid")).toBe("tip-test-id");
      });

      it('should not set the "data-testid" attribute by default', async () => {
        const wrapper = await mountTip();

        expect(wrapper.find("div").attributes("data-testid")).toBeUndefined();
      });
    });
  });
});

/** Mounts the tip and waits for it to find its activator, which happens once it's mounted. */
async function mountTip(props: Partial<TipProps> = {}, attrs: Record<string, unknown> = {}) {
  const wrapper = mount(Tip, {
    props: { description, ...props },
    attrs,
    slots: { default: "<button type='button'>Configurações</button>" },
    attachTo: document.body,
    global: {
      plugins: [vueTestUtilsPluginUimed()],
    },
  });
  wrappers.push(wrapper);
  await nextTick();
  return wrapper;
}

function findVTooltip(wrapper: Awaited<ReturnType<typeof mountTip>>) {
  return wrapper.findComponent(VTooltip);
}

/** Hidden element that the element in the slot takes as its description. */
function findDescription(wrapper: Awaited<ReturnType<typeof mountTip>>) {
  const describedBy = wrapper.find("button").attributes("aria-describedby");
  return describedBy ? document.getElementById(describedBy) : null;
}

function findTooltip() {
  return document.body.querySelector('[role="tooltip"]');
}

function isTooltipActive() {
  return !!findTooltip()?.closest(".v-overlay--active");
}
