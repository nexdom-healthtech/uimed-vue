import { mount } from "@vue/test-utils";
import { VCol, VDivider, VRow } from "vuetify/components";
import Button from "@/components/button/button.vue";
import type { SectionAction } from "@/components/sections/section/types.ts";
import AdvancedTableBar from "@/components/tables/advanced-table-bar.vue";
import type { AdvancedTableBarProps } from "@/components/tables/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

const selectionActions: SectionAction[] = [
  { label: "Reenviar 2" },
  { label: "Descartar 2", variant: "primary", color: "danger" },
];

describe("AdvancedTableBar", () => {
  it("should render only an empty live region while nothing is selected", () => {
    const wrapper = mountBar({ selectionActions });
    const output = wrapper.find("output");

    expect(output.exists()).toBe(true);
    expect(output.text()).toBe("");
    expect(findBarColumns(wrapper)).toHaveLength(1);
    expect(findSelectionColumns(wrapper)).toHaveLength(1);
    expect(findButtons(wrapper)).toHaveLength(0);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountBar({}, { class: "random-class" });
    expect(wrapper.find(".random-class").exists()).toBe(false);
  });

  it("should keep the selection at the start and push its actions to the end", () => {
    const wrapper = mountBar({ selectedCount: 2, selectionActions });

    expect(findBarRow(wrapper).props("justify")).toBe("space-between");
    expect(findBarColumns(wrapper).map((column) => column.props("cols"))).toEqual(["auto", "auto"]);
    expect(findActionsRow(wrapper).props("justify")).toBe("end");
  });

  it("should center the selection and its actions on the line", () => {
    const wrapper = mountBar({ selectedCount: 2, selectionActions });

    expect(findBarRow(wrapper).props("align")).toBe("center");
    expect(findSelectionRow(wrapper).props("align")).toBe("center");
    expect(findActionsRow(wrapper).props("align")).toBe("center");
  });

  it("should not render a divider", () => {
    const wrapper = mountBar({ selectedCount: 2, selectionActions });
    expect(wrapper.findComponent(VDivider).exists()).toBe(false);
  });

  describe("selectedCount", () => {
    it("should tell how many records are selected", () => {
      const wrapper = mountBar({ selectedCount: 3 });
      expect(wrapper.find("output").text()).toBe("3 itens selecionados");
    });

    it("should render the clear button after the number of selected records", () => {
      const wrapper = mountBar({ selectedCount: 1 });
      const columns = findSelectionColumns(wrapper);

      expect(columns).toHaveLength(2);
      expect(columns.map((column) => column.props("cols"))).toEqual(["auto", "auto"]);
      expect(columns[0].find("output").exists()).toBe(true);
      const button = columns[1].findComponent(Button);
      expect(button.text()).toBe("Limpar seleção");
      expect(button.props("variant")).toBe("ghost");
    });

    it("should emit clear when the clear button is clicked", async () => {
      const wrapper = mountBar({ selectedCount: 2 });
      await findButtons(wrapper)[0].trigger("click");
      expect(wrapper.emitted("clear")).toHaveLength(1);
    });
  });

  describe("selectionActions", () => {
    it("should render the selection actions in order, each in a column of its own width", () => {
      const wrapper = mountBar({ selectedCount: 2, selectionActions });

      expect(findActionButtons(wrapper).map((button) => button.text())).toEqual([
        "Reenviar 2",
        "Descartar 2",
      ]);
      expect(findActionColumns(wrapper).map((column) => column.props("cols"))).toEqual([
        "auto",
        "auto",
      ]);
    });

    it("should make the selection actions secondary unless they set a variant", () => {
      const wrapper = mountBar({ selectedCount: 2, selectionActions });
      const [resend, discard] = findActionButtons(wrapper);

      expect(resend.props("variant")).toBe("secondary");
      expect(discard.props("variant")).toBe("primary");
      expect(discard.props("color")).toBe("danger");
    });

    it("should call the clicked selection action", async () => {
      const onClick = vi.fn();
      const wrapper = mountBar({
        selectedCount: 1,
        selectionActions: [{ label: "Reenviar 1", onClick }],
      });

      await findActionButtons(wrapper)[0].trigger("click");

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0][0]).toBeInstanceOf(MouseEvent);
    });

    it("should not pass the label nor the click handler to the button", () => {
      const wrapper = mountBar({
        selectedCount: 1,
        selectionActions: [{ label: "Reenviar 1", onClick: vi.fn() }],
      });
      const button = findActionButtons(wrapper)[0];

      expect(button.attributes("label")).toBeUndefined();
      expect(button.attributes("onclick")).toBeUndefined();
    });
  });
});

function mountBar(props: Partial<AdvancedTableBarProps> = {}, attrs: Record<string, unknown> = {}) {
  return mount(AdvancedTableBar, {
    props: { selectionActions: [], selectedCount: 0, ...props },
    attrs,
    global: {
      plugins: [vueTestUtilsPluginUimed()],
    },
  });
}

/** The bar's own row, around the selection and its actions */
function findBarRow(wrapper: ReturnType<typeof mountBar>) {
  return wrapper.findComponent(VRow);
}

/** The direct columns of the given row */
function findDirectColumns(row: ReturnType<typeof findBarRow>) {
  return row
    .findAllComponents(VCol)
    .filter((column) => column.element.parentElement === row.element);
}

/** The columns of the bar's own row: the selection's, and its actions' while records are selected */
function findBarColumns(wrapper: ReturnType<typeof mountBar>) {
  return findDirectColumns(findBarRow(wrapper));
}

/** The row of the selection, at the start of the bar */
function findSelectionRow(wrapper: ReturnType<typeof mountBar>) {
  return findBarColumns(wrapper)[0].findComponent(VRow);
}

function findSelectionColumns(wrapper: ReturnType<typeof mountBar>) {
  return findDirectColumns(findSelectionRow(wrapper));
}

/** The row of the selection actions, at the end of the bar */
function findActionsRow(wrapper: ReturnType<typeof mountBar>) {
  return findBarColumns(wrapper)[1].findComponent(VRow);
}

function findActionColumns(wrapper: ReturnType<typeof mountBar>) {
  return findDirectColumns(findActionsRow(wrapper));
}

function findActionButtons(wrapper: ReturnType<typeof mountBar>) {
  return findActionsRow(wrapper).findAllComponents(Button);
}

function findButtons(wrapper: ReturnType<typeof mountBar>) {
  return wrapper.findAllComponents(Button);
}
