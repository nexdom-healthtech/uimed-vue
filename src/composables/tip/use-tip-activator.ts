import {
  onMounted,
  onUpdated,
  shallowRef,
  toValue,
  type MaybeRefOrGetter,
  type ShallowRef,
} from "vue";
import { focusableSelector } from "@/utils/focusable.ts";

/**
 * Element that opens a tip: the first focusable element inside the tip's wrapper (e.g. the button
 * it describes) or, without one, the wrapper itself. The library's components don't forward
 * attributes, so the tip binds its events and `aria-describedby` to that element instead of to the
 * component. Internal to `UTip`.
 * @param wrapper - The element that wraps the tip's slot, or nothing while it isn't rendered.
 * @returns The activator, updated whenever the tip renders again (e.g. when its slot changes).
 */
export function useTipActivator(
  wrapper: MaybeRefOrGetter<Element | null | undefined>,
): ShallowRef<Element | undefined> {
  const activator = shallowRef<Element>();

  // On mount instead of an immediate watcher, since the DOM doesn't exist during server-side rendering
  onMounted(findActivator);
  onUpdated(findActivator);

  function findActivator() {
    const element = toValue(wrapper) ?? undefined;
    activator.value = element?.querySelector(focusableSelector) ?? element;
  }

  return activator;
}
