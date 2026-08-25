"use client";

/* eslint-disable @next/next/no-img-element */

import {
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  Images,
  ImageIcon,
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

  const pointerStartX = useRef<number | null>(null);
  const pointerCurrentX = useRef<number | null>(null);

  const orderedImages = [...images].sort(
    (firstImage, secondImage) =>
      Number(secondImage.isCover) -
      Number(firstImage.isCover),
  );

  const coverImage = orderedImages[0];

  const secondaryImages = orderedImages.slice(1, 5);

  const remainingImages =
    orderedImages.length -
    1 -
    secondaryImages.length;

  const selectedImage =
    selectedImageIndex !== null
      ? orderedImages[selectedImageIndex]
      : null;

  function getImageAlt(
    image: GalleryImage,
    position: number,
  ) {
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
        ? orderedImages.length - 1
        : currentIndex - 1;
    });
  }

  function showNextImage() {
    setSelectedImageIndex((currentIndex) => {
      if (currentIndex === null) {
        return null;
      }

      return currentIndex ===
        orderedImages.length - 1
        ? 0
        : currentIndex + 1;
    });
  }

  function resetPointerPosition() {
    pointerStartX.current = null;
    pointerCurrentX.current = null;
  }

  function safelySetPointerCapture(
    element: HTMLDivElement,
    pointerId: number,
  ) {
    try {
      element.setPointerCapture(pointerId);
    } catch {
      // El navegador puede haber cancelado el puntero antes de capturarlo.
    }
  }

  function safelyReleasePointerCapture(
    element: HTMLDivElement,
    pointerId: number,
  ) {
    try {
      if (element.hasPointerCapture(pointerId)) {
        element.releasePointerCapture(pointerId);
      }
    } catch {
      // En algunos navegadores/devtools el puntero puede liberarse entre
      // hasPointerCapture() y releasePointerCapture().
    }
  }

  function handlePointerDown(
    event: PointerEvent<HTMLDivElement>,
  ) {
    pointerStartX.current = event.clientX;
    pointerCurrentX.current = event.clientX;

    safelySetPointerCapture(
      event.currentTarget,
      event.pointerId,
    );
  }

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (pointerStartX.current === null) {
      return;
    }

    pointerCurrentX.current = event.clientX;
  }

  function handlePointerUp(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (
      pointerStartX.current === null ||
      pointerCurrentX.current === null
    ) {
      resetPointerPosition();
      return;
    }

    const horizontalMovement =
      pointerCurrentX.current -
      pointerStartX.current;

    const minimumSwipeDistance = 50;

    if (
      Math.abs(horizontalMovement) >=
      minimumSwipeDistance
    ) {
      if (horizontalMovement > 0) {
        showPreviousImage();
      } else {
        showNextImage();
      }
    }

    resetPointerPosition();

    safelyReleasePointerCapture(
      event.currentTarget,
      event.pointerId,
    );
  }

  function handlePointerCancel(
    event: PointerEvent<HTMLDivElement>,
  ) {
    resetPointerPosition();
    safelyReleasePointerCapture(
      event.currentTarget,
      event.pointerId,
    );
  }

  useEffect(() => {
    if (selectedImageIndex === null) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeGallery();
      }

      if (event.key === "ArrowLeft") {
        setSelectedImageIndex((currentIndex) => {
          if (currentIndex === null) return null;
          return currentIndex === 0
            ? orderedImages.length - 1
            : currentIndex - 1;
        });
      }

      if (event.key === "ArrowRight") {
        setSelectedImageIndex((currentIndex) => {
          if (currentIndex === null) return null;
          return currentIndex === orderedImages.length - 1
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

    return () => {
      document.body.style.overflow = "";

      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, [orderedImages.length, selectedImageIndex]);

  if (orderedImages.length === 0) {
    return (
      <div className="flex aspect-[16/9] items-center justify-center rounded-3xl bg-muted text-muted-foreground/70">
        <div className="flex flex-col items-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-white shadow-sm">
            <ImageIcon
              className="size-7"
              aria-hidden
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
      {orderedImages.length === 1 ? (
        <button
          type="button"
          onClick={() =>
            openGallery(coverImage.id)
          }
          className="block aspect-[16/9] w-full overflow-hidden rounded-[1.75rem] bg-muted"
          aria-label={`Abrir galería de ${establishmentName}`}
        >
          <img
            src={coverImage.publicUrl}
            alt={getImageAlt(coverImage, 1)}
            className="size-full object-cover transition duration-300 hover:scale-[1.02]"
          />
        </button>
      ) : (
        <section
          aria-label={`Galería de imágenes de ${establishmentName}`}
          className="relative overflow-hidden rounded-[1.75rem] bg-muted shadow-sm"
        >
          <div className="flex h-[390px] snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:h-[480px] lg:hidden">
            {orderedImages.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => openGallery(image.id)}
                className="h-full min-w-full snap-center overflow-hidden"
                aria-label={`Abrir imagen ${index + 1}`}
              >
                <img
                  src={image.publicUrl}
                  alt={getImageAlt(image, index + 1)}
                  className="size-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="hidden h-[520px] grid-cols-2 gap-2 lg:grid">
            <button
              type="button"
              onClick={() => openGallery(coverImage.id)}
              className="min-h-0 overflow-hidden"
              aria-label="Abrir imagen principal"
            >
              <img
                src={coverImage.publicUrl}
                alt={getImageAlt(coverImage, 1)}
                className="size-full object-cover transition duration-300 hover:scale-[1.02]"
              />
            </button>

            <div className="min-h-0 grid grid-cols-2 grid-rows-2 gap-2">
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
                    className="relative min-h-0 overflow-hidden bg-muted"
                    aria-label={`Abrir imagen ${index + 2}`}
                  >
                    <img
                      src={image.publicUrl}
                      alt={getImageAlt(
                        image,
                        index + 2,
                      )}
                      className="size-full object-cover transition duration-300 hover:scale-[1.03]"
                    />

                    {isLastVisibleImage &&
                      remainingImages > 0 && (
                        <div className="absolute inset-0 flex items-center justify-center bg-[#0D2B45]/55 text-white">
                          <span className="text-lg font-semibold">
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
                className="flex min-h-0 items-center justify-center bg-muted text-white/70"
              >
                <ImageIcon
                  className="size-6"
                  aria-hidden
                />
              </div>
            ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              openGallery(coverImage.id)
            }
            className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-xl bg-card/95 px-4 py-2.5 text-sm font-bold text-foreground shadow-lg backdrop-blur transition hover:bg-card hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            aria-label={`Ver todas las fotos de ${establishmentName}`}
          >
            <Images
              className="size-4"
              aria-hidden
            />

            Ver {orderedImages.length}{" "}
            {orderedImages.length === 1
              ? "foto"
              : "fotos"}
          </button>
        </section>
      )}

      {selectedImage &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Galería de ${establishmentName}`}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0D2B45]/95 px-4 py-6"
            onClick={closeGallery}
          >
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              closeGallery();
            }}
            className="absolute right-4 top-4 z-20 flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-card/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Cerrar galería"
          >
            <X
              className="size-6"
              aria-hidden
            />
          </button>

          {orderedImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPreviousImage();
                }}
                className="absolute left-3 z-20 flex size-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-card/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-6"
                aria-label="Ver imagen anterior"
              >
                <ChevronLeft
                  className="size-7"
                  aria-hidden
                />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNextImage();
                }}
                className="absolute right-3 z-20 flex size-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-card/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-6"
                aria-label="Ver imagen siguiente"
              >
                <ChevronRight
                  className="size-7"
                  aria-hidden
                />
              </button>
            </>
          )}

          <div
            className="flex max-h-full max-w-6xl touch-pan-y select-none flex-col items-center"
            onClick={(event) =>
              event.stopPropagation()
            }
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerCancel}
          >
            <img
              src={selectedImage.publicUrl}
              alt={getImageAlt(
                selectedImage,
                selectedImageIndex! + 1,
              )}
              draggable={false}
              className="max-h-[82vh] max-w-full object-contain"
            />

            <p className="mt-4 text-sm font-medium text-white">
              {selectedImageIndex! + 1} de{" "}
              {orderedImages.length}
            </p>
          </div>
          </div>,
          document.body,
        )}
    </>
  );
}