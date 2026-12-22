import { ref } from "vue";
import type {
  AdvancedTableHeader,
  AdvancedTableItemAction,
} from "@/components/tables/advanced-table/types.ts";
import {
  filterAdvancedTableItem,
  getAdvancedTableItemActions,
  getAdvancedTableItemSlotNames,
  getAdvancedTableRowProps,
  getAdvancedTableSelectLabel,
  getAdvancedTableSelectionText,
  itemActionsKey,
  noDataText,
  noResultsText,
  selectedRowClass,
  useAdvancedTableHeaders,
  useAdvancedTableNoDataText,
  useAdvancedTableSelectionActions,
} from "@/composables/advanced-table/advanced-table.ts";

type Patient = { id: number; name: string; plan: string | null };

const headers: AdvancedTableHeader<Patient>[] = [
  { key: "name", title: "Nome" },
  { key: "plan", title: "Plano" },
];

const patient: Patient = { id: 7, name: "Ana Souza", plan: "Ouro" };

describe("constants", () => {
  it("should name the actions column with a key no record has", () => {
    expect(itemActionsKey).toBe("u-item-actions");
  });

  it("should have the empty messages", () => {
    expect(noDataText).toBe("Nenhum registro encontrado.");
    expect(noResultsText).toBe("Nenhum resultado para a pesquisa.");
  });

  it("should highlight the selected rows with the theme's light green", () => {
    expect(selectedRowClass).toBe("bg-success");
  });
});

describe("useAdvancedTableHeaders", () => {
  it("should map the columns to Vuetify's headers, in order", () => {
    const vuetifyHeaders = useAdvancedTableHeaders(headers, undefined);
    expect(vuetifyHeaders.value).toEqual([
      { key: "name", title: "Nome" },
      { key: "plan", title: "Plano" },
    ]);
  });

  it("should add the unsortable actions column at the end when there are item actions", () => {
    const vuetifyHeaders = useAdvancedTableHeaders<Patient>(headers, []);
    expect(vuetifyHeaders.value).toEqual([
      { key: "name", title: "Nome" },
      { key: "plan", title: "Plano" },
      { key: "u-item-actions", title: "Ações", sortable: false, align: "end", nowrap: true },
    ]);
  });

  it("should add the actions column when the item actions are a function", () => {
    const vuetifyHeaders = useAdvancedTableHeaders<Patient>(headers, () => () => []);
    expect(vuetifyHeaders.value.at(-1)?.key).toBe(itemActionsKey);
  });

  it("should react to getters", () => {
    const columns = ref<AdvancedTableHeader<Patient>[]>([{ key: "name", title: "Nome" }]);
    const itemActions = ref<AdvancedTableItemAction<Patient>[]>();
    const vuetifyHeaders = useAdvancedTableHeaders(
      () => columns.value,
      () => itemActions.value,
    );
    expect(vuetifyHeaders.value).toHaveLength(1);

    columns.value = headers;
    itemActions.value = [];
    expect(vuetifyHeaders.value).toHaveLength(3);
  });
});

describe("getAdvancedTableItemActions", () => {
  const edit: AdvancedTableItemAction<Patient> = {
    icon: "edit",
    label: "Alterar",
    onClick: vi.fn(),
  };

  it("should return the list of actions as is", () => {
    const actions = [edit];
    expect(getAdvancedTableItemActions(actions, patient)).toBe(actions);
  });

  it("should call the function with the record", () => {
    const itemActions = vi.fn(() => [edit]);
    expect(getAdvancedTableItemActions(itemActions, patient)).toEqual([edit]);
    expect(itemActions).toHaveBeenCalledWith(patient);
  });

  it("should return no actions when there are none", () => {
    expect(getAdvancedTableItemActions<Patient>(undefined, patient)).toEqual([]);
  });
});

describe("useAdvancedTableNoDataText", () => {
  it.each([
    [undefined, undefined],
    [[], undefined],
    [[], "ana"],
    [undefined, "ana"],
  ])(
    "should tell there are no records when the items are %j and the search is %j",
    (items, search) => {
      expect(useAdvancedTableNoDataText(items, search).value).toBe(noDataText);
    },
  );

  it.each([undefined, ""])(
    "should tell there are no records when there are records and the search is %j",
    (search) => {
      expect(useAdvancedTableNoDataText([patient], search).value).toBe(noDataText);
    },
  );

  it("should tell no record matches the search when there are records", () => {
    expect(useAdvancedTableNoDataText([patient], "zzz").value).toBe(noResultsText);
  });

  it("should react to getters", () => {
    const search = ref("");
    const text = useAdvancedTableNoDataText([patient], () => search.value);
    expect(text.value).toBe(noDataText);

    search.value = "zzz";
    expect(text.value).toBe(noResultsText);
  });
});

