"use server";

import { revalidatePath, updateTag } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { deleteStorageFiles } from "@/lib/supabase/storage";
import {
  deleteEstablishment,
  getDeletionManifest,
} from "@/services/establishmentService";
import {
  ESTABLISHMENT_IMAGE_BUCKET,
} from "@/constants/establishmentImages";

import {
  PROMOTION_IMAGE_BUCKET,
} from "@/constants/promotionImages";

export type DeleteEstablishmentResult =
  | {
      success: true;
    }
  | {
      success: false;
      message: string;
    };

export async function deleteEstablishmentAction(
  establishmentId: string,
  confirmationName: string,
): Promise<DeleteEstablishmentResult> {
  try {
    const manifest =
      await getDeletionManifest(
        establishmentId,
      );

    const supabase =
      await createClient();

    await deleteStorageFiles({
      supabase,
      bucket:
        ESTABLISHMENT_IMAGE_BUCKET,
      paths:
        manifest.establishmentImagePaths,
    });

    await deleteStorageFiles({
      supabase,
      bucket:
        PROMOTION_IMAGE_BUCKET,
      paths:
        manifest.promotionImagePaths,
    });

    await deleteEstablishment(
      establishmentId,
      confirmationName,
    );

    revalidatePath(
      "/dashboard",
    );
    updateTag("public-content");

    return {
      success: true,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "No pudimos eliminar el establecimiento.",
    };
  }
}