import { createClient } from "@/lib/supabase/server";
import type {
  CreatePromotionInput,
  Promotion,
  PromotionStatus,
  UpdatePromotionInput,
} from "@/types/promotion";

type PromotionRow = {
  id: string;
  establishment_id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  terms_and_conditions: string | null;
  status: PromotionStatus;
  starts_at: string | null;
  ends_at: string | null;
  original_price: number | null;
  promotional_price: number | null;
  currency_code: string;
  discount_percentage: number | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};

const PROMOTION_SELECT = `
  id,
  establishment_id,
  title,
  slug,
  short_description,
  description,
  terms_and_conditions,
  status,
  starts_at,
  ends_at,
  original_price,
  promotional_price,
  currency_code,
  discount_percentage,
  is_featured,
  created_at,
  updated_at
`;

export async function findPromotionsByEstablishmentId(
  establishmentId: string,
): Promise<Promotion[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .select(PROMOTION_SELECT)
    .eq("establishment_id", establishmentId)
    .order("created_at", {
      ascending: false,
    })
    .overrideTypes<
      PromotionRow[],
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not load establishment promotions: ${error.message}`,
    );
  }

  return (data ?? []).map(mapPromotionRow);
}

export async function findPromotionById(
  promotionId: string,
): Promise<Promotion | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .select(PROMOTION_SELECT)
    .eq("id", promotionId)
    .maybeSingle()
    .overrideTypes<
      PromotionRow,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(`Could not load promotion: ${error.message}`);
  }

  return data ? mapPromotionRow(data) : null;
}

export async function createPromotion(
  input: CreatePromotionInput,
): Promise<Promotion> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .insert({
      establishment_id: input.establishmentId,
      title: input.title,
      slug: input.slug,
      short_description: input.shortDescription ?? null,
      description: input.description ?? null,
      terms_and_conditions: input.termsAndConditions ?? null,
      status: input.status ?? "draft",
      starts_at: input.startsAt ?? null,
      ends_at: input.endsAt ?? null,
      original_price: input.originalPrice ?? null,
      promotional_price: input.promotionalPrice ?? null,
      currency_code: input.currencyCode ?? "ARS",
      discount_percentage: input.discountPercentage ?? null,
      is_featured: input.isFeatured ?? false,
    })
    .select(PROMOTION_SELECT)
    .single()
    .overrideTypes<
      PromotionRow,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(`Could not create promotion: ${error.message}`);
  }

  return mapPromotionRow(data);
}

export async function updatePromotion(
  input: UpdatePromotionInput,
): Promise<Promotion> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .update({
      title: input.title,
      slug: input.slug,
      short_description: input.shortDescription ?? null,
      description: input.description ?? null,
      terms_and_conditions: input.termsAndConditions ?? null,
      status: input.status,
      starts_at: input.startsAt ?? null,
      ends_at: input.endsAt ?? null,
      original_price: input.originalPrice ?? null,
      promotional_price: input.promotionalPrice ?? null,
      currency_code: input.currencyCode,
      discount_percentage: input.discountPercentage ?? null,
      is_featured: input.isFeatured,
    })
    .eq("id", input.id)
    .select(PROMOTION_SELECT)
    .single()
    .overrideTypes<
      PromotionRow,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(`Could not update promotion: ${error.message}`);
  }

  return mapPromotionRow(data);
}

export async function updatePromotionStatus(
  promotionId: string,
  status: PromotionStatus,
): Promise<Promotion> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .update({
      status,
    })
    .eq("id", promotionId)
    .select(PROMOTION_SELECT)
    .single()
    .overrideTypes<
      PromotionRow,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not update promotion status: ${error.message}`,
    );
  }

  return mapPromotionRow(data);
}

export async function deletePromotion(
  promotionId: string,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("promotions")
    .delete()
    .eq("id", promotionId);

  if (error) {
    throw new Error(`Could not delete promotion: ${error.message}`);
  }
}

function mapPromotionRow(row: PromotionRow): Promotion {
  return {
    id: row.id,
    establishmentId: row.establishment_id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.short_description,
    description: row.description,
    termsAndConditions: row.terms_and_conditions,
    status: row.status,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    originalPrice:
      row.original_price !== null
        ? Number(row.original_price)
        : null,
    promotionalPrice:
      row.promotional_price !== null
        ? Number(row.promotional_price)
        : null,
    currencyCode: row.currency_code,
    discountPercentage:
      row.discount_percentage !== null
        ? Number(row.discount_percentage)
        : null,
    isFeatured: row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}