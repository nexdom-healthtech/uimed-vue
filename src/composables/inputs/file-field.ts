import { createRequiredRule } from "@/composables/inputs/fields.ts";
import type { FileFieldValue, FileRule } from "@/composables/inputs/types.ts";
import { isFileAccepted } from "@/utils/file-type.ts";
import { computed, toValue, type MaybeRefOrGetter } from "vue";

export type UseFileFieldOptions = {
  accept?: string;
  required?: boolean;
};

/**
 * Validates the selected files and describes them to assistive technologies.
 */
export function useFileField(
  props: UseFileFieldOptions,
  selected: MaybeRefOrGetter<FileFieldValue>,
) {
  const rules = computed<Array<FileRule>>(() => [
    createRequiredRule<FileFieldValue>(props.required, (value) => toFiles(value).length > 0),
    (value) => validateType(toFiles(value), props.accept),
  ]);

  /**
   * Full names of the selected files. The chips shorten the long ones, and the native input
   * doesn't know the files set by the app.
   */
  const description = computed(() => {
    const files = toFiles(toValue(selected));
    if (files.length === 0) return undefined;

    return `${files.length === 1 ? "Arquivo selecionado" : "Arquivos selecionados"}: ${getNames(files)}`;
  });

  return { rules, description };
}

function validateType(files: File[], accept = "") {
  const refused = files.filter((file) => !isFileAccepted(file, accept));

  return refused.length === 0 || `Tipo de arquivo não permitido: ${getNames(refused)}`;
}

function toFiles(value: FileFieldValue): File[] {
  return [value ?? []].flat();
}

function getNames(files: File[]): string {
  return files.map((file) => file.name).join(", ");
}
