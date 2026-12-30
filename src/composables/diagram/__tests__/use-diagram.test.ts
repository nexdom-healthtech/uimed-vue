import { createMermaid, type Mermaid } from "mermaid";
import { defineComponent, ref, type Ref } from "vue";
import { flushPromises, mount } from "@vue/test-utils";
import { useTheme } from "vuetify";
import { useDiagram } from "@/composables/diagram/use-diagram.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

// The real Mermaid, unless a test replaces an instance: it also draws in jsdom
vi.mock(import("mermaid"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, createMermaid: vi.fn(original.createMermaid) };
});

const diagram = 'flowchart TD\nn0("<b>A</b>")\nn1("<b>B</b>")\nn0 --- n1\nclass n1 selected';

describe("useDiagram", () => {
  describe("drawing", () => {
    it("should draw the diagram once mounted", async () => {
      const { result } = mountDiagram(ref(diagram));
      expect(result.svg.value).toBeUndefined();
      expect(result.loading.value).toBe(true);

      await waitForDrawing(result);

      expect(getTexts(result.svg.value)).toEqual(["A", "B"]);
      expect(result.loading.value).toBe(false);
      expect(result.failed.value).toBe(false);
    });

    it("should draw with the theme's colors and font", async () => {
      const { result, colors } = mountDiagram(ref(diagram));
      await waitForDrawing(result);

      const svg = parse(result.svg.value);
      const style = svg.getAttribute("style");
      expect(style).toContain("Unimed Sans");
      expect(style).toContain(`--mermaid-lineColor,${colors.primary}`);
      expect(style).toContain(`--mermaid-primaryColor,${colors.surface}`);
      expect(style).toContain(`--mermaid-primaryBorderColor,${colors.surface}`);
      expect(style).toContain(`--mermaid-nodeTextColor,${colors["on-surface"]}`);
    });

    it("should only outline the selected items, in the primary color", async () => {
      const { result, colors } = mountDiagram(ref(diagram));
      await waitForDrawing(result);

      const [first, second] = parse(result.svg.value).querySelectorAll(".node rect");
      expect(first!.getAttribute("stroke")).not.toBe(colors.primary);
      expect(second!.getAttribute("stroke")).toBe(colors.primary);
      expect(second!.getAttribute("stroke-width")).toBe("3px");
    });

    it("should shrink to the available width and keep common titles in a single line", async () => {
      const title = "618 – Unimed Vale do Iguaçu";
      const { result } = mountDiagram(ref(`flowchart TD\nn0("<b>${title}</b>")`));
      await waitForDrawing(result);

      expect(parse(result.svg.value).getAttribute("width")).toBe("100%");
      expect(getTexts(result.svg.value)).toEqual([title]);
    });

    it("should draw in strict mode, without looking for other diagrams in the page", async () => {
      const mermaid = mockMermaid(() => Promise.resolve("<svg></svg>"));
      const { result } = mountDiagram(ref(diagram));
      await waitForDrawing(result);

      expect(mermaid.initialize).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ startOnLoad: false, securityLevel: "strict", theme: "base" }),
      );
    });

    it("should give each diagram of the page its own id", async () => {
      const results: Diagram[] = [];
      const Child = defineComponent({
        setup() {
          results.push(useDiagram(diagram));
          return () => null;
        },
      });
      mount(
        { components: { Child }, template: "<child /><child />" },
        { global: { plugins: [vueTestUtilsPluginUimed()] } },
      );
      await Promise.all(results.map(waitForDrawing));

      const [first, second] = results.map(({ svg }) => parse(svg.value).id);
      expect(first).toBeTruthy();
      expect(second).toBeTruthy();
      expect(first).not.toBe(second);
    });
  });

  describe("empty text", () => {
    it("should not load Mermaid", async () => {
      const { result } = mountDiagram(ref(""));
      await flushPromises();

      expect(createMermaid).not.toHaveBeenCalled();
      expect(result.svg.value).toBeUndefined();
      expect(result.loading.value).toBe(false);
      expect(result.failed.value).toBe(false);
    });

    it("should remove the drawing when the text becomes empty", async () => {
      const text = ref(diagram);
      const { result } = mountDiagram(text);
      await waitForDrawing(result);

      text.value = "";
      await flushPromises();

      expect(result.svg.value).toBeUndefined();
      expect(result.loading.value).toBe(false);
      expect(result.failed.value).toBe(false);
    });
  });

  describe("changes", () => {
    it("should keep the drawing until the next one is ready", async () => {
      const text = ref("first");
      const second = deferDrawing();
      mockMermaid((_, current) =>
        current.startsWith("first") ? Promise.resolve("<svg>1</svg>") : second.promise,
      );
      const { result } = mountDiagram(text);
      await waitForDrawing(result);

      text.value = "second";
      await flushPromises();
      expect(result.svg.value).toBe("<svg>1</svg>");
      expect(result.loading.value).toBe(false);

      second.resolve("<svg>2</svg>");
      await flushPromises();
      expect(result.svg.value).toBe("<svg>2</svg>");
    });

    it("should discard a drawing that is ready after a newer one", async () => {
      const text = ref("first");
      const first = deferDrawing();
      mockMermaid((_, current) =>
        current.startsWith("first") ? first.promise : Promise.resolve("<svg>2</svg>"),
      );
      const { result } = mountDiagram(text);
      await flushPromises();

      text.value = "second";
      await waitForDrawing(result);
      first.resolve("<svg>1</svg>");
      await flushPromises();

      expect(result.svg.value).toBe("<svg>2</svg>");
    });

    it("should discard a drawing that is ready after unmounting", async () => {
      const drawing = deferDrawing();
      mockMermaid(() => drawing.promise);
      const { result, wrapper } = mountDiagram(ref(diagram));
      await flushPromises();

      wrapper.unmount();
      drawing.resolve("<svg></svg>");
      await flushPromises();

      expect(result.svg.value).toBeUndefined();
    });
  });

  describe("failure", () => {
    it("should report that the diagram couldn't be drawn", async () => {
      mockMermaid(() => Promise.reject(new Error("failed")));
      const { result } = mountDiagram(ref(diagram));

      await vi.waitFor(() => expect(result.failed.value).toBe(true));

      expect(result.svg.value).toBeUndefined();
      expect(result.loading.value).toBe(false);
    });

    it("should remove the previous drawing, and recover with the next one", async () => {
      const text = ref("first");
      mockMermaid((_, current) =>
        current.startsWith("broken")
          ? Promise.reject(new Error("failed"))
          : Promise.resolve("<svg></svg>"),
      );
      const { result } = mountDiagram(text);
      await waitForDrawing(result);

      text.value = "broken";
      await vi.waitFor(() => expect(result.failed.value).toBe(true));
      expect(result.svg.value).toBeUndefined();

      text.value = "third";
      await waitForDrawing(result);
      expect(result.failed.value).toBe(false);
    });
  });
});

