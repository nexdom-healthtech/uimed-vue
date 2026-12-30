import type { DiagramItem } from "@/components/diagram/types.ts";

/** Name of the style class of the selected items, which whoever draws the diagram defines */
export const selectedClass = "selected";

/**
 * Converts the items of a hierarchy into the text of a Mermaid flowchart, or into an empty text when
 * there are none. The items take internal ids, since theirs may be words or characters with a
 * meaning in Mermaid (e.g. `end`).
 */
export function toHierarchyDiagram(items: DiagramItem[]): string {
  if (!items.length) return "";

  const nodes = new Map(items.map((item, index) => [item.id, `n${index}`]));

  return [
    "flowchart TD",
    ...items.map((item, index) => `n${index}("${toLabel(item)}")`),
    ...items.flatMap((item, index) =>
      // A repeated parent would draw a second line
      [...new Set(item.parentIds)]
        .filter((parentId) => nodes.has(parentId))
        .map((parentId) => `${nodes.get(parentId)} --- n${index}`),
    ),
    ...items.flatMap((item, index) => (item.selected ? `class n${index} ${selectedClass}` : [])),
  ].join("\n");
}

/**
 * Describes each item of a hierarchy in a sentence, in Portuguese, with its texts, the items above
 * it and whether it's selected: what the diagram shows by position, lines and outline.
 */
export function describeHierarchy(items: DiagramItem[]): string[] {
  const titles = new Map(items.map((item) => [item.id, item.title]));

  return items.map((item) => {
    const parents = [...new Set(item.parentIds)]
      .filter((parentId) => titles.has(parentId))
      .map((parentId) => titles.get(parentId));
    const sentences = [item.subtitle ? `${item.title}, ${item.subtitle}` : item.title];

    if (parents.length) {
      sentences.push(`${parents.length > 1 ? "Superiores" : "Superior"}: ${parents.join(", ")}`);
    }
    if (item.selected) sentences.push("Item selecionado");

    return sentences.join(". ");
  });
}

function toLabel({ title, subtitle }: DiagramItem): string {
  const bold = `<b>${escapeText(title)}</b>`;
  return subtitle ? `${bold}<br>${escapeText(subtitle)}` : bold;
}

/**
 * Writes everything but letters, digits and spaces as Mermaid's character codes (e.g. `#34;`), so
 * no text is read as HTML, Markdown or the diagram's syntax.
 */
function escapeText(text: string): string {
  return text.replaceAll(/[^\p{L}\p{N} ]/gu, (character) => `#${character.codePointAt(0)};`);
}
