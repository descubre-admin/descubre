import { createClient } from "@/lib/supabase/server";

import type { EstablishmentImage } from "@/types/establishmentImage";
import {
  ESTABLISHMENT_IMAGE_BUCKET,
} from "@/constants/establishmentImages";

type EstablishmentImageRow = {
  id: string;
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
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
      publicUrl:
        publicUrlData.publicUrl,
      altText: image.alt_text,
      displayOrder:
        image.display_order,
      isCover: image.is_cover,
    };
  });
}