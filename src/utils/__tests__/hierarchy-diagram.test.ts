import { describeHierarchy, toHierarchyDiagram } from "@/utils/hierarchy-diagram.ts";

describe("hierarchy-diagram", () => {
  describe("toHierarchyDiagram", () => {
    it("should return an empty text without items", () => {
      expect(toHierarchyDiagram([])).toBe("");
    });

    it("should write each item with its title in bold, above its subtitle", () => {
      const items = [{ id: "a", title: "Título 1", subtitle: "Federação" }];

      expect(toHierarchyDiagram(items)).toBe('flowchart TD\nn0("<b>Título 1</b><br>Federação")');
    });

    it("should leave out the line break of an item without a subtitle", () => {
      expect(toHierarchyDiagram([{ id: "a", title: "A" }])).toBe('flowchart TD\nn0("<b>A</b>")');
    });

    it("should link the items to each of their parents, whatever their order", () => {
      const items = [
        { id: "child", title: "C", parentIds: ["one", "two"] },
        { id: "one", title: "A" },
        { id: "two", title: "B" },
      ];

      expect(toHierarchyDiagram(items).split("\n").slice(4)).toEqual(["n1 --- n0", "n2 --- n0"]);
    });

    it("should ignore unknown and repeated parents", () => {
      const items = [
        { id: "a", title: "A" },
        { id: "b", title: "B", parentIds: ["a", "missing", "a"] },
      ];

      expect(toHierarchyDiagram(items).split("\n").slice(3)).toEqual(["n0 --- n1"]);
    });

    it("should set the class of the selected items", () => {
      const items = [
        { id: "a", title: "A", selected: false },
        { id: "b", title: "B", selected: true },
      ];

      expect(toHierarchyDiagram(items).split("\n").slice(3)).toEqual(["class n1 selected"]);
    });

    it("should write the characters with a meaning in HTML or Mermaid as codes", () => {
      const items = [{ id: "a", title: '<i>"`', subtitle: "#35; 😀" }];

      expect(toHierarchyDiagram(items)).toBe(
        'flowchart TD\nn0("<b>#60;i#62;#34;#96;</b><br>#35;35#59; #128512;")',
      );
    });
  });

  describe("describeHierarchy", () => {
    it("should describe the texts, the parents and the selection of each item", () => {
      const items = [
        { id: "a", title: "A" },
        { id: "b", title: "B", subtitle: "Federação", parentIds: ["a"] },
        { id: "c", title: "C", parentIds: ["a", "b"], selected: true },
      ];

      expect(describeHierarchy(items)).toEqual([
        "A",
        "B, Federação. Superior: A",
        "C. Superiores: A, B. Item selecionado",
      ]);
    });

    it("should ignore unknown and repeated parents", () => {
      const items = [
        { id: "a", title: "A", parentIds: ["missing"] },
        { id: "b", title: "B", parentIds: ["a", "a"] },
      ];

      expect(describeHierarchy(items)).toEqual(["A", "B. Superior: A"]);
    });
  });
});
