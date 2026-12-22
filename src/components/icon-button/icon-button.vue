<template>
  <v-icon-btn
    ref="button"
    v-ripple="!!props.onClick"
    :icon="icons[props.icon]"
    :aria-label="props.label"
    :variant
    :color
    size="small"
    :data-testid="props.dataTestid"
    @click="props.onClick"
  />
  <!-- The label as a tip, for those who don't recognize the icon. Only visual: the label is
       already the button's name, which assistive technologies would otherwise read twice, as its
       description too. Rendered only while open, like UTip's -->
  <v-tooltip
    :activator="button?.$el"
    :activator-props="{ 'aria-describedby': undefined }"
    :eager="false"
    location="bottom"
    :text="props.label"
  />
</template>

<script lang="ts">
/**
 * Button that shows only an icon, for actions whose icon is enough to identify them, such as
 * editing a record of a list. Its `label` is the name assistive technologies read, and it's shown
 * as a tip while the button is hovered or focused with the keyboard.
 *
 * @example
 * ```vue
 * <template>
 *   <u-icon-button icon="cog" label="Configurações" @click="onClick" />
 *   <u-icon-button icon="delete" label="Excluir" variant="secondary" color="danger" />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/icon-button | IconButton Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { useTemplateRef } from "vue";
import { VIconBtn, VTooltip } from "vuetify/components";
// Vuetify's icon button has no ripple of its own, so it takes the ripple directive, only when
// something listens to its clicks
import { Ripple as vRipple } from "vuetify/directives";
import type { IconButtonProps } from "@/components/icon-button/types.ts";
import { useIconButtonColor, useIconButtonVariant } from "@/composables/icon-button/icon-button.ts";
import { icons } from "@/consts/icons.ts";

const props = defineProps<IconButtonProps>();

const button = useTemplateRef("button");

const variant = useIconButtonVariant(() => props.variant);
const color = useIconButtonColor(
  () => props.color,
  () => props.variant,
);
</script>
