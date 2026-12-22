import type { SectionAction } from "@/components/sections/section/types.ts";
import type { ColorVariant } from "@/composables/colors/types.ts";
import type { Icon } from "@/consts/types.ts";

/**
 * Name of a property of the records listed by an {@link AdvancedTable}.
 */
export type AdvancedTableKey<T extends object> = Extract<keyof T, string>;

/**
 * A column of an {@link AdvancedTable}, which shows a property of each record.
 */
export type AdvancedTableHeader<T extends object> = {
  /**
   * Property of the record shown in the column, and sorted by it.
   */
  key: AdvancedTableKey<T>;

  /**
   * Text displayed on the column's header.
   */
  title: string;
};

/**
 * A column whose values sort the records of an {@link AdvancedTable}, and the
 * direction of the sorting.
 */
export type AdvancedTableSortItem<T extends object> = {
  /**
   * Property of the record whose values sort the records.
   */
  key: AdvancedTableKey<T>;

  /**
   * Direction of the sorting: `"asc"` from the smallest value to the largest,
   * or `"desc"` from the largest to the smallest.
   */
  order: "asc" | "desc";
};

/**
 * An action about a single record, rendered as an icon button in the
 * "Ações" column of its row.
 */
export type AdvancedTableItemAction<T extends object> = {
  /**
   * Icon drawn on the button. One of the names listed on the "Ícones" guide
   * page.
   *
   * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/icons | Icons Guide}
   */
  icon: Icon;

  /**
   * Text shown in the tooltip of the button, which is also its accessible
   * name. Describe the action (e.g. "Alterar"), not the icon's drawing.
   */
  label: string;

  /**
   * Applies a color to the button.
   * One of `primary`, `secondary`, `tertiary`, `positive`, `informative`, `caution`, or `danger`.
   * @default "primary"
   */
  color?: ColorVariant;

  /**
   * Called with the record of the row when the button is clicked.
   */
  onClick: (item: T) => void;
};

/**
 * An action about every selected record, rendered as a button in the bar
 * above the table while records are selected.
 */
export interface AdvancedTableSelectionAction<T extends object> extends Omit<
  SectionAction,
  "onClick"
> {
  /**
   * Called with the selected records when the button is clicked. The table
   * doesn't show the action's result nor clear the selection: do it in the
   * app, e.g. with `useToast`, `useDialog` and `v-model:selected`.
   */
  onClick: (items: T[]) => void;
}

/**
 * Props exposed by the {@link AdvancedTable} component.
 */
export type AdvancedTableProps<T extends object> = {
  /**
   * Columns of the table, in the order they're displayed. Clicking a column's
   * header sorts the records by it.
   */
  headers: AdvancedTableHeader<T>[];

  /**
   * Records to be listed, one per row.
   * @default []
   */
  items?: T[];

  /**
   * Maximum number of records shown per page. Page controls are only shown
   * when there's more than one page.
   * @default 10
   */
  itemsPerPage?: number;

  /**
   * Initial sorting of the records, by one or more columns. Clicking a
   * column's header changes it afterwards.
   * @default []
   */
  sortBy?: AdvancedTableSortItem<T>[];

  /**
   * Text that filters the records: only the records with a property that
   * contains it, ignoring case, are listed. Every property of the record is
   * considered, even the ones without a column. The table doesn't render a
   * search field: render it in the app and pass its value here. The table
   * goes back to the first page whenever the search changes.
   */
  search?: string;

  /**
   * Actions about each record, rendered as icon buttons without a fill and with a
   * tooltip in the "Ações" column, at the end of each row. Pass a function to show different
   * actions for each record (e.g. "Corrigir" only on the records with an
   * error). When undefined, the column isn't rendered.
   */
  itemActions?: AdvancedTableItemAction<T>[] | ((item: T) => AdvancedTableItemAction<T>[]);

  /**
   * Renders a checkbox at the start of each row, to select it, and one on the
   * header, to select every row of the current page. The selected records
   * are bound to `v-model:selected`, and the bar above the table shows how
   * many are selected.
   * @default false
   */
  selectable?: boolean;

  /**
   * Actions about the selected records, displayed as buttons at the end of the
   * bar above the table while records are selected. Their
   * labels end with the number of selected records (e.g. "Reenviar 3").
   * Without `variant`, each action is `secondary`.
   */
  selectionActions?: AdvancedTableSelectionAction<T>[];

  /**
   * Shows a skeleton loader in place of the table while data is being loaded.
   * @default false
   */
  loading?: boolean;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};

/**
 * Slots exposed by the {@link AdvancedTable} component: one per column,
 * named `item.<key>`, to render the column's cells, e.g. as a chip. Columns
 * without a slot show their value as text.
 */
export type AdvancedTableSlots<T extends object> = {
  [K in AdvancedTableKey<T> as `item.${K}`]?: (props: {
    /**
     * The original record of the row, from `items`.
     */
    item: T;

    /**
     * Value of the column's property in the record.
     */
    value: T[K];

    /**
     * Position of the record inside the current page.
     */
    index: number;
  }) => unknown;
};
