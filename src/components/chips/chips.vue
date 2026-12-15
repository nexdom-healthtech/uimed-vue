<template>
  <v-row ref="list" tag="ul" density="compact" class="pa-0 ma-0" :data-testid="props.dataTestid">
    <v-chip
      v-for="(item, index) in props.items"
      :key="index"
      tag="li"
      :text="item.text"
      :variant
      :color
      :closable="props.closable"
      :close-icon="icons.close"
      :close-label="`Remover ${item.text}`"
      :model-value="true"
      @update:model-value="onClose(item, index)"
    />
  </v-row>
</template>

<script lang="ts">
/**
 * Set of chips, small pieces of information such as applied filters, statuses or selected items.
 * With `closable`, each chip has a remove button that emits `close`, and the parent removes the
 * item from `items`.
 *
 * @example
 * ```vue
 * <template>
 *   <u-chips :items="filters" closable @close="(_, index) => filters.splice(index, 1)" />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/chips | Chips Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { useTemplateRef } from "vue";
import { VChip, VRow } from "vuetify/components";
import type { ChipsEmits, ChipsItem, ChipsProps } from "@/components/chips/types.ts";
import { useChipsColor, useChipsFocus, useChipsVariant } from "@/composables/chips/chips.ts";
import { icons } from "@/consts/icons.ts";

const props = defineProps<ChipsProps>();
const emit = defineEmits<ChipsEmits>();

// The row wraps the chips in lines, spaced by its compact density's gap. As a list, its
// `pa-0 ma-0` only removes the browser's indentation, as in `URow`'s `list`
const variant = useChipsVariant(() => props.variant);
const color = useChipsColor(
  () => props.color,
  () => props.variant,
);

const list = useTemplateRef<InstanceType<typeof VRow>>("list");
const focus = useChipsFocus(() => props.items, list);

// Without click listeners nor links, the chips aren't clickable nor focusable: only their remove
// buttons are. A chip's model turns `false` only from its remove button, which would hide the chip
// on its own; kept `true`, the chip stays until the parent removes its item
function onClose(item: ChipsItem, index: number) {
  focus.onClose(index);
  emit("close", item, index);
}
</script>
