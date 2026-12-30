/**
 * Item of the {@link Diagram} component, drawn as a card.
 */
export type DiagramItem = {
  /**
   * Identifies the item. Must be unique in the diagram.
   */
  id: string;

  /**
   * Title of the card.
   */
  title: string;

  /**
   * Text below the title.
   */
  subtitle?: string;

  /**
   * `id` of the items directly above this one, each linked to it by a line. Without them, the item
   * stays at the top. An `id` that isn't in the diagram is ignored.
   */
  parentIds?: string[];

  /**
   * Highlights the card with a thicker outline in the primary color.
   * @default false
   */
  selected?: boolean;
};

/**
 * Props exposed by the {@link Diagram} component.
 */
export type DiagramProps = {
  /**
   * Accessible name of the diagram, read by assistive technologies and not shown on the screen.
   * Describe what the diagram shows (e.g. "Localização de Florianópolis"), not only its kind
   * (e.g. "Diagrama").
   */
  label: string;

  /**
   * Items of the diagram.
   */
  items: DiagramItem[];

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};
