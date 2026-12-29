<template>
  <v-file-input
    :id="inputId"
    v-model="modelValue"
    :variant="vuetifyVariant"
    :rules
    :data-testid="props.dataTestid"
    :disabled="props.disabled"
    :loading="props.loading"
    :aria-busy="props.loading || undefined"
    :aria-describedby="describedBy"
    :readonly="props.readonly"
    :label="props.label"
    :placeholder="props.placeholder"
    :hint="props.hint"
    :multiple="props.multiple"
    :counter="props.multiple"
    :accept="props.accept"
    :clearable="!props.readonly"
    chips
    show-size
    prepend-icon=""
  >
    <template #loader="loader">
      <field-loader v-bind="loader" />
    </template>
    <!--
      Vuetify leaves its clear button out of the Tab order. Unlike a text, a file can't be removed
      any other way with the keyboard, so this one can be reached
    -->
    <template v-if="!props.readonly" #clear="{ props: clearProps }">
      <v-icon
        v-bind="clearProps"
        :tabindex="0"
        :aria-label="clearLabel"
        @keydown.enter.space.prevent.stop="clearProps.onClick"
      />
    </template>
    <template #append-inner>
      <v-icon :icon="icons.upload" :disabled="props.disabled" />
      <span v-if="description" :id="descriptionId" hidden>{{ description }}</span>
    </template>
  </v-file-input>
</template>

<script lang="ts">
/**
 * Field for selecting files, by choosing, dropping or pasting them. It shows
 * each file with its size and, with `multiple`, their count and total size.
 *
 * @example
 * ```vue
 * <template>
 *  <u-file-field v-model="report" label="Laudo" accept=".pdf" required />
 *  <u-file-field v-model="attachments" label="Anexos" multiple />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/file-field | FileField Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts" generic="Multiple extends boolean = false">
import type { FileFieldProps } from "@/components/inputs/file-field/types.ts";
import { useTextFieldVariant } from "@/composables/inputs/fields.ts";
import { useFileField } from "@/composables/inputs/file-field.ts";
import { icons } from "@/consts/icons.ts";
import FieldLoader from "@/components/inputs/field-loader.vue";
import { computed, useId } from "vue";
import { VFileInput, VIcon } from "vuetify/components";

const modelValue = defineModel<Multiple extends true ? File[] : File>();
const props = withDefaults(defineProps<FileFieldProps<Multiple>>(), {
  variant: "primary",
});

const vuetifyVariant = useTextFieldVariant(() => props.variant);
const { rules, description } = useFileField(props, modelValue);

const clearLabel = computed(() => (props.label ? `Limpar ${props.label}` : "Limpar"));

const inputId = useId();
const messagesId = `${inputId}-messages`;
const descriptionId = `${inputId}-files`;
// Replaces the description Vuetify gives the input, which is only the element of its messages
const describedBy = computed(() =>
  description.value ? `${messagesId} ${descriptionId}` : messagesId,
);
</script>
