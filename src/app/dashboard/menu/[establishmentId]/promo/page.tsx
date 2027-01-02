import Link from "next/link";
import { notFound } from "next/navigation";

import { QuickPromotionForm } from "@/components/menu/QuickPromotionForm";
import { menuDashboardPath } from "@/lib/businessMenus";
import { canManageEstablishment } from "@/lib/establishmentAccess";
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

  return <main className="mx-auto max-w-2xl p-4 pb-16 sm:p-8">
    <Link href={menuDashboardPath(establishmentId, menu.id)} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">← Volver al menú</Link>
    <h1 className="mt-3 text-3xl font-black">Crear promo</h1>
    <p className="mb-6 mt-2 text-muted-foreground">Aparece arriba de tu carta{menus.length > 1 ? ` ${menu.name}` : ""} y en la página de promociones.</p>
    <QuickPromotionForm establishmentId={establishmentId} menuId={menu.id}
      menus={menus.map(({ id, name }) => ({ id, name }))}
      dishes={dishes.map(({ id, name, category, price, imageUrl }) => ({ id, name, category, price, imageUrl }))} />
  </main>;
}
