import { createRequiredRule } from "@/composables/inputs/fields.ts";
import type { RuleResult } from "@/composables/inputs/types.ts";
import { computed, type ComputedRef } from "vue";

export type UseRadioRulesOptions = {
  required?: boolean;
};

/**
 * Rules of the {@link Radio} component. `false` and `0` are values an option can
 * have, so only `undefined`, `null` and an empty string count as no selection.
 */
export function useRadioRules(
  options: UseRadioRulesOptions,
): ComputedRef<Array<(value: unknown) => RuleResult>> {
  return computed(() => [
    createRequiredRule<unknown>(options.required, (value) => (value ?? "") !== ""),
  ]);
}
