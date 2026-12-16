<template>
  <v-stepper-window v-model="modelValue" :data-testid="props.dataTestid">
    <slot />
  </v-stepper-window>
</template>

<script lang="ts">
/**
 * Content of a `USteps`, displaying the `UStepsItem` of the current step. It
 * shares the same `v-model` with the `USteps`, and should come right after it.
 *
 * @example
 * ```vue
 * <template>
 *   <u-steps v-model="step" :items="[{ title: 'Dados', value: 'dados' }, { title: 'Endereço', value: 'endereco' }]" />
 *   <u-steps-content v-model="step">
 *     <u-steps-item value="dados">Dados</u-steps-item>
 *     <u-steps-item value="endereco">Endereço</u-steps-item>
 *   </u-steps-content>
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/steps | Steps Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { VStepperWindow } from "vuetify/components";
import type { StepsContentProps, StepsValue } from "@/components/steps/types.ts";

const props = defineProps<StepsContentProps>();
const modelValue = defineModel<StepsValue>();
</script>
