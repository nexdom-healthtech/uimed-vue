import type { TextFieldVariant } from "@/components/inputs/text-field/types.ts";

/**
 * Props exposed by the {@link FileField} component.
 */
export type FileFieldProps<Multiple extends boolean = false> = {
  /**
   * Applies a distinct style variation to the field.
   * One of `primary` or `secondary`.
   * @default "primary"
   */
  variant?: TextFieldVariant;

  /**
   * Allows selecting more than one file, and shows their count and total size
   * below the field. A new selection replaces the previous one.
   *
   * Passing the literal `true` narrows `modelValue` and `update:modelValue`
   * to `File[]` instead of `File`.
   * @default false
   */
  multiple?: Multiple & boolean;

  /**
   * File types the field accepts, separated by commas, as in the native
   * attribute: extensions (`.pdf,.xlsx`), MIME types (`application/pdf`) or
   * groups of them (`image/*`). Without it, every type is accepted.
   *
   * The browser suggests only these types when choosing a file. A file of
   * another type (e.g. dropped on the field) stays selected, with the error
   * "Tipo de arquivo não permitido" and its name, and blocks the form
   * submission.
   */
  accept?: string;

  /**
   * Removes the ability to click or target the field.
   * @default false
   */
  disabled?: boolean;

  /**
   * Displays a loading indicator on the input. The field keeps its label as
   * accessible name and is marked as busy, and assistive technologies ignore
   * the indicator.
   * @default false
   */
  loading?: boolean;

  /**
   * Prevents selecting other files or clearing the field.
   * @default false
   */
  readonly?: boolean;

  /**
   * Add `rules` to require a file before form submission.
   * @default false
   */
  required?: boolean;

  /**
   * Field label.
   */
  label?: string;

  /**
   * Field placeholder.
   */
  placeholder?: string;

  /**
   * Field message to show and direct user to fill field correctly.
   *
   * This message will be replaced when there's an error message to be shown.
   */
  hint?: string;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};
