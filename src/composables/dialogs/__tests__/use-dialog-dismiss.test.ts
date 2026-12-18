import { useDialogDismiss } from "@/composables/dialogs/use-dialog-dismiss.ts";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { nextTick, ref } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";

describe("useDialogDismiss", () => {
  const wrappers: VueWrapper[] = [];

  afterEach(() => {
    wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
    document.body.innerHTML = "";
  });

  /** Mounts a component using the composable, with a dialog element holding a button. */
  function mountDialog({
    isActive = false,
    router,
    rendered = true,
  }: { isActive?: boolean; router?: Router; rendered?: boolean } = {}) {
    const active = ref(isActive);
    const element = document.createElement("div");
    element.append(document.createElement("button"));
    document.body.append(element);
    const dismiss = vi.fn();
    let onKeydown: (event: KeyboardEvent) => void = () => {};
    const wrapper = mount(
      {
        setup() {
          // A ref and a getter, the two forms the composable accepts
          ({ onKeydown } = useDialogDismiss({
            isActive: active,
            element: () => (rendered ? element : undefined),
            dismiss,
          }));
          return () => null;
        },
      },
      { global: { plugins: router ? [router] : [] } },
    );
    wrappers.push(wrapper);

    return {
      element,
      dismiss,
      onKeydown: (event: KeyboardEvent) => onKeydown(event),
      setActive: async (value: boolean) => {
        active.value = value;
        await nextTick();
      },
    };
  }

  describe("Esc", () => {
    function keydown(key: string, target: Element) {
      const event = new KeyboardEvent("keydown", { key });
      Object.defineProperty(event, "target", { value: target });
      return event;
    }

    it("should dismiss the dialog when Esc is pressed", () => {
      const { element, dismiss, onKeydown } = mountDialog({ isActive: true });

      onKeydown(keydown("Escape", element));

      expect(dismiss).toHaveBeenCalledOnce();
    });

    it("should not dismiss the dialog on other keys", () => {
      const { element, dismiss, onKeydown } = mountDialog({ isActive: true });

      onKeydown(keydown("Enter", element));

      expect(dismiss).not.toHaveBeenCalled();
    });

    it("should leave Esc to a combobox whose menu is open, which closes the menu", () => {
      const { element, dismiss, onKeydown } = mountDialog({ isActive: true });
      const combobox = document.createElement("input");
      combobox.setAttribute("role", "combobox");
      combobox.setAttribute("aria-expanded", "true");
      element.append(combobox);

      onKeydown(keydown("Escape", combobox));

      expect(dismiss).not.toHaveBeenCalled();
    });

    it("should dismiss the dialog from a combobox whose menu is closed", () => {
      const { element, dismiss, onKeydown } = mountDialog({ isActive: true });
      const combobox = document.createElement("input");
      combobox.setAttribute("role", "combobox");
      combobox.setAttribute("aria-expanded", "false");
      element.append(combobox);

      onKeydown(keydown("Escape", combobox));

      expect(dismiss).toHaveBeenCalledOnce();
    });

    it("should dismiss the dialog from an expanded element that isn't a combobox", () => {
      const { element, dismiss, onKeydown } = mountDialog({ isActive: true });
      const button = document.createElement("button");
      button.setAttribute("aria-expanded", "true");
      element.append(button);

      onKeydown(keydown("Escape", button));

      expect(dismiss).toHaveBeenCalledOnce();
    });

    it("should dismiss the dialog when the event has no element as target", () => {
      const { dismiss, onKeydown } = mountDialog({ isActive: true });

      onKeydown(new KeyboardEvent("keydown", { key: "Escape" }));

      expect(dismiss).toHaveBeenCalledOnce();
    });
  });

  describe("back button", () => {
    it("should dismiss the dialog with the focus and stay on the page", async () => {
      const router = await createRouterAt("/units");
      const { element, dismiss, setActive } = mountDialog({ router });
      await setActive(true);
      element.querySelector("button")?.focus();

      await goBack(router);

      expect(dismiss).toHaveBeenCalledOnce();
      expect(router.currentRoute.value.path).toBe("/units");
    });

    it("should dismiss the dialog when the focus is lost on the page", async () => {
      const router = await createRouterAt("/units");
      const { dismiss, setActive } = mountDialog({ router });
      await setActive(true);

      await goBack(router);

      expect(dismiss).toHaveBeenCalledOnce();
      expect(router.currentRoute.value.path).toBe("/units");
    });

    it("should leave the back button to a dialog opened from it, which has the focus", async () => {
      const router = await createRouterAt("/units");
      const { dismiss, setActive } = mountDialog({ router });
      await setActive(true);
      const other = document.createElement("button");
      document.body.append(other);
      other.focus();

      await goBack(router);

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should not stop the navigations that don't come from the history", async () => {
      const router = await createRouterAt("/units");
      const { dismiss, setActive } = mountDialog({ router });
      await setActive(true);

      const navigation = router.push("/");
      await vi.runAllTimersAsync();
      await navigation;

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should only count a back button for the navigation it started", async () => {
      const router = await createRouterAt("/units");
      const { dismiss, setActive } = mountDialog({ router });
      await setActive(true);
      await goBack(router);
      dismiss.mockClear();

      const navigation = router.push("/");
      await vi.runAllTimersAsync();
      await navigation;

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should leave the back button to the focused element while the dialog isn't rendered", async () => {
      const router = await createRouterAt("/units");
      const { setActive, dismiss } = mountDialog({ router, rendered: false });
      await setActive(true);
      const other = document.createElement("button");
      document.body.append(other);
      other.focus();

      await goBack(router);

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should not watch the back button while the dialog is closed", async () => {
      const router = await createRouterAt("/units");
      const { dismiss } = mountDialog({ router });

      await goBack(router);

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should stop watching the back button once the dialog closes", async () => {
      const router = await createRouterAt("/units");
      const { dismiss, setActive } = mountDialog({ router });
      await setActive(true);
      await setActive(false);

      await goBack(router);

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should not hold the navigations once the dialog closes", async () => {
      const router = await createRouterAt("/units");
      const { setActive } = mountDialog({ router });
      await setActive(true);
      await setActive(false);

      // Without running the timers, which a guard left behind would wait for
      await router.push("/");

      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should not count a back button pressed while closed once it opens again", async () => {
      const router = await createRouterAt("/units");
      const { dismiss, setActive } = mountDialog({ router });
      await setActive(true);
      await setActive(false);
      await goBack(router);
      await router.push("/units");
      await setActive(true);

      const navigation = router.push("/");
      await vi.runAllTimersAsync();
      await navigation;

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should stop watching the back button once unmounted", async () => {
      const router = await createRouterAt("/units");
      const { dismiss, setActive } = mountDialog({ router });
      await setActive(true);
      wrappers.splice(0).forEach((wrapper) => wrapper.unmount());

      await goBack(router);

      expect(dismiss).not.toHaveBeenCalled();
      expect(router.currentRoute.value.path).toBe("/");
    });

    it("should not watch the back button without vue-router", async () => {
      const addEventListener = vi.spyOn(globalThis, "addEventListener");
      const { setActive } = mountDialog();

      await setActive(true);

      expect(addEventListener).not.toHaveBeenCalledWith("popstate", expect.anything());
      addEventListener.mockRestore();
    });
  });
});

/** Creates a router whose history goes from "/" to the given path. */
async function createRouterAt(path: string) {
  const page = { render: () => null };
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/", component: page },
      { path, component: page },
    ],
  });
  await router.push("/");
  await router.push(path);
  return router;
}

/**
 * Goes back in the history as the browser's back button does: the router starts the navigation,
 * and the window receives `popstate` right after.
 */
async function goBack(router: Router) {
  router.back();
  // In a browser, the router reaches its guards before the window receives `popstate`
  await flushPromises();
  globalThis.dispatchEvent(new PopStateEvent("popstate"));
  await vi.runAllTimersAsync();
}
