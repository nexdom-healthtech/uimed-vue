import type { SectionAction } from "@/components/sections/section/types.ts";

/**
 * Props exposed by the {@link SideContent} component. Every side content panel displays a
 * "Fechar" button at the top right of its title, which closes it as `Esc`, a click outside and the
 * browser's back button do.
 */
export type SideContentProps = {
  /**
   * Plain text displayed as the side content's title, in a single line. HTML isn't interpreted.
   * Also used as the side content's accessible name.
   */
  title: string;

  /**
   * Buttons displayed at the bottom of the side content, right-aligned, in the given order. Same
   * shape as `USection`'s actions: an action without `variant` is `primary`. Place the main action
   * last.
   * When undefined or empty, no actions area is rendered.
   * Clicking an action doesn't close the side content: set `v-model` to `false` in `onClick`.
   */
  actions?: SectionAction[];

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};
