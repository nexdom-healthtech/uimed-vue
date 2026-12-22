import type {
  AdvancedTableHeader,
  AdvancedTableItemAction,
  AdvancedTableProps,
  AdvancedTableSelectionAction,
  AdvancedTableSlots,
} from "@/components/tables/advanced-table/types.ts";
import type { SectionAction } from "@/components/sections/section/types.ts";
import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from "vue";

/**
 * Key of the column with the actions of each record. It isn't a property of
 * the records, so the column has no value to show nor to sort by.
 */
export const itemActionsKey = "u-item-actions";

/**
 * Message shown when there are no records to list.
 */
export const noDataText = "Nenhum registro encontrado.";

/**
 * Message shown when there are records, but none of them matches the search.
 */
export const noResultsText = "Nenhum resultado para a pesquisa.";

/**
 * Class of the selected rows. It fills them with the theme's light green, on
 * which the rows' text and icon buttons keep their contrast.
 */
export const selectedRowClass = "bg-success";

/**
 * A column of Vuetify's data table, with the options the advanced table sets.
 */
export type AdvancedTableVuetifyHeader = {
  key: string;
  title: string;
  sortable?: boolean;
  align?: "end";
  nowrap?: boolean;
};

/**
 * The parts of a row of Vuetify's data table that the advanced table reads.
 */
type AdvancedTableRow<T extends object> = {
  internalItem: { raw: T };
  isSelected: (items: Array<{ raw: T }>) => boolean;
};

/**
 * Maps the columns to Vuetify's headers, plus the "Ações" column at the end
 * when the records have actions. That column can't be sorted, since it has
 * no value, its buttons are aligned to the end of the row, and they stay on
 * a single line, which the table would otherwise shrink to the width of one
 * button.
 */
export function useAdvancedTableHeaders<T extends object>(
  headers: MaybeRefOrGetter<AdvancedTableHeader<T>[]>,
  itemActions: MaybeRefOrGetter<AdvancedTableProps<T>["itemActions"]>,
): ComputedRef<AdvancedTableVuetifyHeader[]> {
  return computed(() => {
    const columns: AdvancedTableVuetifyHeader[] = toValue(headers).map(({ key, title }) => ({
      key,
      title,
    }));
    if (!toValue(itemActions)) return columns;
    return [
      ...columns,
      { key: itemActionsKey, title: "Ações", sortable: false, align: "end", nowrap: true },
    ];
  });
}

/**
 * Actions of the given record: the list itself, what the function returns
 * for the record, or none when the records have no actions.
 */
export function getAdvancedTableItemActions<T extends object>(
  itemActions: AdvancedTableProps<T>["itemActions"],
  item: T,
): AdvancedTableItemAction<T>[] {
  return typeof itemActions === "function" ? itemActions(item) : (itemActions ?? []);
}

/**
 * Message shown when the table has no rows: {@link noResultsText} when there
 * are records but the search filtered all of them out, and
 * {@link noDataText} otherwise.
 */
export function useAdvancedTableNoDataText<T extends object>(
  items: MaybeRefOrGetter<T[] | undefined>,
  search: MaybeRefOrGetter<string | undefined>,
): ComputedRef<string> {
  return computed(() => (toValue(items)?.length && toValue(search) ? noResultsText : noDataText));
}

/**
 * Filter of Vuetify's data table that matches a record when any of its
 * properties, and not only the ones with a column, contains the search,
 * ignoring case. Properties without a value never match, and neither does a
 * call without the record, which Vuetify's type allows.
 */
export function filterAdvancedTableItem<T extends object>(
  _value: unknown,
  query: string,
  item: { raw: T } | undefined,
): boolean {
  if (!item) return false;
  const search = query.toLocaleLowerCase();
  return Object.values(item.raw).some(
    (value) => value != null && String(value).toLocaleLowerCase().includes(search),
  );
}

/**
 * Props of a row of Vuetify's data table: the {@link selectedRowClass} while
 * the row is selected, so it stands out from the others.
 */
export function getAdvancedTableRowProps<T extends object>({
  internalItem,
  isSelected,
}: AdvancedTableRow<T>): { class?: string } {
  return isSelected([internalItem]) ? { class: selectedRowClass } : {};
}

/**
 * Accessible name of the checkbox that selects a row: "Selecionar", followed
 * by the record's value in the first column, so each row's checkbox has a
 * name of its own.
 */
export function getAdvancedTableSelectLabel<T extends object>(
  item: T,
  headers: AdvancedTableHeader<T>[],
): string {
  const [firstHeader] = headers;
  if (!firstHeader) return "Selecionar linha";
  return `Selecionar ${String(item[firstHeader.key])}`;
}

/**
 * Text that tells how many records are selected, or an empty text when none
 * is.
 */
export function getAdvancedTableSelectionText(count: number): string {
  if (!count) return "";
  if (count === 1) return "1 item selecionado";
  return `${count} itens selecionados`;
}

/**
 * Maps the selection actions to the bar's buttons: each label ends with the
 * number of selected records, and each click calls the action with them.
 */
export function useAdvancedTableSelectionActions<T extends object>(
  selectionActions: MaybeRefOrGetter<AdvancedTableSelectionAction<T>[] | undefined>,
  selected: MaybeRefOrGetter<T[]>,
): ComputedRef<SectionAction[]> {
  return computed(() => {
    const items = toValue(selected);
    return (toValue(selectionActions) ?? []).map(({ label, onClick, ...action }) => ({
      ...action,
      label: `${label} ${items.length}`,
      onClick: () => onClick(items),
    }));
  });
}

/**
 * Names of the slots of the cells that the app renders, out of the
 * `item.<key>` slots of the table's columns. The other columns are left to
 * Vuetify, which shows their value as text.
 */
export function getAdvancedTableItemSlotNames<T extends object>(
  headers: AdvancedTableHeader<T>[],
  slots: AdvancedTableSlots<T>,
): Array<keyof AdvancedTableSlots<T>> {
  return headers.map(({ key }) => `item.${key}` as const).filter((name) => !!slots[name]);
}
