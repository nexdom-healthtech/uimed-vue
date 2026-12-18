<template>
  <div class="vp-raw demo" :class="classes">
    <slot />
  </div>
</template>

<script lang="ts" setup>
import { computed } from "vue";

interface Props {
  col?: boolean;
  contained?: boolean;
  itemsCenter?: boolean;
  unpadded?: boolean;
  clipped?: boolean;
}

const props = defineProps<Props>();
const classes = computed(() => ({
  "demo-col": props.col,
  "demo-contained": props.contained,
  "demo-items-center": props.itemsCenter,
  "demo-unpadded": props.unpadded,
  "demo-clipped": props.clipped,
}));
</script>

<style lang="scss" scoped>
.demo {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  // Apps render the components inside `UMain`, which sets the theme's text color. The demos
  // don't, so they'd inherit the docs' text color instead
  color: color-mix(
    in srgb,
    rgb(var(--v-theme-on-background)) calc(var(--v-high-emphasis-opacity) * 100%),
    transparent
  );

  // The library only has a light theme, so in the docs' dark mode the demos keep the app's
  // background, or the theme's text would be dark on the docs' dark background
  .dark & {
    overflow: hidden;
    background: rgb(var(--v-theme-background));
    border-radius: 8px;

    &:not(.demo-unpadded) {
      padding: 1rem;
    }
  }

  &-items-center {
    align-items: center;
  }

  // Keeps the demo's fixed elements (e.g. the app bar) inside it. Not with `contain: layout`, which
  // does the same, since WebKit's IntersectionObserver then never sees them, so the images that
  // Vuetify loads once visible (e.g. the user's avatar in the app bar) never load in Safari
  &-contained {
    transform: translate(0);
  }

  &-col {
    flex-direction: column;
  }

  // Clips what slides out of a contained demo, such as a closed side content panel, which would
  // otherwise show beside it and widen the page. `clip`, unlike `hidden`, can't be scrolled either:
  // focusing an element that's still sliding in would scroll the demo's content sideways. Only on
  // the demos that need it, since it also clips the shadows at the demo's edges (e.g. the app bar's)
  &-clipped,
  .dark &-clipped {
    overflow: clip;
  }
}

/**
This class is a workaround, since Vuetify's V-App uses v-layout class to fill full with
but, since we don't actually use V-Layout, its class isn't bundled for production.
 */
:deep(.v-layout) {
  flex: 1 1 auto;
  overflow: hidden;
}
</style>
