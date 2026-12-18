<template>
  <!-- Inline, so the wrapper takes the size of the element it describes -->
  <div ref="wrapper" class="d-inline-flex" :data-testid="props.dataTestid">
    <slot />
    <!-- The element's description, which assistive technologies read even though it's hidden -->
    <span :id="descriptionId" hidden>{{ props.description }}</span>
  </div>
  <!-- Rendered only while open: a closed tooltip would keep an element with the tooltip role but
  without visible text, and the server can't render its content -->
  <v-tooltip
    :activator
    :activator-props="{ 'aria-describedby': descriptionId }"
    :eager="false"
    location="bottom"
    :text="props.description"
  />
</template>

<script lang="ts">
/**
 * Short text shown next to an element while it's hovered or focused with the keyboard, such as a
 * hint of what an icon button does. Assistive technologies read the text as the element's
 * description.
 *
 * @example
 * ```vue
 * <template>
 *   <u-tip description="Preferências do sistema e da sua conta">
 *     <u-icon-button icon="cog" label="Configurações" @click="onClick" />
 *   </u-tip>
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/tip | Tip Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { useId, useTemplateRef } from "vue";
import { VTooltip } from "vuetify/components";
import type { TipProps } from "@/components/tip/types.ts";
import { useTipActivator } from "@/composables/tip/use-tip-activator.ts";

const props = defineProps<TipProps>();

const descriptionId = useId();
const activator = useTipActivator(useTemplateRef("wrapper"));
</script>
