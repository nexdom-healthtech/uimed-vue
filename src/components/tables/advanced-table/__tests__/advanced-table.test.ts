import { mount } from "@vue/test-utils";
import { h, nextTick, toRaw } from "vue";
import {
  VCheckboxBtn,
  VCol,
  VDataTable,
  VPagination,
  VRow,
  VSkeletonLoader,
} from "vuetify/components";
import Column from "@/components/grid/column/column.vue";
import Row from "@/components/grid/row/row.vue";
import IconButton from "@/components/icon-button/icon-button.vue";
import AdvancedTableBar from "@/components/tables/advanced-table-bar.vue";
import AdvancedTable from "@/components/tables/advanced-table/advanced-table.vue";
import type {
  AdvancedTableHeader,
  AdvancedTableProps,
} from "@/components/tables/advanced-table/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";

type Patient = { id: number; name: string; plan: string; city: string };

const headers: AdvancedTableHeader<Patient>[] = [
  { key: "name", title: "Nome" },
  { key: "plan", title: "Plano" },
];

const patients: Patient[] = [
  { id: 1, name: "Bruno Lima", plan: "Prata", city: "Recife" },
  { id: 2, name: "Ana Souza", plan: "Ouro", city: "Curitiba" },
  { id: 3, name: "Carla Dias", plan: "Bronze", city: "Salvador" },
];

/** 15 records, so the default 10 records per page make two pages */
const manyPatients: Patient[] = Array.from({ length: 15 }, (_, index) => ({
  id: index + 1,
  name: `Paciente ${String(index + 1).padStart(2, "0")}`,
  plan: "Ouro",
  city: "Recife",
}));

