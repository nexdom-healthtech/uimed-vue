import { inject, provide, useId, type InjectionKey } from "vue";

/**
 * Injection key of the id of the element where `UMain` places the side content panels. Not part of
 * the public API.
 */
const sideContentTargetKey: InjectionKey<string> = Symbol("side-content-target");

/**
 * Creates the id of the element where the side content panels are placed and provides it to the
 * components below. Called by `UMain`, which renders that element at the root of the app, so the
 * side content panels cover the whole app wherever they're used. Internal to the side content
 * components.
 * @returns The element's id.
 */
export function provideSideContentTarget(): string {
  const id = useId();
  provide(sideContentTargetKey, id);
  return id;
}

/**
 * Selector of the element where `UMain` places the side content panels, for `Teleport`'s `to`. An
 * attribute selector instead of `#id`, which would need the id escaped when it starts with a digit.
 * Internal to the side content components.
 * @returns The element's selector.
 * @throws When called outside `UMain`, which side content panels require.
 */
export function useSideContentTarget(): string {
  const id = inject(sideContentTargetKey, null);
  if (!id) throw new Error("USideContent must be used inside UMain.");

  return `[id="${id}"]`;
}
