<template>
  <v-alert :type :text="props.message" :role :data-testid="props.dataTestid" />
</template>

<script lang="ts">
/**
 * Inline message that stays on the screen next to the content it refers to,
 * until the app removes it, e.g. explaining why some items can't be saved.
 * For temporary feedback on an action, use `useToast` instead.
 *
 * @example
 * ```vue
 * <template>
 *   <u-alert
 *     v-if="hasConflicts"
 *     color="danger"
 *     message="2 cidades marcadas já estão nesta área. Retire-as para incluir."
 *   />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/alert | Alert Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { computed } from "vue";
import { VAlert } from "vuetify/components";
import type { AlertProps } from "@/components/alert/types.ts";
import { feedbackColorToVuetifyColor } from "@/composables/colors/constants.ts";

const props = defineProps<AlertProps>();

// The type gives the alert the fill of its color and draws the icon of the same name
const type = computed(() => feedbackColorToVuetifyColor[props.color ?? "informative"]);
// The underlying alert always has the `alert` role, which interrupts assistive technologies to
// announce it: only errors keep it, and the other colors are announced politely, as a status
const role = computed(() => (props.color === "danger" ? "alert" : "status"));
</script>
