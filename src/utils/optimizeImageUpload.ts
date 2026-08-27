export const IMAGE_UPLOAD_MAX_DIMENSION = 1600;
export const IMAGE_UPLOAD_WEBP_QUALITY = 0.82;

type OptimizeImageOptions = {
  maxDimension?: number;
  quality?: number;
};

export async function optimizeImageUpload(
  file: File,
  options: OptimizeImageOptions = {},
): Promise<File> {
  if (typeof window === "undefined" || typeof createImageBitmap === "undefined") {
    return file;
  }

  const maxDimension = options.maxDimension ?? IMAGE_UPLOAD_MAX_DIMENSION;
  const quality = options.quality ?? IMAGE_UPLOAD_WEBP_QUALITY;
  const bitmap = await createImageBitmap(file);

  try {
    const scale = Math.min(
      1,
      maxDimension / Math.max(bitmap.width, bitmap.height),
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context) return file;

    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", quality);
    });

    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    bitmap.close();
  }
}

export async function optimizeImageUploads(files: File[]): Promise<File[]> {
  return Promise.all(
    files.map(async (file) => {
      try {
        return await optimizeImageUpload(file);
      } catch (error) {
        console.error("No se pudo optimizar una imagen:", error);
        return file;
      }
    }),
  );
}
