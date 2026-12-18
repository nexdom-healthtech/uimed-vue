/**
 * Elements that can get the keyboard focus, for lookups such as the first one inside a dialog or
 * the one a tip describes.
 */
export const focusableSelector = [
  "button:not([disabled])",
  "[href]",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");
