<template>
  <v-stepper-window-item :value="props.value" :data-testid="props.dataTestid">
    <slot />
  </v-stepper-window-item>
</template>

<script lang="ts">
/**
 * Content of a step, displayed while the step of the same `value` is the
 * current one in the `USteps`. It's only rendered when its step is reached for
 * the first time. It must be placed inside a `UStepsContent`.
 *
 * @example
 * ```vue
 * <template>
 *   <u-steps-content v-model="step">
 *     <u-steps-item value="dados">Dados</u-steps-item>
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
import { VStepperWindowItem } from "vuetify/components";
import type { StepsItemProps } from "@/components/steps/types.ts";

const props = defineProps<StepsItemProps>();
</script>
