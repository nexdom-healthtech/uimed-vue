import type { SectionAction } from "@/components/sections/section/types.ts";

/**
 * Props exposed by the internal {@link AdvancedTableBar} component.
 */
export type AdvancedTableBarProps = {
  /**
   * Actions about the selected records, rendered at the end of the bar while
   * records are selected, `secondary` unless they set `variant`.
   */
  selectionActions: SectionAction[];

  /**
   * Number of selected records, announced at the start of the bar. The
   * announcement is rendered even while nothing is selected, so its changes
   * are announced when the first record is selected too.
   */
  selectedCount: number;
};

/**
 * Events emitted by the internal {@link AdvancedTableBar} component.
 */
export type AdvancedTableBarEmits =
  /**
   * Emitted when the "Limpar seleção" button is clicked.
   */
  (e: "clear") => void;
