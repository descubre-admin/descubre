export const menuFilesBucket = "business-menu-files";
export const menuFileLimit = 4 * 1024 * 1024;
export const menuFileCount = 10;

export const menuFileExtensions: Readonly<Record<string, string>> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function validMenuFileSelection(files: File[]) {
  return files.length >= 1 && files.length <= menuFileCount
    && files.every((file) => file.size > 0 && Object.hasOwn(menuFileExtensions, file.type))
    && (!files.some((file) => file.type === "application/pdf") || files.length === 1);
}
