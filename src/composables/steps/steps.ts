import type { StepsItem, StepsValue } from "@/components/steps/types.ts";
import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from "vue";

/**
 * Position of the current step: the step whose value is the `v-model`'s, a step without value
 * taking its position as its value, as the underlying stepper does. -1 when no step is current.
 */
export function useCurrentStep(
  items: MaybeRefOrGetter<StepsItem[]>,
  modelValue: MaybeRefOrGetter<StepsValue | undefined>,
): ComputedRef<number> {
  return computed(() => {
    const value = toValue(modelValue);
    return toValue(items).findIndex((item, index) => (item.value ?? index) === value);
  });
}
