import { createClient } from "@/lib/supabase/server";

import type {
  EstablishmentStatus,
  ManagedEstablishment,
} from "@/types/managedEstablishment";

type MembershipRow = {
  role: "owner" | "manager";
  establishments: {
    id: string;
    name: string;
    slug: string;
    status: EstablishmentStatus;
    updated_at: string;
    cities: {
      name: string;
    };
    categories: {
      name: string;
    };
  };
};

export async function findEstablishmentsByUserId(
  userId: string,
): Promise<ManagedEstablishment[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishment_members")
    .select(`
      role,
      establishments!inner (
        id,
        name,
        slug,
        status,
        updated_at,
        cities!inner (
          name
        ),
        categories!inner (
          name
        )
      )
    `)
    .eq("user_id", userId)
    .order("created_at", {
      ascending: false,
    })
    .returns<MembershipRow[]>();

  if (error) {
    throw new Error(
      `Could not load managed establishments: ${error.message}`,
    );
  }

  return (data ?? []).map((membership) => ({
    id: membership.establishments.id,
    name: membership.establishments.name,
    slug: membership.establishments.slug,
    status: membership.establishments.status,
    categoryName:
      membership.establishments.categories.name,
    cityName: membership.establishments.cities.name,
    memberRole: membership.role,
    updatedAt: membership.establishments.updated_at,
  }));
}