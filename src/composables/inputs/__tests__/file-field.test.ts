import { useFileField, type UseFileFieldOptions } from "@/composables/inputs/file-field.ts";
import type { FileFieldValue } from "@/composables/inputs/types.ts";
import { reactive, shallowRef } from "vue";

const pdf = new File(["a"], "laudo.pdf", { type: "application/pdf" });
const png = new File(["a"], "foto.png", { type: "image/png" });
const txt = new File(["a"], "notas.txt", { type: "text/plain" });

describe("useFileField", () => {
  describe("rules", () => {
    it.each<[string, FileFieldValue]>([
      ["undefined", undefined],
      ["null", null],
      ["an empty list", []],
    ])("should refuse %s only when required", (_, value) => {
      expect(validate({ required: true }, value)).toEqual(["Campo obrigatório"]);
      expect(validate({ required: false, accept: ".pdf" }, value)).toEqual([]);
    });

    it.each<[string, FileFieldValue]>([
      ["a file", pdf],
      ["a list of files", [pdf, png]],
      ["an empty file", new File([], "vazio.pdf")],
    ])("should take %s when required", (_, value) => {
      expect(validate({ required: true }, value)).toEqual([]);
    });

    it("should take any type without accept", () => {
      expect(validate({}, [pdf, png, txt])).toEqual([]);
    });

    it("should refuse a file of another type, with its name", () => {
      expect(validate({ accept: ".pdf" }, pdf)).toEqual([]);
      expect(validate({ accept: ".pdf" }, png)).toEqual([
        "Tipo de arquivo não permitido: foto.png",
      ]);
    });

    it("should name only the refused files of a list", () => {
      expect(validate({ accept: ".pdf" }, [png, pdf, txt])).toEqual([
        "Tipo de arquivo não permitido: foto.png, notas.txt",
      ]);
    });

    it("should follow the props", () => {
      const props = reactive<UseFileFieldOptions>({});
      const { rules } = useFileField(props, undefined);
      props.accept = ".pdf";

      expect(rules.value.map((rule) => rule(png))).toContain(
        "Tipo de arquivo não permitido: foto.png",
      );
    });
  });

  describe("description", () => {
    it("should name the selected files", () => {
      const selected = shallowRef<FileFieldValue>();
      const { description } = useFileField({}, selected);
      expect(description.value).toBeUndefined();

      selected.value = pdf;
      expect(description.value).toBe("Arquivo selecionado: laudo.pdf");

      selected.value = [pdf, png];
      expect(description.value).toBe("Arquivos selecionados: laudo.pdf, foto.png");

      selected.value = [];
      expect(description.value).toBeUndefined();
    });
  });
});

/** The error messages of the value */
function validate(props: UseFileFieldOptions, value: FileFieldValue) {
  const { rules } = useFileField(props, value);

  return rules.value.map((rule) => rule(value)).filter((result) => result !== true);
}
