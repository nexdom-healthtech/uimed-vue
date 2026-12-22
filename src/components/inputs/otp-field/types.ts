/**
 * Characters the {@link OtpField} accepts:
 *
 * - `number`: digits (0–9) only, with the numeric keyboard on mobile devices;
 * - `text`: letters without accents (A–Z, in uppercase or lowercase) and
 *   digits.
 */
export type OtpFieldType = "number" | "text";

/**
 * Props exposed by the {@link OtpField} component.
 */
export type OtpFieldProps = {
  /**
   * Number of characters of the code, one box each.
   * @default 6
   */
  length?: number;

  /**
   * Characters the field accepts. `number` accepts only digits (0–9) and shows
   * the numeric keyboard on mobile devices, and `text` accepts letters without
   * accents (A–Z, in uppercase or lowercase) and digits. Other characters,
   * typed or pasted, are discarded.
   * @default "number"
   */
  type?: OtpFieldType;

  /**
   * Field label, also the accessible name of the field. Without it, the field
   * is named "Insira o código de verificação".
   */
  label?: string;

  /**
   * Field message to show and direct user to fill field correctly, while the
   * field has the focus.
   *
   * This message will be replaced when there's an error message to be shown.
   */
  hint?: string;

  /**
   * Add `rules` to require field to be filled before form submission.
   * @default false
   */
  required?: boolean;

  /**
   * Removes the ability to click or target the field.
   * @default false
   */
  disabled?: boolean;

  /**
   * Displays a loading indicator below the boxes, without blocking the field.
   * The field keeps its label as accessible name and is marked as busy, and
   * assistive technologies ignore the indicator.
   * @default false
   */
  loading?: boolean;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};

/**
 * Events emitted by the {@link OtpField} component.
 */
export type OtpFieldEmits = {
  /**
   * Emitted with the code whenever the user changes it and all of its `length`
   * characters are filled, by typing, pasting or with the device's autofill
   * (e.g. when the last character is typed, or when a character of a full code
   * is replaced). Setting the `v-model` doesn't emit it.
   */
  complete: [value: string];
};
