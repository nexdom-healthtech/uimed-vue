<template>
  <v-stepper v-model="modelValue" :data-testid="props.dataTestid">
    <v-stepper-header>
      <template v-for="(item, index) in props.items" :key="index">
        <v-divider v-if="index" />
        <v-stepper-item
          :value="item.value"
          :title="item.title"
          :icon="item.icon && icons[item.icon]"
          :complete="item.complete"
          :editable="props.navigable && item.complete"
          color="primary"
          :aria-current="index === currentStep ? 'step' : undefined"
        >
          <!-- Without an icon, the stepper would show the step's value instead of its number -->
          <template v-if="!item.icon" #icon="{ hasCompleted }">
            <v-icon v-if="hasCompleted" :icon="icons.complete" />
            <template v-else>{{ index + 1 }}</template>
          </template>
        </v-stepper-item>
      </template>
    </v-stepper-header>
  </v-stepper>
</template>

<script lang="ts">
/**
 * Row of steps of a sequential flow, showing the current step, the complete
 * ones and the ones left. It selects which content of a `UStepsContent` is
 * displayed: the `USteps` and the `UStepsContent` share the same `v-model`,
 * which takes the current step's `value` (or its position, starting at 0, when
 * it has none). When the `v-model` is empty, the first step is the current one.
 *
 * @example
 * ```vue
 * <template>
 *   <u-steps v-model="step" :items="[{ title: 'Dados', value: 'dados', complete: true }, { title: 'Endereço', value: 'endereco' }]" />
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
import { VDivider, VIcon, VStepper, VStepperHeader, VStepperItem } from "vuetify/components";
import type { StepsProps, StepsValue } from "@/components/steps/types.ts";
import { useCurrentStep } from "@/composables/steps/steps.ts";
import { icons } from "@/consts/icons.ts";

const props = defineProps<StepsProps>();
const modelValue = defineModel<StepsValue>();

const currentStep = useCurrentStep(() => props.items, modelValue);
</script>
