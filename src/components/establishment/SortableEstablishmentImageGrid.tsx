"use client";

/* eslint-disable @next/next/no-img-element */

import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  LoaderCircle,
  Star,
  Trash2,
} from "lucide-react";
import {
  type FormEvent,
  useState,
  useTransition,
} from "react";

import {
  deleteEstablishmentImage,
  setCoverImage,
} from "@/actions/establishmentImageActions";
import { reorderEstablishmentImages } from "@/actions/reorderEstablishmentImages";
import type { EstablishmentImage } from "@/types/establishmentImage";

type SortableEstablishmentImageGridProps = {
  establishmentId: string;
  establishmentName: string;
  initialImages: EstablishmentImage[];
};

type SortableImageCardProps = {
  establishmentId: string;
  establishmentName: string;
  image: EstablishmentImage;
  disabled: boolean;
};

export function SortableEstablishmentImageGrid({
  establishmentId,
  establishmentName,
  initialImages,
}: SortableEstablishmentImageGridProps) {
  const [images, setImages] =
    useState(initialImages);

  const [error, setError] =
    useState<string | null>(null);

  const [isPending, startTransition] =
    useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter:
        sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(
    event: DragEndEvent,
  ) {
    const { active, over } = event;

    if (
      !over ||
      active.id === over.id ||
      isPending
    ) {
      return;
    }

    const oldIndex = images.findIndex(
      (image) => image.id === active.id,
    );

    const newIndex = images.findIndex(
      (image) => image.id === over.id,
    );

    if (
      oldIndex === -1 ||
      newIndex === -1
    ) {
      return;
    }

    const previousImages = images;

    const reorderedImages = arrayMove(
      images,
      oldIndex,
      newIndex,
    ).map((image, index) => ({
      ...image,
      displayOrder: index,
    }));

    setImages(reorderedImages);
    setError(null);

    startTransition(async () => {
      try {
        await reorderEstablishmentImages({
          establishmentId,
          imageIds: reorderedImages.map(
            (image) => image.id,
          ),
        });
      } catch (reorderError) {
        console.error(
          "Could not save image order:",
          reorderError,
        );

        setImages(previousImages);

        setError(
          "No pudimos guardar el nuevo orden. Las imágenes volvieron a su posición anterior.",
        );
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 rounded-xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">
            Orden de la galería
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Arrastrá las fotos para cambiar su orden.
            La portada se elige de forma independiente.
          </p>
        </div>

        {isPending && (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin"
            />

            Guardando orden...
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={images.map(
            (image) => image.id,
          )}
          strategy={rectSortingStrategy}
        >
          <div className="grid gap-6 sm:grid-cols-2">
            {images.map((image) => (
              <SortableImageCard
                key={image.id}
                establishmentId={
                  establishmentId
                }
                establishmentName={
                  establishmentName
                }
                image={image}
                disabled={isPending}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableImageCard({
  establishmentId,
  establishmentName,
  image,
  disabled,
}: SortableImageCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: image.id,
    disabled,
  });

  const style = {
    transform:
      CSS.Transform.toString(transform),
    transition,
  };

  function handleDeleteSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    const confirmationMessage =
      image.isCover
        ? "Esta imagen es la portada. Si la eliminás, la siguiente foto pasará a ser la portada automáticamente. ¿Querés continuar?"
        : "¿Seguro que querés eliminar esta imagen? Esta acción no se puede deshacer.";

    const shouldDelete =
      window.confirm(
        confirmationMessage,
      );

    if (!shouldDelete) {
      event.preventDefault();
    }
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow ${
        isDragging
          ? "z-10 opacity-80 shadow-xl"
          : ""
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={image.publicUrl}
          alt={
            image.altText ??
            `Imagen de ${establishmentName}`
          }
          className="size-full object-cover"
        />

        <button
          type="button"
          disabled={disabled}
          aria-label="Arrastrar para cambiar el orden"
          className="absolute right-3 top-3 inline-flex size-10 cursor-grab items-center justify-center rounded-full bg-card/95 text-foreground shadow-md transition hover:bg-card active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
          {...attributes}
          {...listeners}
        >
          <GripVertical
            aria-hidden="true"
            className="size-5"
          />
        </button>

        {image.isCover && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D2B45] px-3 py-1.5 text-xs font-semibold text-white shadow">
            <Star className="size-3.5 fill-current" />
            Portada
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="min-h-10 text-sm text-muted-foreground">
          {image.altText ||
            "Sin descripción"}
        </p>

        <p className="mt-2 text-xs font-medium text-muted-foreground">
          Posición {image.displayOrder + 1}
        </p>

        <div className="mt-4 space-y-2">
          {!image.isCover && (
            <form action={setCoverImage}>
              <input type="hidden" name="establishmentId" value={establishmentId} />
              <input type="hidden" name="imageId" value={image.id} />
              <button
                type="submit"
                disabled={disabled}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-primary/30 px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Star className="size-4" />
                Elegir como portada
              </button>
            </form>
          )}

          <form
            action={deleteEstablishmentImage}
            onSubmit={handleDeleteSubmit}
            className="w-full"
          >
            <input
              type="hidden"
              name="establishmentId"
              value={establishmentId}
            />

            <input
              type="hidden"
              name="imageId"
              value={image.id}
            />

            <button
              type="submit"
              disabled={disabled}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="size-4" />
              Eliminar
            </button>
          </form>
        </div>
      </div>
    </article>
  );
}