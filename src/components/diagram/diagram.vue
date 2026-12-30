<template>
  <v-sheet
    color="background"
    rounded
    :min-width="minSize"
    :min-height="minSize"
    :data-testid="props.dataTestid"
  >
    <skeleton-loader v-if="loading" loading type="image" />
    <!-- Hidden from assistive technologies, which would read the drawing as a single image: the list
         below has the same content. Mermaid escapes the items' texts -->
    <div v-if="svg" class="text-center" aria-hidden="true" v-html="svg" />
    <!-- Takes the place of the drawing when it fails, with the spacing of a card's text -->
    <component
      :is="failed ? VCardText : 'div'"
      v-if="props.items.length"
      :class="{ 'd-sr-only': !failed }"
    >
      <ul :aria-label="props.label">
        <li v-for="(description, index) in descriptions" :key="index">{{ description }}</li>
      </ul>
    </component>
  </v-sheet>
</template>

<script lang="ts">
/**
 * Read-only diagram of a hierarchy, with a card for each item and lines linking it to the items
 * above it. It shrinks to fit the available width.
 *
 * It needs the `mermaid` package installed in the app.
 *
 * @example
 * ```vue
 * <template>
 *   <u-diagram
 *     label="Estados da Região Sul"
 *     :items="[
 *       { id: 'sul', title: 'Região Sul', subtitle: 'Região' },
 *       {
 *         id: 'pr',
 *         title: 'Paraná',
 *         subtitle: 'Estado',
 *         parentIds: ['sul'],
 *         selected: true,
 *       },
 *     ]"
 *   />
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/diagram | Diagram Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import { computed } from "vue";
import { VCardText, VSheet } from "vuetify/components";
import type { DiagramProps } from "@/components/diagram/types.ts";
import SkeletonLoader from "@/components/skeleton-loader/skeleton-loader.vue";
import { useDiagram } from "@/composables/diagram/use-diagram.ts";
import { describeHierarchy, toHierarchyDiagram } from "@/utils/hierarchy-diagram.ts";

const props = defineProps<DiagramProps>();

/** Keeps the background visible while there are no items to draw */
const minSize = 100;

const { svg, loading, failed } = useDiagram(() => toHierarchyDiagram(props.items));
const descriptions = computed(() => describeHierarchy(props.items));
</script>
