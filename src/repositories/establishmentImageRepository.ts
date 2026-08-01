import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import { createClient } from "@/lib/supabase/server";
import type { EstablishmentImage } from "@/types/establishmentImage";

type EstablishmentImageRow = {
  id: string;
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
};

export type CurrentEstablishmentImage = {
  id: string;
  storagePath: string;
  displayOrder: number;
  isCover: boolean;
};

export type CreateEstablishmentImageInput = {
  establishmentId: string;
  storagePath: string;
  altText: string | null;
  displayOrder: number;
  isCover: boolean;
};

function mapEstablishmentImageRow(
  row: EstablishmentImageRow,
  publicUrl: string,
): EstablishmentImage {
  return {
    id: row.id,
    establishmentId: row.establishment_id,
    storagePath: row.storage_path,
    publicUrl,
    altText: row.alt_text,
    displayOrder: row.display_order,
    isCover: row.is_cover,
  };
}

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

  return (data ?? []).map((row) => {
    const { data: publicUrlData } = supabase.storage
      .from(ESTABLISHMENT_IMAGE_BUCKET)
      .getPublicUrl(row.storage_path);

    return mapEstablishmentImageRow(
      row,
      publicUrlData.publicUrl,
    );
  });
}

export async function findCurrentEstablishmentImages(
  establishmentId: string,
): Promise<CurrentEstablishmentImage[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishment_images")
    .select(`
      id,
      storage_path,
      display_order,
      is_cover
    `)
    .eq("establishment_id", establishmentId)
    .order("display_order", {
      ascending: true,
    })
    .returns<
      {
        id: string;
        storage_path: string;
        display_order: number;
        is_cover: boolean;
      }[]
    >();

  if (error) {
    throw new Error(
      `Could not verify current establishment images: ${error.message}`,
    );
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    storagePath: row.storage_path,
    displayOrder: row.display_order,
    isCover: row.is_cover,
  }));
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
      `Could not upload establishment image file: ${error.message}`,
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
      establishment_id: input.establishmentId,
      storage_path: input.storagePath,
      alt_text: input.altText,
      display_order: input.displayOrder,
      is_cover: input.isCover,
    });

  if (error) {
    throw new Error(
      `Could not create establishment image record: ${error.message}`,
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

export async function removeEstablishmentImage(
  imageId: string,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("establishment_images")
    .delete()
    .eq("id", imageId);

  if (error) {
    throw new Error(
      `Could not remove establishment image record: ${error.message}`,
    );
  }
}