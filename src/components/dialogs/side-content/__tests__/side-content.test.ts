import Button from "@/components/button/button.vue";
import Main from "@/components/main/main.vue";
import SideContent from "@/components/dialogs/side-content/side-content.vue";
import type { SideContentProps } from "@/components/dialogs/side-content/types.ts";
import { icons } from "@/consts/icons.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";
import { flushPromises, mount, renderToString, type VueWrapper } from "@vue/test-utils";
import { h, nextTick, reactive, type VNode } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import {
  VCard,
  VCardActions,
  VCardText,
  VCardTitle,
  VIconBtn,
  VNavigationDrawer,
} from "vuetify/components";

const title = "Filtros";
const content = "Conteúdo do painel";
const testId = "side-content-test-id";

type State = Partial<SideContentProps> & { modelValue?: boolean };

interface MountOptions {
  state?: State;
  slot?: () => VNode | VNode[] | string;
  withRouter?: boolean;
}

describe("SideContent", () => {
  const wrappers: VueWrapper[] = [];

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    document.body.innerHTML = "";
  });

  /** Mounts the side content inside `UMain`, which it requires, with its props in `state`. */
  async function mountSideContent({ state = {}, slot = () => content }: MountOptions = {}) {
    const props = reactive<State>({ title, dataTestid: testId, modelValue: true, ...state });
    const onUpdate = vi.fn((value: boolean) => (props.modelValue = value));
    const wrapper = mount(Main, {
      slots: {
        default: () =>
          h(
            SideContent,
            {
              ...props,
              class: "random-class",
              style: "color: red",
              "onUpdate:modelValue": onUpdate,
            } as never,
            { default: slot },
          ),
      },
      attachTo: document.body,
      global: {
        plugins: [vueTestUtilsPluginUimed()],
        // Each mount is a separate app, whose ids would repeat without their own prefix
        config: { idPrefix: `app${wrappers.length}` },
      },
    });
    wrappers.push(wrapper);
    await nextTick();

    return { wrapper, props, onUpdate };
  }

  it("should require UMain", () => {
    expect(() =>
      mount(SideContent, { props: { title }, global: { plugins: [vueTestUtilsPluginUimed()] } }),
    ).toThrow("USideContent must be used inside UMain.");
  });

  it("should be closed by default", async () => {
    const { wrapper } = await mountSideContent({ state: { modelValue: undefined } });

    expect(findDrawer(wrapper).props("modelValue")).toBe(false);
  });

  it("should display the content when open", async () => {
    const { wrapper } = await mountSideContent();

    expect(findDrawer(wrapper).props("modelValue")).toBe(true);
    expect(wrapper.findComponent(VCardText).text()).toBe(content);
  });

  it("should slide in from the right, over the page, 400px wide", async () => {
    const { wrapper } = await mountSideContent();
    const drawer = findDrawer(wrapper);

    expect(drawer.props("location")).toBe("right");
    expect(drawer.props("temporary")).toBe(true);
    expect(drawer.props("width")).toBe(400);
  });

  it("should take the whole width of the screen on phones, where 400px doesn't fit", async () => {
    globalThis.innerWidth = 599;
    globalThis.dispatchEvent(new Event("resize"));
    try {
      const { wrapper } = await mountSideContent();

      expect(findDrawer(wrapper).props("width")).toBe("100%");
    } finally {
      globalThis.innerWidth = 1024;
      globalThis.dispatchEvent(new Event("resize"));
    }
  });

  it("should keep its 400px from the phones' breakpoint up", async () => {
    globalThis.innerWidth = 600;
    globalThis.dispatchEvent(new Event("resize"));
    try {
      const { wrapper } = await mountSideContent();

      expect(findDrawer(wrapper).props("width")).toBe(400);
    } finally {
      globalThis.innerWidth = 1024;
      globalThis.dispatchEvent(new Event("resize"));
    }
  });

  it("should be placed at the root of UMain, so its scrim covers the whole app", async () => {
    const { wrapper } = await mountSideContent();
    const drawer = findPanel(wrapper).element;

    expect(drawer.parentElement?.parentElement).toBe(
      document.querySelector(".v-application__wrap"),
    );
    expect(wrapper.find("main").element.contains(drawer)).toBe(false);
  });

  it("should render nothing on the server, where the element it's placed in doesn't exist yet", async () => {
    const html = await renderToString(Main, {
      slots: { default: () => h(SideContent, { title, modelValue: true }) },
      global: { plugins: [vueTestUtilsPluginUimed()] },
    });

    expect(html).not.toContain(title);
  });

  it("should behave as a dialog named by its title", async () => {
    const { wrapper } = await mountSideContent();
    const drawer = findPanel(wrapper);
    const titleText = findTitleText(wrapper);

    expect(drawer.element.tagName).toBe("DIV");
    expect(drawer.attributes("role")).toBe("dialog");
    expect(drawer.attributes("aria-modal")).toBe("true");
    expect(titleText.text()).toBe(title);
    expect(titleText.attributes("id")).toBeTruthy();
    expect(drawer.attributes("aria-labelledby")).toBe(titleText.attributes("id"));
  });

  it("should truncate the title in a single line, with the close button at its end", async () => {
    const { wrapper } = await mountSideContent();

    expect(wrapper.findComponent(VCardTitle).classes()).toEqual(
      expect.arrayContaining(["d-flex", "justify-space-between", "align-center"]),
    );
    expect(findTitleText(wrapper).classes()).toContain("text-truncate");
  });

  it("should keep the title and actions in place while the content scrolls", async () => {
    const { wrapper } = await mountSideContent({ state: { actions: [{ label: "Aplicar" }] } });
    const card = wrapper.findComponent(VCard);

    expect(card.props("variant")).toBe("flat");
    expect(card.classes()).toEqual(expect.arrayContaining(["d-flex", "flex-column", "h-100"]));
    expect(wrapper.findComponent(VCardText).classes()).toContain("overflow-y-auto");
  });

  it("should keep the focus inside while open", async () => {
    const { wrapper } = await mountSideContent();

    expect(findDrawer(wrapper).props("retainFocus")).toBe(true);
  });

  it("should identify itself to the dialogs opened from it", async () => {
    const { wrapper } = await mountSideContent();

    expect(wrapper.findComponent(VCard).attributes()).toHaveProperty("data-u-dialog");
    expect(findClose(wrapper).attributes()).toHaveProperty("data-u-dialog-close");
  });

  it('should inherit "data-testid" attribute', async () => {
    const { wrapper } = await mountSideContent();

    expect(findPanel(wrapper).attributes("data-testid")).toBe(testId);
  });

  it("should not inherit unexpected attributes", async () => {
    const { wrapper } = await mountSideContent();
    const drawer = findPanel(wrapper);

    expect(drawer.classes()).not.toContain("random-class");
    expect(drawer.attributes("style")).not.toContain("color: red");
  });

  describe("close button", () => {
    it("should render an accessible close button", async () => {
      const { wrapper } = await mountSideContent();
      const close = findClose(wrapper);

      expect(close.attributes("aria-label")).toBe("Fechar");
      expect(close.props("icon")).toBe(icons.close);
      expect(close.props("variant")).toBe("text");
      expect(close.props("size")).toBe("small");
    });

    it("should close when clicked", async () => {
      const { wrapper, onUpdate } = await mountSideContent();

      await findClose(wrapper).trigger("click");

      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(false);
      expect(findDrawer(wrapper).props("modelValue")).toBe(false);
    });
  });

  describe("closing", () => {
    it("should close when Esc is pressed", async () => {
      const { wrapper, onUpdate } = await mountSideContent();

      await findClose(wrapper).trigger("keydown", { key: "Escape" });

      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(false);
    });

    it("should close on a click outside", async () => {
      const { wrapper, onUpdate } = await mountSideContent();

      findDrawer(wrapper).vm.$emit("update:modelValue", false);
      await nextTick();

      expect(onUpdate).toHaveBeenCalledExactlyOnceWith(false);
    });

    it("should close on the browser's back button, staying on the page", async () => {
      const page = { render: () => null };
      const router = createRouter({
        history: createMemoryHistory(),
        routes: [
          { path: "/", component: page },
          { path: "/units", component: page },
        ],
      });
      await router.push("/");
      await router.push("/units");
      const props = reactive({ title, modelValue: true });
      const wrapper = mount(Main, {
        slots: {
          default: () =>
            h(SideContent, {
              ...props,
              "onUpdate:modelValue": (value: boolean) => (props.modelValue = value),
            }),
        },
        attachTo: document.body,
        global: { plugins: [vueTestUtilsPluginUimed(), router] },
      });
      wrappers.push(wrapper);
      await nextTick();

      router.back();
      await flushPromises();
      globalThis.dispatchEvent(new PopStateEvent("popstate"));
      await vi.runAllTimersAsync();

      expect(props.modelValue).toBe(false);
      expect(router.currentRoute.value.path).toBe("/units");
    });
  });

  describe("actions", () => {
    it("should not render the actions area without actions", async () => {
      const { wrapper } = await mountSideContent({ state: { actions: [] } });

      expect(wrapper.findComponent(VCardActions).exists()).toBe(false);
    });

    it("should render the actions at the end of the bottom, in the given order", async () => {
      const { wrapper } = await mountSideContent({
        state: {
          actions: [{ label: "Limpar filtros", variant: "secondary" }, { label: "Aplicar" }],
        },
      });
      const buttons = wrapper.findAllComponents(Button);

      expect(wrapper.findComponent(VCardActions).classes()).toContain("justify-end");
      expect(buttons.map((button) => button.text())).toEqual(["Limpar filtros", "Aplicar"]);
      expect(buttons[0]?.props("variant")).toBe("secondary");
    });

    it("should leave the default variant to the button, primary, as USection does", async () => {
      const { wrapper } = await mountSideContent({ state: { actions: [{ label: "Aplicar" }] } });

      expect(wrapper.findComponent(Button).props("variant")).toBeUndefined();
    });

    it("should call onClick without closing", async () => {
      const onClick = vi.fn();
      const { wrapper, onUpdate } = await mountSideContent({
        state: { actions: [{ label: "Aplicar", onClick }] },
      });

      await wrapper.findComponent(Button).trigger("click");

      expect(onClick).toHaveBeenCalledOnce();
      expect(onUpdate).not.toHaveBeenCalled();
    });
  });

  describe("focus", () => {
    it("should move the focus into the content once open and back when closed", async () => {
      const origin = document.createElement("button");
      document.body.append(origin);
      origin.focus();
      const { props } = await mountSideContent({
        state: { modelValue: false },
        slot: () => [h("p", content), h("input", { "data-test": "field" })],
      });

      props.modelValue = true;
      await flushPromises();
      expect(document.activeElement).toBe(document.querySelector("[data-test=field]"));

      props.modelValue = false;
      await flushPromises();
      expect(document.activeElement).toBe(origin);
    });

    it("should move the focus inside when it mounts open", async () => {
      const { wrapper } = await mountSideContent();
      await flushPromises();

      expect(document.activeElement).toBe(findClose(wrapper).element);
    });
  });
});

function findDrawer(wrapper: VueWrapper) {
  return wrapper.findComponent(VNavigationDrawer);
}

/** The drawer's element. The drawer renders a fragment, with its scrim beside it. */
function findPanel(wrapper: VueWrapper) {
  return wrapper.find(".v-navigation-drawer");
}

function findClose(wrapper: VueWrapper) {
  return wrapper.findComponent(VIconBtn);
}

function findTitleText(wrapper: VueWrapper) {
  return wrapper.findComponent(VCardTitle).find("span");
}