describe("AdvancedTable", () => {
  it("should render a data table inside a row", () => {
    const wrapper = mountTable();
    expect(findVDataTable(wrapper).exists()).toBe(true);
    expect(findOuterRow(wrapper).exists()).toBe(true);
  });

  it("should not inherit unexpected attributes", () => {
    const wrapper = mountTable({}, { attrs: { class: "random-class", style: "color: red" } });
    expect(wrapper.find(".random-class").exists()).toBe(false);
    expect(wrapper.find("[style='color: red']").exists()).toBe(false);
  });

  it("should set the data-testid on its row", () => {
    const wrapper = mountTable({ dataTestid: "table-test-id" });
    expect(findOuterRow(wrapper).props("dataTestid")).toBe("table-test-id");
  });

  it("should hide Vuetify's footer", () => {
    expect(findVDataTable(mountTable()).props("hideDefaultFooter")).toBe(true);
  });

  describe("headers", () => {
    it("should render the column titles in order", () => {
      const wrapper = mountTable();
      expect(findHeaderTexts(wrapper)).toEqual(["Nome", "Plano"]);
    });

    it("should render each record's values in the columns' order", () => {
      const wrapper = mountTable();
      expect(findCellTexts(wrapper)[0]).toEqual(["Bruno Lima", "Prata"]);
    });

    it("should sort the records by the clicked column", async () => {
      const wrapper = mountTable();
      await wrapper.findAll("thead th")[0].find(".v-data-table-header__content").trigger("click");
      expect(findCellTexts(wrapper).map(([name]) => name)).toEqual([
        "Ana Souza",
        "Bruno Lima",
        "Carla Dias",
      ]);
    });
  });

  describe("items", () => {
    it("should render a row per record", () => {
      expect(findBodyRows(mountTable())).toHaveLength(3);
    });

    it("should tell there are no records when there are none", () => {
      const wrapper = mountTable({ items: [] });
      expect(wrapper.find("tbody").text()).toBe("Nenhum registro encontrado.");
    });

    it("should tell there are no records when items is undefined", () => {
      const wrapper = mountTable({ items: undefined });
      expect(wrapper.find("tbody").text()).toBe("Nenhum registro encontrado.");
    });
  });

  describe("itemsPerPage and page", () => {
    it("should show 10 records per page by default", () => {
      expect(findBodyRows(mountTable({ items: manyPatients }))).toHaveLength(10);
    });

    it("should show the given number of records per page", () => {
      expect(findBodyRows(mountTable({ items: manyPatients, itemsPerPage: 4 }))).toHaveLength(4);
    });

    it("should not show the page controls when every record fits in one page", () => {
      const wrapper = mountTable();
      expect(wrapper.findComponent(VPagination).exists()).toBe(false);
    });

    it("should show the page controls at the end of the table when there's more than one page", () => {
      const wrapper = mountTable({ items: manyPatients });
      const pagination = wrapper.findComponent(VPagination);
      expect(pagination.props("length")).toBe(2);
      expect(pagination.props("totalVisible")).toBe(2);
      const paginationRow = findVDataTable(wrapper).findComponent(Row);
      expect(paginationRow.props("alignX")).toBe("end");
      expect(paginationRow.findComponent(Column).props("cols")).toBe("auto");
    });

    it("should let the page buttons fit the width when there are many pages", () => {
      const wrapper = mountTable({ items: manyPatients, itemsPerPage: 2 });
      expect(wrapper.findComponent(VPagination).props("totalVisible")).toBeUndefined();
    });

    it("should start at the first page", () => {
      const wrapper = mountTable({ items: manyPatients });
      expect(findCellTexts(wrapper)[0][0]).toBe("Paciente 01");
      expect(wrapper.findComponent(VPagination).props("modelValue")).toBe(1);
    });

    it("should show the given page", () => {
      const wrapper = mountTable({ items: manyPatients, page: 2 });
      expect(findBodyRows(wrapper)).toHaveLength(5);
      expect(findCellTexts(wrapper)[0][0]).toBe("Paciente 11");
    });

    it("should emit the page chosen on the page controls", async () => {
      const wrapper = mountTable({ items: manyPatients });
      wrapper.findComponent(VPagination).vm.$emit("update:modelValue", 2);
      await nextTick();
      expect(wrapper.emitted("update:page")).toEqual([[2]]);
      expect(findCellTexts(wrapper)[0][0]).toBe("Paciente 11");
    });
  });

  describe("sortBy", () => {
    it("should sort the records initially", () => {
      const wrapper = mountTable({ sortBy: [{ key: "plan", order: "desc" }] });
      expect(findCellTexts(wrapper).map(([, plan]) => plan)).toEqual(["Prata", "Ouro", "Bronze"]);
    });

    it("should keep the records' order without it", () => {
      const wrapper = mountTable();
      expect(findCellTexts(wrapper).map(([name]) => name)).toEqual([
        "Bruno Lima",
        "Ana Souza",
        "Carla Dias",
      ]);
    });
  });

  describe("search", () => {
    it("should list only the records that contain the search, ignoring case", () => {
      const wrapper = mountTable({ search: "ANA" });
      expect(findCellTexts(wrapper)).toEqual([["Ana Souza", "Ouro"]]);
    });

    it("should search the properties without a column too", () => {
      const wrapper = mountTable({ search: "salvador" });
      expect(findCellTexts(wrapper)).toEqual([["Carla Dias", "Bronze"]]);
    });

    it("should tell no record matches the search", () => {
      const wrapper = mountTable({ search: "zzz" });
      expect(wrapper.find("tbody").text()).toBe("Nenhum resultado para a pesquisa.");
    });

    it("should go back to the first page when the search changes", async () => {
      const wrapper = mountTable({ items: manyPatients, page: 2 });
      await wrapper.setProps({ search: "Paciente" });
      expect(wrapper.emitted("update:page")).toEqual([[1]]);
    });
  });

  describe("the bar", () => {
    it("should not render the bar when rows can't be selected", () => {
      const wrapper = mountTable();
      expect(wrapper.findComponent(AdvancedTableBar).exists()).toBe(false);
      expect(findOuterColumns(wrapper)).toHaveLength(1);
    });

    it("should render the bar in a line above the table when rows can be selected", () => {
      const wrapper = mountTable({ selectable: true });
      const columns = findOuterColumns(wrapper);
      expect(columns).toHaveLength(2);
      const bar = columns[0].findComponent(AdvancedTableBar);
      expect(bar.props("selectedCount")).toBe(0);
      expect(bar.props("selectionActions")).toEqual([]);
      expect(columns[0].props("cols")).toBe("12");
      expect(columns[1].findComponent(VDataTable).exists()).toBe(true);
    });

    it("should only hide the bar visually while nothing is selected", () => {
      const wrapper = mountTable({ selectable: true });
      const column = findOuterColumns(wrapper)[0];
      expect(column.classes()).toContain("d-sr-only");
      expect(column.find("output").exists()).toBe(true);
    });

    it("should show the bar while records are selected", async () => {
      const wrapper = mountTable({ selectable: true });
      findVDataTable(wrapper).vm.$emit("update:modelValue", [patients[0]]);
      await nextTick();
      expect(findOuterColumns(wrapper)[0].classes()).not.toContain("d-sr-only");
      findVDataTable(wrapper).vm.$emit("update:modelValue", []);
      await nextTick();
      expect(findOuterColumns(wrapper)[0].classes()).toContain("d-sr-only");
    });
  });

  describe("selectable", () => {
    it("should not render the checkboxes by default", () => {
      const wrapper = mountTable();
      expect(findVDataTable(wrapper).props("showSelect")).toBe(false);
      expect(wrapper.findAllComponents(VCheckboxBtn)).toHaveLength(0);
    });

    it("should select the records of the current page from the header", () => {
      const wrapper = mountTable({ selectable: true });
      const table = findVDataTable(wrapper);
      expect(table.props("showSelect")).toBe(true);
      expect(table.props("selectStrategy")).toBe("page");
      expect(table.props("returnObject")).toBe(true);
    });

    it("should name the header checkbox after selecting every record", () => {
      const wrapper = mountTable({ selectable: true });
      expect(wrapper.find("thead input").attributes("aria-label")).toBe("Selecionar todos");
    });

    it("should name each row's checkbox after its record", () => {
      const wrapper = mountTable({ selectable: true });
      const labels = findBodyRows(wrapper).map((row) => row.find("input").attributes("aria-label"));
      expect(labels).toEqual([
        "Selecionar Bruno Lima",
        "Selecionar Ana Souza",
        "Selecionar Carla Dias",
      ]);
    });

    it("should emit the selected records", async () => {
      const wrapper = mountTable({ selectable: true });
      await findBodyRows(wrapper)[1].find("input").trigger("click");
      const emitted = wrapper.emitted<[Patient[]]>("update:selected")!;
      expect(emitted).toHaveLength(1);
      expect(emitted[0][0].map((item) => toRaw(item))).toEqual([patients[1]]);
    });

    it("should check and highlight the selected rows", () => {
      const wrapper = mountTable({ selectable: true, selected: [patients[2]] });
      const rows = findBodyRows(wrapper);
      expect(rows[2].classes()).toContain("bg-success");
      expect(rows[2].find("input").element.checked).toBe(true);
      expect(rows[0].classes()).not.toContain("bg-success");
      expect(rows[0].find("input").element.checked).toBe(false);
    });

    it("should tell the bar how many records are selected", () => {
      const wrapper = mountTable({ selectable: true, selected: [patients[0], patients[2]] });
      expect(wrapper.findComponent(AdvancedTableBar).props("selectedCount")).toBe(2);
    });

    it("should clear the selection when the bar asks to", async () => {
      const wrapper = mountTable({ selectable: true, selected: [patients[0]] });
      wrapper.findComponent(AdvancedTableBar).vm.$emit("clear");
      await nextTick();
      expect(wrapper.emitted("update:selected")).toEqual([[[]]]);
    });
  });

  describe("selectionActions", () => {
    it("should pass no selection actions to the bar by default", () => {
      const wrapper = mountTable({ selectable: true });
      expect(wrapper.findComponent(AdvancedTableBar).props("selectionActions")).toEqual([]);
    });

    it("should end the labels with the number of selected records", () => {
      const wrapper = mountTable({
        selectable: true,
        selected: [patients[0], patients[1]],
        selectionActions: [{ label: "Reenviar", onClick: vi.fn() }],
      });
      const [action] = wrapper.findComponent(AdvancedTableBar).props("selectionActions");
      expect(action.label).toBe("Reenviar 2");
    });

    it("should call the action with the selected records", () => {
      const onClick = vi.fn();
      const wrapper = mountTable({
        selectable: true,
        selected: [patients[0]],
        selectionActions: [{ label: "Reenviar", onClick }],
      });
      wrapper
        .findComponent(AdvancedTableBar)
        .props("selectionActions")[0]
        .onClick?.(new MouseEvent("click"));
      expect(onClick).toHaveBeenCalledWith([patients[0]]);
    });
  });

  describe("itemActions", () => {
    it("should not render the actions column by default", () => {
      const wrapper = mountTable();
      expect(findHeaderTexts(wrapper)).toEqual(["Nome", "Plano"]);
      expect(wrapper.findAllComponents(IconButton)).toHaveLength(0);
    });

    it("should render the actions column at the end", () => {
      const wrapper = mountTable({ itemActions: [] });
      expect(findHeaderTexts(wrapper)).toEqual(["Nome", "Plano", "Ações"]);
    });

    it("should render each action as a secondary icon button", () => {
      const wrapper = mountTable({
        items: [patients[0]],
        itemActions: [
          { icon: "edit", label: "Alterar", onClick: vi.fn() },
          { icon: "delete", label: "Excluir", color: "danger", onClick: vi.fn() },
        ],
      });
      const buttons = wrapper.findAllComponents(IconButton);
      expect(buttons.map((button) => button.props())).toEqual([
        {
          icon: "edit",
          label: "Alterar",
          variant: "secondary",
          color: undefined,
          dataTestid: undefined,
          onClick: expect.any(Function),
        },
        {
          icon: "delete",
          label: "Excluir",
          variant: "secondary",
          color: "danger",
          dataTestid: undefined,
          onClick: expect.any(Function),
        },
      ]);
    });

    it("should keep the buttons on a single line at the end of the cell, spaced by the compact grid", () => {
      const wrapper = mountTable({
        items: [patients[0]],
        itemActions: [
          { icon: "edit", label: "Alterar", onClick: vi.fn() },
          { icon: "delete", label: "Excluir", onClick: vi.fn() },
        ],
      });
      const cell = findBodyRows(wrapper)[0].findAll("td").at(-1)!;
      const row = cell.findComponent(VRow);
      expect(row.props("justify")).toBe("end");
      expect(row.props("align")).toBe("center");
      expect(row.classes()).toContain("flex-nowrap");
      expect(row.props("density")).toBe("compact");
      const columns = row.findAllComponents(VCol);
      expect(columns.map((column) => column.props("cols"))).toEqual(["auto", "auto"]);
      expect(columns.map((column) => column.findComponent(IconButton).exists())).toEqual([
        true,
        true,
      ]);
    });

    it("should call the clicked action with its own record", async () => {
      const onClick = vi.fn();
      const wrapper = mountTable({ itemActions: [{ icon: "edit", label: "Alterar", onClick }] });
      await findBodyRows(wrapper)[1].findComponent(IconButton).find("button").trigger("click");
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(toRaw(onClick.mock.calls[0][0])).toBe(patients[1]);
    });

    it("should render the actions the function returns for each record", () => {
      const wrapper = mountTable({
        itemActions: (patient) =>
          patient.plan === "Ouro" ? [{ icon: "edit", label: "Alterar", onClick: vi.fn() }] : [],
      });
      const rows = findBodyRows(wrapper);
      expect(rows.map((row) => row.findAllComponents(IconButton).length)).toEqual([0, 1, 0]);
    });
  });

  describe("slots", () => {
    it("should render the cells of the columns with a slot", () => {
      const wrapper = mountTable(
        {},
        {
          slots: {
            "item.plan": ({
              item,
              value,
              index,
            }: {
              item: Patient;
              value: string;
              index: number;
            }) => h("strong", `${index}-${value}-${item.id}`),
          },
        },
      );
      expect(findCellTexts(wrapper)).toEqual([
        ["Bruno Lima", "0-Prata-1"],
        ["Ana Souza", "1-Ouro-2"],
        ["Carla Dias", "2-Bronze-3"],
      ]);
      expect(findBodyRows(wrapper)[0].find("td:nth-child(2) strong").exists()).toBe(true);
    });

    it("should pass the original record to the slot", () => {
      const received: Patient[] = [];
      mountTable(
        {},
        {
          slots: {
            "item.name": ({ item }: { item: Patient }) => {
              received.push(item);
              return item.name;
            },
          },
        },
      );
      expect(received.map((item) => toRaw(item))).toEqual(patients);
    });

    it("should ignore the slots of properties without a column", () => {
      const wrapper = mountTable({}, { slots: { "item.city": () => "cidade" } });
      expect(wrapper.text()).not.toContain("cidade");
    });
  });

  describe("loading", () => {
    it("should not show the skeleton loader by default", () => {
      const wrapper = mountTable();
      expect(wrapper.findComponent(VSkeletonLoader).props("loading")).toBe(false);
      expect(findVDataTable(wrapper).exists()).toBe(true);
    });

    it("should show a skeleton of the table's header and rows in place of the table", () => {
      const wrapper = mountTable({ loading: true, selectable: true });
      const skeleton = wrapper.findComponent(VSkeletonLoader);
      expect(skeleton.props("loading")).toBe(true);
      expect(skeleton.props("type")).toBe("table-thead, table-tbody");
      expect(skeleton.classes()).toContain("w-100");
      expect(findVDataTable(wrapper).exists()).toBe(false);
      expect(wrapper.findComponent(AdvancedTableBar).exists()).toBe(false);
    });
  });
});

