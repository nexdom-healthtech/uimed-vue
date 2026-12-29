/**
 * Whether the file's type is one of `accept`'s, which follows the native attribute: a
 * comma-separated list of extensions (`.pdf`), MIME types (`application/pdf`) and groups of them
 * (`image/*`), in uppercase or lowercase. A list without any type accepts every file.
 *
 * The browser's file picker already filters by `accept`, but the user can turn its filter off, and
 * the files dropped or pasted don't go through it.
 */
export function isFileAccepted(file: File, accept: string): boolean {
  const types = accept
    .split(",")
    .map((type) => type.trim().toLowerCase())
    .filter(Boolean);
  if (types.length === 0) return true;

  const name = file.name.toLowerCase();
  const mimeType = file.type.toLowerCase();

  return types.some((type) => {
    if (type.startsWith(".")) return name.endsWith(type);
    if (type === "*/*") return true;
    if (type.endsWith("/*")) return mimeType.startsWith(type.slice(0, -1));

    return mimeType === type;
  });
}