type Diagram = ReturnType<typeof useDiagram>;

function mountDiagram(text: Ref<string>) {
  let result!: Diagram;
  let colors!: Record<string, string>;
  const wrapper = mount(
    defineComponent({
      setup() {
        result = useDiagram(text);
        colors = useTheme().current.value.colors as Record<string, string>;
        return () => null;
      },
    }),
    { global: { plugins: [vueTestUtilsPluginUimed()] } },
  );
  return { wrapper, result, colors };
}

/** Replaces the instances of the current test, drawing with `render` */
function mockMermaid(render: (id: string, text: string) => Promise<string>) {
  const mermaid = {
    initialize: vi.fn(),
    render: async (id: string, text: string) => ({ svg: await render(id, text) }),
  };
  vi.mocked(createMermaid).mockImplementation(() => mermaid as unknown as Mermaid);
  onTestFinished(() => {
    vi.mocked(createMermaid).mockReset();
  });
  return mermaid;
}

/** A drawing that is only ready when the test resolves it */
function deferDrawing() {
  let resolve!: (svg: string) => void;
  const promise = new Promise<string>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

async function waitForDrawing({ svg }: Diagram) {
  await vi.waitFor(() => expect(svg.value).toBeDefined());
}

function parse(svg = "") {
  return new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;
}

function getTexts(svg?: string) {
  return [...parse(svg).querySelectorAll("tspan")].map((line) => line.textContent);
}
