import { getActiveLocalities } from "@/services/localityService";
import { createClient } from "@/lib/supabase/server";

import { HeaderClient } from "@/components/layout/HeaderClient";

export async function Header() {
  const supabase = await createClient();

  const [{ data: { user } }, localities] = await Promise.all([
    supabase.auth.getUser(), getActiveLocalities().catch(() => []),
  ]);

  return <HeaderClient isAuthenticated={Boolean(user)} localities={localities} />;
}
