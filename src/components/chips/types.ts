import type { ColorVariant } from "@/composables/colors/types.ts";

export type ChipsVariant = "primary" | "secondary";

/**
 * A chip of the {@link UChips} component.
 */
export type ChipsItem = {
  /**
   * Text displayed on the chip, also used to name its remove button ("Remover {text}").
   */
  text: string;
};

/**
 * Props exposed by the {@link UChips} component.
 */
export type ChipsProps = {
  /**
   * Chips to display, in order.
   */
  items: ChipsItem[];

  /**
   * Applies a distinct style variation to every chip.
   * One of `primary` (filled) or `secondary` (outlined).
   * @default "primary"
   */
  variant?: ChipsVariant;

  /**
   * Applies a color to every chip.
   * One of `primary`, `secondary`, `tertiary`, `positive`, `informative`, `caution`, or `danger`.
   * @default "primary"
   */
  color?: ColorVariant;

  /**
   * Displays a remove button on every chip, named "Remover {text}". The chips don't hide
   * themselves: `close` is emitted, and the parent removes the item from `items`. Once it does,
   * the focus moves to the remove button of the next chip, or of the last one when the removed
   * chip was the last.
   * @default false
   */
  closable?: boolean;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};

/**
 * Events emitted by the {@link UChips} component.
 */
export type ChipsEmits =
  /**
   * Emitted when the remove button of a chip is clicked. The chip isn't removed until the parent
   * removes it from `items`.
   * @param {ChipsItem} item - The chip's item.
   * @param {number} index - The chip's position in `items`, starting at 0.
   * @returns void
   */
  (e: "close", item: ChipsItem, index: number) => void;
