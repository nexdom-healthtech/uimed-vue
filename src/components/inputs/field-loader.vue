<template>
  <v-progress-linear
    :active="props.isActive"
    :color="props.color"
    :absolute="props.absolute"
    :location="props.absolute ? 'bottom' : undefined"
    height="2"
    indeterminate
    aria-hidden="true"
  />
</template>

<script lang="ts">
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { VProgressLinear } from "vuetify/components";

const props = defineProps<{
  /**
   * Color given by the field's loader slot: the field's color, or the error
   * color when the field is invalid.
   */
  color?: string;

  /**
   * Whether the field is loading.
   */
  isActive: boolean;

  /**
   * Positions the bar at the bottom of its closest positioned ancestor, for
   * fields whose loader isn't inside Vuetify's field (e.g. the OTP field, whose
   * boxes are each a field).
   */
  absolute?: boolean;
}>();
</script>
