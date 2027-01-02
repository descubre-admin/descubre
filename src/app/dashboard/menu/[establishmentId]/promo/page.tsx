import Link from "next/link";
import { notFound } from "next/navigation";

import { QuickPromotionForm } from "@/components/menu/QuickPromotionForm";
import { menuFilesBucket } from "@/lib/businessMenuFiles";
import { menuDashboardPath } from "@/lib/businessMenus";
import { canManageEstablishment } from "@/lib/establishmentAccess";
import { createAdminClient } from "@/lib/supabase/admin";
import { findBusinessMenuItems } from "@/repositories/businessMenuRepository";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";

export default async function QuickPromotionPage({ params, searchParams }: {
  params: Promise<{ establishmentId: string }>;
  searchParams: Promise<{ carta?: string | string[] }>;
}) {
  const { establishmentId } = await params;
  const { carta } = await searchParams;
  if (!(await canManageEstablishment(establishmentId))) notFound();
  const menus = (await findBusinessMenus(establishmentId)).filter(({ content }) => content !== "empty");
  const menu = menus.find(({ id }) => id === (carta ?? establishmentId));
  if (!menu) notFound();
  const dishes = menu.content === "items" ? await findBusinessMenuItems(establishmentId, menu.id) : [];

  const { data: file } = menu.content === "file" ? await createAdminClient().from("business_menu_files")
    .select("paths,base_pdf_path,pdf_prices").eq("menu_id", menu.id)
    .maybeSingle<{ paths: string[]; base_pdf_path: string | null; pdf_prices: Record<string, string> }>() : { data: null };
  // El PDF con precios editados es una imagen: los platos se leen del original.
  const pdfPath = file?.base_pdf_path ?? file?.paths.find((path) => path.endsWith(".pdf"));
  const pdf = file && pdfPath ? {
    url: createAdminClient().storage.from(menuFilesBucket).getPublicUrl(pdfPath).data.publicUrl,
    prices: file.pdf_prices,
  } : undefined;

  return <main className="mx-auto max-w-2xl p-4 pb-16 sm:p-8">
    <Link href={menuDashboardPath(establishmentId, menu.id)} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Volver al menú</Link>
    <h1 className="mt-3 text-3xl font-black">Crear promo</h1>
    <p className="mb-6 mt-2 text-muted-foreground">Aparece arriba de tu carta{menus.length > 1 ? ` ${menu.name}` : ""} y en la página de promociones.</p>
    <QuickPromotionForm establishmentId={establishmentId} menuId={menu.id} pdf={pdf}
      menus={menus.map(({ id, name }) => ({ id, name }))}
      dishes={dishes.map(({ id, name, category, price, imageUrl }) => ({ id, name, category, price, imageUrl }))} />
  </main>;
}
