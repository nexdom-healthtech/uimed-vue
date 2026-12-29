import { isFileAccepted } from "@/utils/file-type.ts";

const pdf = new File(["a"], "Laudo.PDF", { type: "application/pdf" });
const png = new File(["a"], "foto.png", { type: "image/png" });
const unknown = new File(["a"], "dados");

describe("isFileAccepted", () => {
  it.each([
    [".pdf", pdf, true],
    [".PDF", pdf, true],
    [".pdf", png, false],
    [".pdf", new File(["a"], "laudo.pdf.exe"), false],
    ["application/pdf", pdf, true],
    ["Application/PDF", pdf, true],
    ["application/pdf", png, false],
    ["application/pdf", new File(["a"], "a", { type: "application/pdfx" }), false],
    ["image/*", png, true],
    ["IMAGE/*", png, true],
    ["image/*", pdf, false],
    ["image/*", new File(["a"], "a", { type: "imagens/png" }), false],
    ["image/*", unknown, false],
    ["*/*", unknown, true],
    [".xlsx, image/*", png, true],
    [" .xlsx , .pdf ", pdf, true],
    [".xlsx,.csv", pdf, false],
    [".pdf,", png, false],
    ["", pdf, true],
    [" , ", pdf, true],
  ])("should check accept=%j against %o", (accept, file, expected) => {
    expect(isFileAccepted(file, accept)).toBe(expected);
  });
});
