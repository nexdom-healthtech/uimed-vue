<template>
  <v-radio-group
    v-model="modelValue"
    :label="props.label"
    :inline="!props.vertical"
    :rules
    :disabled="props.disabled"
    :aria-required="props.required || undefined"
    :data-testid="props.dataTestid"
  >
    <!-- An option that isn't disabled leaves the prop unset, since `false` overrides the group's -->
    <v-radio
      v-for="(item, index) in props.items"
      :key="index"
      :label="item.label"
      :value="item.value"
      :disabled="item.disabled || undefined"
    />
  </v-radio-group>
</template>

<script lang="ts">
/**
 * Field to select a single option among the ones displayed.
 *
 * @example
 * ```vue
 * <template>
 *  <u-radio
 *    v-model="personType"
 *    label="Tipo de pessoa"
 *    :items="[
 *      { label: 'Física', value: 'F' },
 *      { label: 'Jurídica', value: 'J' },
 *    ]"
 *  />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/radio | Radio Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts" generic="T = string">
import type { RadioProps } from "@/components/inputs/radio/types.ts";
import { useRadioRules } from "@/composables/inputs/radio.ts";
import { VRadio, VRadioGroup } from "vuetify/components";

const modelValue = defineModel<T>();
const props = defineProps<RadioProps<T>>();

const rules = useRadioRules(props);
</script>
