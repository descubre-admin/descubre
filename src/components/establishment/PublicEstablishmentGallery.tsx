"use client";

/* eslint-disable @next/next/no-img-element */

import {
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Images,
  X,
} from "lucide-react";

type GalleryImage = {
  id: string;
  publicUrl: string;
  altText: string | null;
  isCover: boolean;
};

type PublicEstablishmentGalleryProps = {
  establishmentName: string;
  images: GalleryImage[];
};

export function PublicEstablishmentGallery({
  establishmentName,
  images,
}: PublicEstablishmentGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] =
    useState<number | null>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const orderedImages = [...images].sort(
    (firstImage, secondImage) =>
      Number(secondImage.isCover) -
      Number(firstImage.isCover),
  );

  const imageCount = orderedImages.length;
  const coverImage = orderedImages[0];
  const secondaryImages = orderedImages.slice(1, 5);

  const remainingImages =
    imageCount - 1 - secondaryImages.length;

  const selectedImage =
    selectedImageIndex !== null
      ? orderedImages[selectedImageIndex]
      : null;

  function getImageAlt(
    image: GalleryImage,
    position: number,
  ): string {
    return (
      image.altText ??
      `${establishmentName} - imagen ${position}`
    );
  }

  function openGallery(imageId: string) {
    const imageIndex = orderedImages.findIndex(
      (image) => image.id === imageId,
    );

    if (imageIndex >= 0) {
      setSelectedImageIndex(imageIndex);
    }
  }

  function closeGallery() {
    setSelectedImageIndex(null);
  }

  function showPreviousImage() {
    setSelectedImageIndex((currentIndex) => {
      if (currentIndex === null) {
        return null;
      }

      return currentIndex === 0
        ? imageCount - 1
        : currentIndex - 1;
    });
  }

  function showNextImage() {
    setSelectedImageIndex((currentIndex) => {
      if (currentIndex === null) {
        return null;
      }

      return currentIndex === imageCount - 1
        ? 0
        : currentIndex + 1;
    });
  }

  useEffect(() => {
    if (selectedImageIndex === null) {
      return;
    }

    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedImageIndex(null);
        return;
      }

      if (event.key === "ArrowLeft") {
        setSelectedImageIndex((currentIndex) => {
          if (currentIndex === null) {
            return null;
          }

          return currentIndex === 0
            ? imageCount - 1
            : currentIndex - 1;
        });
      }

      if (event.key === "ArrowRight") {
        setSelectedImageIndex((currentIndex) => {
          if (currentIndex === null) {
            return null;
          }

          return currentIndex === imageCount - 1
            ? 0
            : currentIndex + 1;
        });
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );

      previousActiveElement?.focus();
    };
  }, [selectedImageIndex, imageCount]);

  if (imageCount === 0) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-3xl border border-slate-200 bg-slate-100 text-slate-400">
        <div className="flex flex-col items-center px-6 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-white shadow-sm">
            <ImageIcon
              className="size-7"
              aria-hidden="true"
            />
          </div>

          <p className="mt-4 text-sm font-medium">
            Sin imágenes disponibles
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      {imageCount === 1 ? (
        <button
          type="button"
          onClick={() =>
            openGallery(coverImage.id)
          }
          className="group relative block aspect-[16/9] w-full overflow-hidden rounded-3xl bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-4"
          aria-label={`Ampliar imagen de ${establishmentName}`}
        >
          <img
            src={coverImage.publicUrl}
            alt={getImageAlt(coverImage, 1)}
            loading="eager"
            decoding="async"
            className="size-full object-cover transition duration-500 group-hover:scale-[1.02]"
          />

          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent"
            aria-hidden="true"
          />

          <span className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-xl bg-white/95 px-4 py-2.5 text-sm font-bold text-slate-800 shadow-lg backdrop-blur">
            <Images
              className="size-4"
              aria-hidden="true"
            />

            Ampliar foto
          </span>
        </button>
      ) : (
        <section
          aria-label={`Galería de imágenes de ${establishmentName}`}
          className="relative grid h-[300px] gap-1.5 overflow-hidden rounded-3xl bg-slate-100 shadow-sm sm:h-[430px] sm:gap-2 lg:h-[520px] lg:grid-cols-2"
        >
          <button
            type="button"
            onClick={() =>
              openGallery(coverImage.id)
            }
            className="group min-h-0 overflow-hidden focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
            aria-label="Ampliar imagen principal"
          >
            <img
              src={coverImage.publicUrl}
              alt={getImageAlt(coverImage, 1)}
              loading="eager"
              decoding="async"
              className="size-full object-cover transition duration-500 group-hover:scale-[1.025]"
            />
          </button>

          <div className="hidden min-h-0 grid-cols-2 grid-rows-2 gap-2 lg:grid">
            {secondaryImages.map(
              (image, index) => {
                const isLastVisibleImage =
                  index ===
                  secondaryImages.length - 1;

                return (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() =>
                      openGallery(image.id)
                    }
                    className="group relative min-h-0 overflow-hidden bg-slate-100 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                    aria-label={`Ampliar imagen ${index + 2}`}
                  >
                    <img
                      src={image.publicUrl}
                      alt={getImageAlt(
                        image,
                        index + 2,
                      )}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />

                    {isLastVisibleImage &&
                      remainingImages > 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 text-white backdrop-blur-[1px]">
                          <span className="text-lg font-bold">
                            +{remainingImages} fotos
                          </span>
                        </div>
                      )}
                  </button>
                );
              },
            )}

            {Array.from({
              length:
                4 - secondaryImages.length,
            }).map((_, index) => (
              <div
                key={`empty-gallery-space-${index}`}
                className="flex min-h-0 items-center justify-center bg-slate-100 text-slate-300"
                aria-hidden="true"
              >
                <ImageIcon className="size-6" />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              openGallery(coverImage.id)
            }
            className="absolute bottom-4 right-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/95 px-4 py-2.5 text-sm font-bold text-slate-800 shadow-lg backdrop-blur transition hover:bg-white hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
            aria-label={`Ver todas las fotos de ${establishmentName}`}
          >
            <Images
              className="size-4"
              aria-hidden="true"
            />

            Ver {imageCount}{" "}
            {imageCount === 1
              ? "foto"
              : "fotos"}
          </button>
        </section>
      )}

      {selectedImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galería de ${establishmentName}`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeGallery();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 px-3 py-5 backdrop-blur-sm sm:px-6"
        >
          <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
            <p className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
              {selectedImageIndex! + 1} de{" "}
              {imageCount}
            </p>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeGallery}
              className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              aria-label="Cerrar galería"
            >
              <X
                className="size-6"
                aria-hidden="true"
              />
            </button>
          </div>

          {imageCount > 1 && (
            <>
              <button
                type="button"
                onClick={showPreviousImage}
                className="absolute bottom-5 left-4 z-10 flex size-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:bottom-auto sm:left-6"
                aria-label="Ver imagen anterior"
              >
                <ChevronLeft
                  className="size-7"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={showNextImage}
                className="absolute bottom-5 right-4 z-10 flex size-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:bottom-auto sm:right-6"
                aria-label="Ver imagen siguiente"
              >
                <ChevronRight
                  className="size-7"
                  aria-hidden="true"
                />
              </button>
            </>
          )}

          <div className="flex max-h-full max-w-6xl items-center justify-center pb-16 pt-16 sm:px-16 sm:py-12">
            <img
              src={selectedImage.publicUrl}
              alt={getImageAlt(
                selectedImage,
                selectedImageIndex! + 1,
              )}
              decoding="async"
              className="max-h-[78vh] max-w-full rounded-lg object-contain shadow-2xl sm:max-h-[84vh]"
            />
          </div>
        </div>
      )}
    </>
  );
}