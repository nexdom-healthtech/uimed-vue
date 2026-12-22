<template>
  <skeleton-loader :loading="props.loading" type="table-thead, table-tbody" full-width>
    <!-- The bar and the table take a line each of the same row, so the grid spaces them as it
         spaces its lines -->
    <Row :data-testid="props.dataTestid">
      <!-- Vuetify's column instead of UColumn, which takes no class: while nothing is selected,
           the bar is only visually hidden, taking no space, so its live region stays in the
           accessibility tree and announces the first selection -->
      <v-col v-if="props.selectable" cols="12" :class="{ 'd-sr-only': !selected.length }">
        <AdvancedTableBar
          :selection-actions="selectionActions"
          :selected-count="selected.length"
          @clear="clearSelection"
        />
      </v-col>
      <Column>
        <v-data-table
          v-model="selected"
          v-model:page="page"
          :headers
          :items="props.items"
          :items-per-page="props.itemsPerPage"
          :sort-by="props.sortBy"
          :search="props.search"
          :custom-filter="filterAdvancedTableItem"
          :no-data-text="noDataText"
          :show-select="props.selectable"
          select-strategy="page"
          select-all-label="Selecionar todos"
          return-object
          :row-props="getAdvancedTableRowProps"
          hide-default-footer
        >
          <template
            v-for="name in getAdvancedTableItemSlotNames(props.headers, slots)"
            :key="name"
            #[name]="{ item, value, index }"
          >
            <slot :name :item :value :index />
          </template>

          <template #item.data-table-select="{ item, props: checkboxProps }">
            <v-checkbox-btn
              v-bind="checkboxProps"
              :aria-label="getAdvancedTableSelectLabel(item, props.headers)"
            />
          </template>

          <template #[itemActionsSlotName]="{ item }">
            <!-- Vuetify's compact grid, whose gutter spaces the buttons, instead of UColumn, which
                 would stack them on extra small screens. No prop of the row keeps its columns on a single
                 line, which the cell would otherwise shrink to the width of one button, hence the
                 utility class -->
            <v-row class="flex-nowrap" justify="end" align="center" density="compact">
              <v-col
                v-for="(action, index) in getAdvancedTableItemActions(props.itemActions, item)"
                :key="index"
                cols="auto"
              >
                <IconButton
                  :icon="action.icon"
                  :label="action.label"
                  variant="secondary"
                  :color="action.color"
                  @click="action.onClick(item)"
                />
              </v-col>
            </v-row>
          </template>

          <template #bottom="{ pageCount }">
            <!-- The page controls are aligned to the end of the table -->
            <Row v-if="pageCount > 1" align-x="end">
              <Column cols="auto">
                <v-pagination
                  v-model="page"
                  :length="pageCount"
                  :total-visible="getTotalVisiblePages(pageCount)"
                />
              </Column>
            </Row>
          </template>
        </v-data-table>
      </Column>
    </Row>
  </skeleton-loader>
</template>

<script lang="ts">
/**
 * Data table to list records with several properties each, one per row and
 * one property per column, with sorting, client-side pagination, a search
 * coming from the app, actions about each record, and the selection of
 * several records, with a bar above the table that shows how many are
 * selected and the actions about them.
 *
 * @example
 * ```vue
 * <template>
 *   <u-advanced-table
 *     v-model:selected="selecionados"
 *     :headers="[
 *       { key: 'nome', title: 'Nome' },
 *       { key: 'plano', title: 'Plano' },
 *     ]"
 *     :items="pacientes"
 *     :sort-by="[{ key: 'nome', order: 'asc' }]"
 *     :item-actions="[{ icon: 'edit', label: 'Alterar', onClick: alterar }]"
 *     :selection-actions="[{ label: 'Excluir', onClick: excluir }]"
 *     selectable
 *   />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/advanced-table | AdvancedTable Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts" generic="T extends object">
import { VCheckboxBtn, VCol, VDataTable, VPagination, VRow } from "vuetify/components";
import Column from "@/components/grid/column/column.vue";
import Row from "@/components/grid/row/row.vue";
import IconButton from "@/components/icon-button/icon-button.vue";
import SkeletonLoader from "@/components/skeleton-loader/skeleton-loader.vue";
import AdvancedTableBar from "@/components/tables/advanced-table-bar.vue";
import type {
  AdvancedTableProps,
  AdvancedTableSlots,
} from "@/components/tables/advanced-table/types.ts";
import {
  filterAdvancedTableItem,
  getAdvancedTableItemActions,
  getAdvancedTableItemSlotNames,
  getAdvancedTableRowProps,
  getAdvancedTableSelectLabel,
  itemActionsKey,
  useAdvancedTableHeaders,
  useAdvancedTableNoDataText,
  useAdvancedTableSelectionActions,
} from "@/composables/advanced-table/advanced-table.ts";
import { getTotalVisiblePages } from "@/composables/pagination/pagination.ts";

// The defaults of `items`, `itemsPerPage` and `sortBy` are Vuetify's own
const props = defineProps<AdvancedTableProps<T>>();
const slots = defineSlots<AdvancedTableSlots<T>>();

const page = defineModel<number>("page", { default: 1 });
const selected = defineModel<T[]>("selected", { default: () => [] });

const itemActionsSlotName = `item.${itemActionsKey}`;

const headers = useAdvancedTableHeaders(
  () => props.headers,
  () => props.itemActions,
);
const noDataText = useAdvancedTableNoDataText(
  () => props.items,
  () => props.search,
);
const selectionActions = useAdvancedTableSelectionActions(() => props.selectionActions, selected);

function clearSelection() {
  selected.value = [];
}
</script>
