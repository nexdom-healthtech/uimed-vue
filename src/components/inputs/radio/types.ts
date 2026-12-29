/**
 * An option of the {@link Radio} component.
 */
export type RadioItem<T = string> = {
  /**
   * Text displayed beside the option, also its accessible name.
   */
  label: string;

  /**
   * Value set on the `v-model` when the option is selected. Must be unique
   * among the options. With `required`, an option whose value is `null`,
   * `undefined` or an empty string counts as no selection.
   */
  value: T;

  /**
   * Removes the ability to select the option.
   * @default false
   */
  disabled?: boolean;
};

/**
 * Props exposed by the {@link Radio} component.
 */
export type RadioProps<T = string> = {
  /**
   * Field label, displayed above the options. It's also the accessible name of
   * the group of options.
   */
  label: string;

  /**
   * Options to display, in order.
   */
  items: RadioItem<T>[];

  /**
   * Stacks the options in a column instead of a row.
   * @default false
   */
  vertical?: boolean;

  /**
   * Add rules to require an option to be selected before form submission.
   * @default false
   */
  required?: boolean;

  /**
   * Removes the ability to select any of the options.
   * @default false
   */
  disabled?: boolean;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};
