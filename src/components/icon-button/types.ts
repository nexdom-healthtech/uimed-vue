import type { ColorVariant } from "@/composables/colors/types.ts";
import type { Icon } from "@/consts/types.ts";

/**
 * Style variation of the {@link IconButton} component.
 */
export type IconButtonVariant = "primary" | "secondary";

/**
 * Props exposed by the {@link IconButton} component.
 */
export type IconButtonProps = {
  /**
   * Icon drawn on the button. One of the names listed on the "Ícones" guide page. Assistive
   * technologies ignore it and read `label` instead.
   *
   * @see {@link https://nexdom-healthtech.github.io/uimed-vue/guide/icons | Icons Guide}
   */
  icon: Icon;

  /**
   * Accessible name of the button, read by assistive technologies instead of the icon. Describe
   * the action the button performs (e.g. "Editar paciente"), not the icon's drawing (e.g.
   * "Lápis").
   */
  label: string;

  /**
   * Applies a distinct style variation to the button.
   * One of `primary`, a filled circle, or `secondary`, only the icon, without a fill, for actions
   * that repeat on a page, such as the actions of each row of a table.
   * @default "primary"
   */
  variant?: IconButtonVariant;

  /**
   * Applies a color to the button: the fill's in the `primary` variant, and the icon's in the
   * `secondary` one, which takes a darker shade of the color to keep its contrast.
   * One of `primary`, `secondary`, `tertiary`, `positive`, `informative`, `caution`, or `danger`.
   * @default "primary"
   */
  color?: ColorVariant;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;

  /**
   * Called with the native `MouseEvent` when the button is clicked, usually set with `@click`.
   * With it, the button shows a ripple where it's pressed. It's a prop instead of an event, so the
   * button can tell whether anything listens to its clicks.
   */
  onClick?: (event: MouseEvent) => void;
};
