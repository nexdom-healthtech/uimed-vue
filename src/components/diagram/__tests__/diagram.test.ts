import { createMermaid } from "mermaid";
import { flushPromises, mount, renderToString } from "@vue/test-utils";
import { VCardText, VSheet } from "vuetify/components";
import Diagram from "@/components/diagram/diagram.vue";
import type { DiagramProps } from "@/components/diagram/types.ts";
import SkeletonLoader from "@/components/skeleton-loader/skeleton-loader.vue";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

vi.mock(import("mermaid"), async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, createMermaid: vi.fn(original.createMermaid) };
});

const label = "Hierarquia da Unimed Paraná";
const items = [
  { id: "950", title: "950 – Unimed Mercosul", subtitle: "Confederação" },
  { id: "975", title: "975 – Unimed Paraná", parentIds: ["950"], selected: true },
];
const descriptions = [
  "950 – Unimed Mercosul, Confederação",
  "975 – Unimed Paraná. Superior: 950 – Unimed Mercosul. Item selecionado",
];

describe("Diagram", () => {
  it("should render a rounded sheet in the background color, with a minimum size", () => {
    const sheet = mountDiagram({ dataTestid: "diagram" }).findComponent(VSheet);

    expect(sheet.props()).toMatchObject({
      color: "background",
      rounded: true,
      minWidth: 100,
      minHeight: 100,
    });
    expect(sheet.attributes("data-testid")).toBe("diagram");
  });

  it("should show the skeleton until the diagram is drawn", async () => {
    const wrapper = mountDiagram();
    expect(wrapper.findComponent(SkeletonLoader).props()).toMatchObject({
      loading: true,
      type: "image",
    });
    expect(wrapper.find("svg").exists()).toBe(false);

    await waitForDrawing(wrapper);

    expect(wrapper.findComponent(SkeletonLoader).exists()).toBe(false);
  });

  it("should center the drawing and hide it from assistive technologies", async () => {
    const wrapper = mountDiagram();
    await waitForDrawing(wrapper);

    const drawing = wrapper.find("[aria-hidden='true']");
    expect(drawing.classes()).toEqual(["text-center"]);
    expect(drawing.findAll("svg .node")).toHaveLength(2);
  });

  it("should describe the items in a visually hidden list, named by the label", async () => {
    const wrapper = mountDiagram();
    await waitForDrawing(wrapper);

    const list = wrapper.find("ul");
    expect(list.attributes("aria-label")).toBe(label);
    expect(list.element.parentElement!.className).toBe("d-sr-only");
    expect(wrapper.findComponent(VCardText).exists()).toBe(false);
    expect(list.findAll("li").map((item) => item.text())).toEqual(descriptions);
  });

  it("should show the list in place of the drawing when it fails", async () => {
    vi.mocked(createMermaid).mockImplementationOnce(() => {
      throw new Error("failed");
    });
    const wrapper = mountDiagram();

    await vi.waitFor(() => expect(wrapper.findComponent(VCardText).exists()).toBe(true));

    const text = wrapper.findComponent(VCardText);
    expect(text.classes()).not.toContain("d-sr-only");
    expect(text.find("ul").attributes("aria-label")).toBe(label);
    expect(text.findAll("li").map((item) => item.text())).toEqual(descriptions);

    expect(wrapper.find("svg").exists()).toBe(false);
    expect(wrapper.findComponent(SkeletonLoader).exists()).toBe(false);
  });

  it("should update the drawing and the list with the items", async () => {
    const wrapper = mountDiagram();
    await waitForDrawing(wrapper);

    await wrapper.setProps({ items: items.slice(0, 1) });
    await vi.waitFor(() => expect(wrapper.findAll("svg .node")).toHaveLength(1));

    expect(wrapper.findAll("li")).toHaveLength(1);
  });

  it("should render only the sheet without items", async () => {
    const wrapper = mountDiagram({ items: [] });
    await flushPromises();

    expect(wrapper.findComponent(VSheet).element.children).toHaveLength(0);
    expect(createMermaid).not.toHaveBeenCalled();
  });

  it("should render the skeleton and the list on the server", async () => {
    const html = await renderToString(Diagram, {
      props: { label, items },
      global: { plugins: [vueTestUtilsPluginUimed()] },
    });

    expect(html).toContain("v-skeleton-loader");
    expect(html).toContain(descriptions[1]);
    expect(html).not.toContain("<svg");
  });
});

function mountDiagram(props: Partial<DiagramProps> = {}) {
  return mount(Diagram, {
    props: { label, items, ...props },
    global: { plugins: [vueTestUtilsPluginUimed()] },
  });
}

async function waitForDrawing(wrapper: ReturnType<typeof mountDiagram>) {
  await vi.waitFor(() => expect(wrapper.find("svg").exists()).toBe(true));
}
