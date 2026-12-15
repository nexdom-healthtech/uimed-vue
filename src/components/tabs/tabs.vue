<template>
  <!-- The selected tab's text and indicator take the tertiary's text shade. Vuetify doesn't tell
  assistive technologies the tabs' orientation, which is horizontal unless set -->
  <v-tabs
    v-model="modelValue"
    color="tertiary-text"
    :direction="props.vertical ? 'vertical' : 'horizontal'"
    :aria-orientation="props.vertical ? 'vertical' : undefined"
    :data-testid="props.dataTestid"
  >
    <v-tab
      v-for="(item, index) in props.items"
      :key="index"
      :value="item.value"
      :text="item.title"
    />
  </v-tabs>
</template>

<script lang="ts">
/**
 * Row of tabs, or column with the `vertical` prop, that selects which content
 * of a `UTabsContent` is displayed. The `UTabs` and the `UTabsContent` share
 * the same `v-model`, which takes the selected tab's `value` (or its position,
 * starting at 0, when it has none). When the `v-model` is empty, the first tab
 * is selected.
 *
 * @example
 * ```vue
 * <template>
 *   <u-tabs v-model="tab" :items="[{ title: 'Itens', value: 'itens' }, { title: 'Entrega', value: 'entrega' }]" />
 *   <u-tabs-content v-model="tab">
 *     <u-tabs-item value="itens">Itens</u-tabs-item>
 *     <u-tabs-item value="entrega">Entrega</u-tabs-item>
 *   </u-tabs-content>
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/tabs | Tabs Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { VTab, VTabs } from "vuetify/components";
import type { TabsProps, TabsValue } from "@/components/tabs/types.ts";

const props = defineProps<TabsProps>();
const modelValue = defineModel<TabsValue>();
</script>
