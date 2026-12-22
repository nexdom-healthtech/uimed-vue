/**
 * Up to this many pages, every page button is shown. Vuetify's automatic
 * sizing collapses 3 pages into `1 … 2 … 3` in containers narrower than
 * ~336px, although showing every page never takes more room than its
 * collapsed form (`1 … x … 5`, 5 buttons) up to this amount.
 */
const maxAlwaysVisiblePages = 5;

/**
 * Number of page buttons to show for `pageCount` pages: every page up to
 * {@link maxAlwaysVisiblePages}, otherwise `undefined` to let Vuetify fit them
 * to the available width.
 */
export function getTotalVisiblePages(pageCount: number): number | undefined {
  return pageCount <= maxAlwaysVisiblePages ? pageCount : undefined;
}
