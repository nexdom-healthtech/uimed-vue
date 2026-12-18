import type { FeedbackColorVariant } from "@/composables/colors/types.ts";

/**
 * Props exposed by the {@link Alert} component.
 */
export type AlertProps = {
  /**
   * Plain text displayed as the alert's message, which may wrap to several lines. HTML isn't
   * interpreted.
   */
  message: string;

  /**
   * Applies a color to the alert, and the icon that goes with it. `danger` is announced right away
   * by assistive technologies, as an alert; the other colors are announced politely, as a status.
   * One of `positive`, `informative`, `caution`, or `danger`.
   * @default "informative"
   */
  color?: FeedbackColorVariant;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};
