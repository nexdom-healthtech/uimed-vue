<template>
  <v-input
    :model-value="modelValue"
    :rules
    :hint="props.hint"
    :focused="isFocused"
    :disabled="props.disabled"
    :data-testid="props.dataTestid"
  >
    <template #default="{ messagesId, isValid }">
      <div class="d-flex flex-column w-100">
        <!--
          The label names the hidden input through Vuetify's `aria-label`, instead of an
          `aria-labelledby` to this label: the OTP input also copies the attributes it doesn't
          declare to its root element, where `aria-labelledby` is prohibited. An empty label keeps
          Vuetify's default name
        -->
        <v-label v-if="props.label" :text="props.label" />
        <v-otp-input
          v-model:focused="isFocused"
          :model-value="modelValue"
          :length="props.length"
          :label="props.label || undefined"
          :pattern
          :disabled="props.disabled"
          :error="isValid.value === false"
          :aria-describedby="messagesId.value"
          :aria-invalid="isValid.value === false || undefined"
          :aria-busy="props.loading || undefined"
          @update:model-value="update"
        >
          <field-loader
            :is-active="props.loading"
            :color="isValid.value === false ? 'error' : undefined"
            absolute
          />
        </v-otp-input>
      </div>
    </template>
  </v-input>
</template>

<script lang="ts">
/**
 * Field for short one-time codes (OTP), such as the verification code of a
 * two-step sign-in, with one box per character. The focus moves to the next
 * box while typing, a pasted code fills the boxes, and the device can fill in
 * the code it receives (`autocomplete="one-time-code"`).
 *
 * @example
 * ```vue
 * <template>
 *  <u-otp-field v-model="code" label="Código de verificação" required @complete="verify" />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/otp-field | OtpField Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import type { OtpFieldEmits, OtpFieldProps } from "@/components/inputs/otp-field/types.ts";
import { useOtpField } from "@/composables/inputs/otp-field.ts";
import { ref } from "vue";
import { VInput, VLabel, VOtpInput } from "vuetify/components";
import FieldLoader from "@/components/inputs/field-loader.vue";

const modelValue = defineModel<string>({ default: "" });
const props = withDefaults(defineProps<OtpFieldProps>(), {
  length: 6,
  type: "number",
});
const emit = defineEmits<OtpFieldEmits>();

const isFocused = ref(false);
const { pattern, rules, update } = useOtpField(props, modelValue, (value) =>
  emit("complete", value),
);
</script>