function mountTable(
  props: Partial<AdvancedTableProps<Patient>> & { page?: number; selected?: Patient[] } = {},
  options: { attrs?: Record<string, unknown>; slots?: Record<string, unknown> } = {},
) {
  return mount(AdvancedTable<Patient>, {
    props: { headers, items: patients, ...props },
    attrs: options.attrs,
    slots: options.slots,
    global: {
      plugins: [vueTestUtilsPluginUimed()],
    },
  });
}

function findVDataTable(wrapper: ReturnType<typeof mountTable>) {
  return wrapper.findComponent(VDataTable);
}

function findOuterRow(wrapper: ReturnType<typeof mountTable>) {
  return wrapper.findComponent(Row);
}

/** The lines of the outer row: the bar's, when there's one, and the table's */
function findOuterColumns(wrapper: ReturnType<typeof mountTable>) {
  const row = findOuterRow(wrapper);
  return row
    .findAllComponents(VCol)
    .filter((column) => column.element.parentElement === row.element);
}

/** Titles of the headers, without the selection column */
function findHeaderTexts(wrapper: ReturnType<typeof mountTable>) {
  return wrapper
    .findAll("thead th")
    .map((th) => th.text())
    .filter(Boolean);
}

function findBodyRows(wrapper: ReturnType<typeof mountTable>) {
  return wrapper.findAll("tbody tr");
}

/** Texts of the cells of each row, without the selection and actions columns */
function findCellTexts(wrapper: ReturnType<typeof mountTable>) {
  return findBodyRows(wrapper).map((row) =>
    row
      .findAll("td")
      .filter((td) => !td.classes("v-data-table__td--select-row"))
      .map((td) => td.text())
      .filter(Boolean),
  );
}
