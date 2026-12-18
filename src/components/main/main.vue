<template>
  <v-app :class="backgroundClass" :data-testid="props.dataTestid">
    <app-bar
      v-if="appBarProps"
      v-bind="appBarProps"
      v-model:notifications-open="notificationsOpen"
      v-model:navigation-open="navigationMenuOpen"
    >
      <template v-if="slots['user-section-details']" #user-section-details>
        <slot name="user-section-details" />
      </template>
    </app-bar>

    <navigation-menu
      v-if="props.navigationMenu"
      v-bind="props.navigationMenu"
      v-model="navigationMenuOpen"
      :loading="props.loading"
    />

    <!-- Focusable, so the back-to-top button can move the focus to the start of the content -->
    <v-main ref="main" tabindex="-1">
      <!-- Full height, so the page's rows and containers with `fullHeight` have a height to fill -->
      <container full-height>
        <slot />
        <toast />
        <dialog-host />
      </container>
    </v-main>

    <app-footer v-if="props.footer?.description" v-bind="props.footer" />

    <!-- Where the side content panels are placed, at the root of the app, so their scrim covers all
    of it -->
    <div :id="sideContentTargetId" />

    <!-- After the footer, so the layout places it above the footer -->
    <back-to-top v-scroll="onScroll" :active="visible" @click="backToTop" />
  </v-app>
</template>

<script lang="ts">
/**
 * Main component to be placed at the top of the component tree.
 *
 * @example
 * ```vue
 * <template>
 *  <u-main>
 *    <!-- uimed-components -->
 *  </u-main>
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/main | Main Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import AppBar from "@/components/app-bar/app-bar.vue";
import NavigationMenu from "@/components/navigation-menu/navigation-menu.vue";
import AppFooter from "@/components/footer/footer.vue";
import BackToTop from "@/components/main/back-to-top.vue";
import { type MainProps, type MainSlots } from "@/components/main/types.ts";
import { VApp, VMain } from "vuetify/components";
import { Scroll as vScroll } from "vuetify/directives";
import Container from "@/components/grid/container/container.vue";
import Toast from "@/components/dialogs/toast.vue";
import DialogHost from "@/components/dialogs/dialog-host.vue";
import useVuetifyBackgroundColor from "@/composables/colors/use-vuetify-background-color.ts";
import { useMobileNavigation } from "@/composables/navigation/use-navigation-rail.ts";
import useBackToTop from "@/composables/navigation/use-back-to-top.ts";
import { provideSideContentTarget } from "@/composables/dialogs/use-side-content-target.ts";
import { computed, ref, useTemplateRef } from "vue";

const props = defineProps<MainProps>();
const slots = defineSlots<MainSlots>();
const mobile = useMobileNavigation();
const appBarProps = computed(() =>
  props.appBar
    ? {
        ...props.appBar,
        logo: props.logo,
        // Above the mobile breakpoint, the navigation menu is a rail, always visible
        navigation: props.navigationMenu !== undefined && mobile.value,
        loading: props.loading,
      }
    : undefined,
);

const backgroundClass = useVuetifyBackgroundColor(() => props.background);

const notificationsOpen = defineModel<boolean>("notificationsOpen", { default: false });
const navigationMenuOpen = ref<boolean>(false);

const sideContentTargetId = provideSideContentTarget();

const { visible, onScroll, backToTop } = useBackToTop(useTemplateRef("main"));
</script>
