/**
 * Props exposed by the {@link Tip} component.
 */
export type TipProps = {
  /**
   * Text shown in the tip while the element in the slot is hovered or focused with the keyboard.
   * Assistive technologies read it as the element's description, after its name.
   */
  description: string;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};
