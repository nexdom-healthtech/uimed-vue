import { inject, toValue, watch, type MaybeRefOrGetter } from "vue";
import { routerKey } from "vue-router";

interface DialogDismissOptions {
  /** Whether the dialog is displayed. The back button is only watched meanwhile. */
  isActive: MaybeRefOrGetter<boolean>;

  /** The dialog's element, or nothing while it isn't rendered. */
  element: MaybeRefOrGetter<Element | null | undefined>;

  /** Closes the dialog. */
  dismiss: () => void;
}

/**
 * Closes a dialog that Vuetify's overlays don't close, such as the side content, as they do: with
 * `Esc` and with the browser's back button, which closes the dialog instead of leaving the page.
 * Only the dialog with the focus closes, so a dialog opened from it, or the menu of one of its
 * fields, closes first. Internal to the dialog components.
 *
 * The back button is only watched in apps using vue-router, like Vuetify's overlays do.
 * @param options - The dialog's state, element and how to close it.
 * @returns `onKeydown`, to listen to the dialog's `keydown` events in the capture phase, before
 * its fields handle them.
 */
export function useDialogDismiss({ isActive, element, dismiss }: DialogDismissOptions): {
  onKeydown: (event: KeyboardEvent) => void;
} {
  const router = inject(routerKey, null);
  /** Whether the navigation in progress comes from the browser's history (e.g. the back button). */
  let popped = false;

  if (router) {
    watch(
      () => toValue(isActive),
      (active, _, onCleanup) => {
        if (!active) return;

        globalThis.addEventListener("popstate", onPopstate);
        const removeGuard = router.beforeEach(guard);
        onCleanup(() => {
          globalThis.removeEventListener("popstate", onPopstate);
          removeGuard();
        });
      },
    );
  }

  function onPopstate() {
    popped = true;
  }

  /**
   * Cancels the navigations from the browser's history while the dialog has the focus, closing it
   * instead. The router reaches its guards before the window receives `popstate`, hence the wait.
   */
  async function guard() {
    await new Promise((resolve) => setTimeout(resolve));
    const fromHistory = popped;
    popped = false;
    if (!fromHistory || !hasFocus()) return;

    dismiss();
    return false;
  }

  function onKeydown(event: KeyboardEvent) {
    // An open combobox closes its own menu on `Esc`
    if (event.key === "Escape" && !isExpandedCombobox(event.target)) dismiss();
  }

  /** Whether the focus is in the dialog or lost on the page, and not in another dialog. */
  function hasFocus() {
    const active = document.activeElement;
    return active === document.body || !!toValue(element)?.contains(active);
  }

  return { onKeydown };
}

function isExpandedCombobox(target: EventTarget | null) {
  return target instanceof Element && target.matches('[role="combobox"][aria-expanded="true"]');
}
