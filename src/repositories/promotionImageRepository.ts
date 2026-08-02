import { createClient } from "@/lib/supabase/server";

export const PROMOTION_IMAGE_BUCKET =
  "promotion-images";

type PromotionImageRow = {
  id: string;
  promotion_id: string;
  storage_path: string;
  alt_text: string | null;
};

export async function getPromotionImage(
  promotionId: string,
): Promise<PromotionImageRow | null> {
  const supabase =
    await createClient();

  const { data, error } =
    await supabase
      .from("promotion_images")
      .select(`
        id,
        promotion_id,
        storage_path,
        alt_text
      `)
      .eq(
        "promotion_id",
        promotionId,
      )
      .maybeSingle<PromotionImageRow>();

  if (error) {
    throw new Error(
      `Could not load promotion image: ${error.message}`,
    );
  }

  return data;
}

export async function savePromotionImage(
  promotionId: string,
  storagePath: string,
  altText: string | null,
): Promise<void> {
  const supabase =
    await createClient();

  const { error } =
    await supabase
      .from("promotion_images")
      .upsert(
        {
          promotion_id:
            promotionId,
          storage_path:
            storagePath,
          alt_text: altText,
        },
        {
          onConflict:
            "promotion_id",
        },
      );

  if (error) {
    throw new Error(
      `Could not save promotion image: ${error.message}`,
    );
  }
}

export async function deletePromotionImageRecord(
  promotionId: string,
): Promise<void> {
  const supabase =
    await createClient();

  const { error } =
    await supabase
      .from("promotion_images")
      .delete()
      .eq(
        "promotion_id",
        promotionId,
      );

  if (error) {
    throw new Error(
      `Could not delete promotion image: ${error.message}`,
    );
  }
}

export async function uploadPromotionImageFile(
  storagePath: string,
  image: File,
): Promise<void> {
  const supabase =
    await createClient();

  const { error } =
    await supabase.storage
      .from(
        PROMOTION_IMAGE_BUCKET,
      )
      .upload(
        storagePath,
        image,
        {
          cacheControl:
            "3600",
          upsert: true,
        },
      );

  if (error) {
    throw new Error(
      `Could not upload promotion image: ${error.message}`,
    );
  }
}

export async function removePromotionImageFile(
  storagePath: string,
): Promise<void> {
  const supabase =
    await createClient();

  const { error } =
    await supabase.storage
      .from(
        PROMOTION_IMAGE_BUCKET,
      )
      .remove([
        storagePath,
      ]);

  if (error) {
    throw new Error(
      `Could not remove promotion image: ${error.message}`,
    );
  }
}

export async function getPromotionImagePublicUrl(
  storagePath: string,
): Promise<string> {
  const supabase =
    await createClient();

  const { data, error } =
    await supabase.storage
      .from(
        PROMOTION_IMAGE_BUCKET,
      )
      .createSignedUrl(
        storagePath,
        60 * 60,
      );

  if (error || !data) {
    throw new Error(
      `Could not create promotion image URL: ${error?.message ?? "unknown error"}`,
    );
  }

  return data.signedUrl;
}