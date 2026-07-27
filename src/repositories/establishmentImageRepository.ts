import { createClient } from "@/lib/supabase/server";

import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import type { EstablishmentImage } from "@/types/establishmentImage";

type EstablishmentImageRow = {
  id: string;
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
};

type CurrentEstablishmentImageRow = {
  id: string;
  is_cover: boolean;
};

type CreateEstablishmentImageInput = {
  establishmentId: string;
  storagePath: string;
  altText: string | null;
  displayOrder: number;
  isCover: boolean;
};

export async function findEstablishmentImages(
  establishmentId: string,
): Promise<EstablishmentImage[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishment_images")
    .select(`
      id,
      establishment_id,
      storage_path,
      alt_text,
      display_order,
      is_cover
    `)
    .eq("establishment_id", establishmentId)
    .order("is_cover", {
      ascending: false,
    })
    .order("display_order", {
      ascending: true,
    })
    .returns<EstablishmentImageRow[]>();

  if (error) {
    throw new Error(
      `Could not load establishment images: ${error.message}`,
    );
  }

  return (data ?? []).map((image) => {
    const { data: publicUrlData } =
      supabase.storage
        .from(ESTABLISHMENT_IMAGE_BUCKET)
        .getPublicUrl(image.storage_path);

    return {
      id: image.id,
      establishmentId:
        image.establishment_id,
      storagePath: image.storage_path,
      publicUrl: publicUrlData.publicUrl,
      altText: image.alt_text,
      displayOrder: image.display_order,
      isCover: image.is_cover,
    };
  });
}

export async function findCurrentEstablishmentImages(
  establishmentId: string,
): Promise<CurrentEstablishmentImageRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishment_images")
    .select("id, is_cover")
    .eq("establishment_id", establishmentId)
    .returns<CurrentEstablishmentImageRow[]>();

  if (error) {
    throw new Error(
      `Could not verify current establishment images: ${error.message}`,
    );
  }

  return data ?? [];
}

export async function uploadEstablishmentImageFile(
  storagePath: string,
  image: File,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage
    .from(ESTABLISHMENT_IMAGE_BUCKET)
    .upload(storagePath, image, {
      contentType: image.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(
      `Could not upload establishment image: ${error.message}`,
    );
  }
}

export async function createEstablishmentImage(
  input: CreateEstablishmentImageInput,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("establishment_images")
    .insert({
      establishment_id:
        input.establishmentId,
      storage_path: input.storagePath,
      alt_text: input.altText,
      display_order: input.displayOrder,
      is_cover: input.isCover,
    });

  if (error) {
    throw new Error(
      `Could not create establishment image: ${error.message}`,
    );
  }
}

export async function removeEstablishmentImageFile(
  storagePath: string,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage
    .from(ESTABLISHMENT_IMAGE_BUCKET)
    .remove([storagePath]);

  if (error) {
    throw new Error(
      `Could not remove establishment image file: ${error.message}`,
    );
  }
}