describe("filterAdvancedTableItem", () => {
  it.each(["ana", "ANA", "Souza", "ouro"])("should match %s, ignoring case", (query) => {
    expect(filterAdvancedTableItem("", query, { raw: patient })).toBe(true);
  });

  it("should match properties without a column", () => {
    expect(filterAdvancedTableItem("", "7", { raw: patient })).toBe(true);
  });

  it("should match a query in upper case against a property in lower case", () => {
    expect(filterAdvancedTableItem("", "OURO", { raw: { plan: "ouro" } })).toBe(true);
  });

  it("should ignore the value Vuetify passes, of a single column", () => {
    expect(filterAdvancedTableItem("Ana Souza", "zzz", { raw: patient })).toBe(false);
  });

  it("should not match when no property contains the query", () => {
    expect(filterAdvancedTableItem("", "prata", { raw: patient })).toBe(false);
  });

  it.each([null, undefined])("should not match properties that are %s", (plan) => {
    expect(filterAdvancedTableItem("", String(plan), { raw: { plan } })).toBe(false);
  });

  it("should not match without the record", () => {
    expect(filterAdvancedTableItem("", "ana", undefined)).toBe(false);
  });
});

describe("getAdvancedTableRowProps", () => {
  const internalItem = { raw: patient };

  it("should highlight the selected rows", () => {
    const isSelected = vi.fn(() => true);
    expect(getAdvancedTableRowProps({ internalItem, isSelected })).toEqual({
      class: selectedRowClass,
    });
    expect(isSelected).toHaveBeenCalledWith([internalItem]);
  });

  it("should not highlight the other rows", () => {
    expect(getAdvancedTableRowProps({ internalItem, isSelected: () => false })).toEqual({});
  });
});

describe("getAdvancedTableSelectLabel", () => {
  it("should name the checkbox after the value of the first column", () => {
    expect(getAdvancedTableSelectLabel(patient, headers)).toBe("Selecionar Ana Souza");
  });

  it("should follow the order of the columns", () => {
    expect(getAdvancedTableSelectLabel(patient, [...headers].reverse())).toBe("Selecionar Ouro");
  });

  it("should fall back to a generic name without columns", () => {
    expect(getAdvancedTableSelectLabel(patient, [])).toBe("Selecionar linha");
  });
});

describe("getAdvancedTableSelectionText", () => {
  it("should be empty when nothing is selected", () => {
    expect(getAdvancedTableSelectionText(0)).toBe("");
  });

  it("should use the singular for a single record", () => {
    expect(getAdvancedTableSelectionText(1)).toBe("1 item selecionado");
  });

  it.each([2, 15])("should use the plural for %i records", (count) => {
    expect(getAdvancedTableSelectionText(count)).toBe(`${count} itens selecionados`);
  });
});

describe("useAdvancedTableSelectionActions", () => {
  it("should end each label with the number of selected records", () => {
    const actions = useAdvancedTableSelectionActions<Patient>(
      [
        { label: "Reenviar", onClick: vi.fn() },
        { label: "Descartar", onClick: vi.fn(), color: "danger" },
      ],
      [patient, patient, patient],
    );
    expect(actions.value.map(({ label }) => label)).toEqual(["Reenviar 3", "Descartar 3"]);
    expect(actions.value[1].color).toBe("danger");
  });

  it("should call the action with the selected records", () => {
    const onClick = vi.fn();
    const selected = [patient];
    const actions = useAdvancedTableSelectionActions<Patient>(
      [{ label: "Reenviar", onClick }],
      selected,
    );

    actions.value[0].onClick?.(new MouseEvent("click"));
    expect(onClick).toHaveBeenCalledWith(selected);
  });

  it("should have no actions when there are none", () => {
    expect(useAdvancedTableSelectionActions<Patient>(undefined, [patient]).value).toEqual([]);
  });

  it("should react to getters", () => {
    const selected = ref<Patient[]>([]);
    const actions = useAdvancedTableSelectionActions<Patient>(
      () => [{ label: "Reenviar", onClick: vi.fn() }],
      () => selected.value,
    );
    expect(actions.value[0].label).toBe("Reenviar 0");

    selected.value = [patient, patient];
    expect(actions.value[0].label).toBe("Reenviar 2");
  });
});

describe("getAdvancedTableItemSlotNames", () => {
  it("should list the slots of the columns the app renders, in the columns' order", () => {
    const slot = () => "";
    expect(
      getAdvancedTableItemSlotNames(headers, { "item.plan": slot, "item.name": slot }),
    ).toEqual(["item.name", "item.plan"]);
  });

  it("should leave out the columns without a slot", () => {
    expect(getAdvancedTableItemSlotNames(headers, { "item.plan": () => "" })).toEqual([
      "item.plan",
    ]);
  });

  it("should leave out the slots of properties without a column", () => {
    expect(getAdvancedTableItemSlotNames(headers, { "item.id": () => "" })).toEqual([]);
  });
});
