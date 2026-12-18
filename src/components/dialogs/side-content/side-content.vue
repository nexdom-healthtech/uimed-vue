<template>
  <!-- Rendered once mounted, since the element where UMain places the side content panels only
  exists in the page then: on the server and during the first render, there's nothing to teleport
  to -->
  <Teleport v-if="isMounted" :to="target">
    <!-- Placed at the root of UMain, so its scrim covers the whole app. Vuetify places it below
    the app bar and over the footer by its position in the components, which the teleport keeps.
    A `div`, since the `nav` the drawer renders by default doesn't take the `dialog` role -->
    <v-navigation-drawer
      v-model="model"
      tag="div"
      location="right"
      :width
      temporary
      retain-focus
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      :data-testid="props.dataTestid"
      @keydown.capture="onKeydown"
    >
      <!-- Like UDialog's scrollable card: the title and the actions stay in place, and only the
      content scrolls. The card is flat, with the drawer's background, and fills its height.
      `data-u-dialog` identifies it to the dialogs opened from it -->
      <v-card ref="card" variant="flat" class="d-flex flex-column h-100" data-u-dialog>
        <v-card-item>
          <!-- The card's title prop has no room for the close button, so the title is built by hand.
          The flex classes place the button at the end, and the truncation brings back the ellipsis
          that the flex layout turns off -->
          <v-card-title class="d-flex justify-space-between align-center">
            <span :id="titleId" class="text-truncate">{{ props.title }}</span>
            <v-icon-btn
              :icon="icons.close"
              aria-label="Fechar"
              variant="text"
              size="small"
              data-u-dialog-close
              @click="close"
            />
          </v-card-title>
        </v-card-item>
        <!-- The card's text grows to fill the drawer and scrolls when the content doesn't fit -->
        <v-card-text class="overflow-y-auto">
          <slot />
        </v-card-text>
        <v-card-actions v-if="props.actions?.length" class="justify-end">
          <Button
            v-for="({ label, onClick, ...action }, index) in props.actions"
            :key="index"
            v-bind="action"
            @click="onClick"
          >
            {{ label }}
          </Button>
        </v-card-actions>
      </v-card>
    </v-navigation-drawer>
  </Teleport>
</template>

<script lang="ts">
/**
 * Side content component, a panel that slides in from the right of the screen, over the page, to
 * display content related to the page without leaving it, such as the filters of a list. Its title
 * and actions stay in place while the content scrolls. Must be used inside `UMain`.
 *
 * @example
 * ```vue
 * <template>
 *   <u-side-content v-model="open" title="Filtros" :actions="[{ label: 'Aplicar', onClick: apply }]">
 *     Content
 *   </u-side-content>
 * </template>
 * ```
 *
 * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/components/side-content | Side Content Guide}
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
import Button from "@/components/button/button.vue";
import type { SideContentProps } from "@/components/dialogs/side-content/types.ts";
import { useDialogDismiss } from "@/composables/dialogs/use-dialog-dismiss.ts";
import { useDialogFocus } from "@/composables/dialogs/use-dialog-focus.ts";
import { useSideContentTarget } from "@/composables/dialogs/use-side-content-target.ts";
import { icons } from "@/consts/icons.ts";
import {
  computed,
  nextTick,
  onMounted,
  ref,
  useId,
  useTemplateRef,
  watch,
  type ComponentPublicInstance,
} from "vue";
import { useDisplay } from "vuetify";
import {
  VCard,
  VCardActions,
  VCardItem,
  VCardText,
  VCardTitle,
  VIconBtn,
  VNavigationDrawer,
} from "vuetify/components";

const props = defineProps<SideContentProps>();
/**
 * Whether the side content is open. Updated to `false` when the user closes it with the "Fechar"
 * button at its top right, `Esc`, a click outside or the browser's back button.
 */
const model = defineModel<boolean>({ default: false });

const target = useSideContentTarget();
const titleId = useId();
const card = useTemplateRef<ComponentPublicInstance>("card");
const { xs } = useDisplay();

const isMounted = ref(false);
onMounted(() => (isMounted.value = true));

/** 400px wide, as the style guide sets, but the whole screen on phones, where it doesn't fit. */
const width = computed(() => (xs.value ? "100%" : 400));
/** The card, which fills the drawer: the drawer itself renders its scrim beside it, as a fragment. */
const element = () => card.value?.$el as Element | undefined;
/** Whether the side content is displayed, which it only is once mounted. */
const isActive = computed(() => isMounted.value && model.value);

const { focusFirstElement } = useDialogFocus(isActive, element);
const { onKeydown } = useDialogDismiss({ isActive, element, dismiss: close });

// The drawer has no transition events, so the focus moves in once it's rendered open
watch(isActive, async (active) => {
  if (!active) return;
  await nextTick();
  focusFirstElement();
});

function close() {
  model.value = false;
}
</script>
