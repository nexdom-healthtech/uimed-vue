import type { OtpFieldType } from "@/components/inputs/otp-field/types.ts";
import { useRules } from "@/composables/inputs/fields.ts";
import type { Rule } from "@/composables/inputs/types.ts";
import { computed, type Ref } from "vue";

/**
 * The patterns Vuetify filters the typed and pasted characters with, for each
 * type: `numeric` is `[0-9]`, and `alphanumeric` is `[a-zA-Z0-9]`.
 */
export const otpFieldPatterns = {
  number: "numeric",
  text: "alphanumeric",
} as const satisfies Record<OtpFieldType, string>;

/**
 * The values each type accepts, in full: the same characters as
 * {@link otpFieldPatterns}.
 */
const validValues: Record<OtpFieldType, RegExp> = {
  number: /^\d*$/,
  text: /^[a-z\d]*$/i,
};

export type UseOtpFieldOptions = {
  length: number;
  type: OtpFieldType;
  required?: boolean;
};

/**
 * Validates the code and emits `complete` only on the user's changes.
 */
export function useOtpField(
  props: UseOtpFieldOptions,
  model: Ref<string>,
  onComplete: (value: string) => void,
) {
  const pattern = computed(() => otpFieldPatterns[props.type]);

  const defaultRules = useRules(props);
  const rules = computed<Array<Rule>>(() => [
    ...defaultRules.value,
    (value) => !value || !isValid(value) || value.length === props.length || "Valor incompleto",
    (value) => !value || isValid(value) || "Valor inválido",
  ]);

  function isValid(value: string): boolean {
    return value.length <= props.length && validValues[props.type].test(value);
  }

  /**
   * Takes the value the OTP input emits, which it only does on the user's
   * changes (typing, pasting, deleting or autofill), unlike its `finish`
   * event, which a `v-model` set by the app also emits.
   */
  function update(value: string) {
    model.value = value;
    if (value.length === props.length) onComplete(value);
  }

  return {
    pattern,
    rules,
    update,
  };
}
