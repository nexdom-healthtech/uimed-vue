<template>
  <!-- Vuetify's grid instead of URow and UColumn, which have no row that spreads its columns: the
       selection stays at the start and its actions at the end, each as wide as its content, and
       the actions wrap to the next line only when both don't fit -->
  <v-row justify="space-between" align="center">
    <v-col cols="auto">
      <v-row align="center">
        <!-- Kept while nothing is selected, so assistive technologies announce the number of
             selected records from the first selection on: a live region added along with its text
             isn't announced -->
        <v-col cols="auto">
          <output>{{ selectionText }}</output>
        </v-col>
        <v-col v-if="props.selectedCount" cols="auto">
          <Button variant="ghost" @click="emit('clear')">Limpar seleção</Button>
        </v-col>
      </v-row>
    </v-col>
    <v-col v-if="props.selectedCount" cols="auto">
      <v-row justify="end" align="center">
        <v-col
          v-for="(
            { label, onClick, variant = 'secondary', ...action }, index
          ) in props.selectionActions"
          :key="index"
          cols="auto"
        >
          <Button :variant v-bind="action" @click="onClick">{{ label }}</Button>
        </v-col>
      </v-row>
    </v-col>
  </v-row>
</template>

<script lang="ts">
/**
 * Bar above the rows of a selectable advanced table, with the number of
 * selected records and the button that clears the selection at the start,
 * and the actions about the selected records at the end.
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { computed } from "vue";
import { VCol, VRow } from "vuetify/components";
import Button from "@/components/button/button.vue";
import type { AdvancedTableBarEmits, AdvancedTableBarProps } from "@/components/tables/types.ts";
import { getAdvancedTableSelectionText } from "@/composables/advanced-table/advanced-table.ts";

const props = defineProps<AdvancedTableBarProps>();
const emit = defineEmits<AdvancedTableBarEmits>();

const selectionText = computed(() => getAdvancedTableSelectionText(props.selectedCount));
</script>
