export const CATALOG_IMAGE_MAX_DIMENSION = 1200;
export const CATALOG_IMAGE_WEBP_QUALITY = 0.82;

export type CatalogImageOptimizationResult = {
  file: File;
  originalBytes: number;
  optimizedBytes: number;
  width: number;
  height: number;
};

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("No pudimos leer la imagen seleccionada."));
    };
    image.src = objectUrl;
  });
}

function canvasToWebp(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error("No pudimos optimizar la imagen.")),
      "image/webp",
      CATALOG_IMAGE_WEBP_QUALITY,
    );
  });
}

export async function optimizeCatalogImage(file: File): Promise<CatalogImageOptimizationResult> {
  if (!file.type.startsWith("image/")) {
    throw new Error("El archivo seleccionado no es una imagen.");
  }

  const image = await loadImage(file);
  const scale = Math.min(1, CATALOG_IMAGE_MAX_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Tu navegador no pudo procesar la imagen.");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  const blob = await canvasToWebp(canvas);
  const baseName = file.name.replace(/\.[^.]+$/, "") || "producto";
  const optimized = new File([blob], `${baseName}.webp`, {
    type: "image/webp",
    lastModified: Date.now(),
  });

  return {
    file: optimized,
    originalBytes: file.size,
    optimizedBytes: optimized.size,
    width,
    height,
  };
}
