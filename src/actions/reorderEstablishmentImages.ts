"use server";

import { revalidatePath, updateTag } from "next/cache";

import { createClient } from "@/lib/supabase/server";

type ReorderEstablishmentImagesInput = {
  establishmentId: string;
  imageIds: string[];
};

export async function reorderEstablishmentImages({
  establishmentId,
  imageIds,
}: ReorderEstablishmentImagesInput) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error(
      "Authentication required.",
    );
  }

  const { error } = await supabase.rpc(
    "reorder_establishment_images",
    {
      target_establishment_id:
        establishmentId,
      ordered_image_ids: imageIds,
    },
  );

  if (error) {
    console.error(
      "Could not reorder establishment images:",
      error,
    );

    throw new Error(
      "No pudimos actualizar el orden de las imágenes.",
    );
  }

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  revalidatePath(
    `/dashboard/establishments/${establishmentId}/photos`,
  );

  updateTag("public-content");
}