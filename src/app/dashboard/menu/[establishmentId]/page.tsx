import Link from "next/link";
import { BusinessMenusManager } from "@/components/menu/BusinessMenusManager";
import { BusinessMenuQuickEdit } from "@/components/menu/BusinessMenuQuickEdit";
import { menuFilesBucket } from "@/lib/businessMenuFiles";
import { UploadOriginalMenu } from "@/components/menu/UploadOriginalMenu";
import { createAdminClient } from "@/lib/supabase/admin";
import Image from "next/image";
import { PublicBusinessMenu } from "@/components/menu/PublicBusinessMenu";
import { DesignedBusinessMenu } from "@/components/menu/DesignedBusinessMenu";
import type { BusinessMenuDesign } from "@/lib/businessMenuDesign";
import { notFound, redirect } from "next/navigation";
import { Pencil, Utensils } from "lucide-react";

import {
  createBusinessMenuItemAction,
  toggleBusinessMenuAvailabilityAction,
  updateBusinessMenuItemAction,
} from "@/actions/businessMenuActions";
import { DeleteMenuItemButton } from "@/components/menu/DeleteMenuItemButton";
import { MenuImageInput } from "@/components/menu/MenuImageInput";
import { createClient } from "@/lib/supabase/server";
import { maxPromotionsPerMenu, promotionsForMenu } from "@/lib/menuPromotions";
import { findEstablishmentPublicPromotions } from "@/repositories/promotionRepository";
import { findBusinessMenus } from "@/repositories/businessMenusRepository";
import { findBusinessMenuItems } from "@/repositories/businessMenuRepository";
import { formatCurrency } from "@/utils/formatCurrency";

export default async function MenuAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ establishmentId: string }>;
  searchParams: Promise<{ message?: string; error?: string; carta?: string | string[] }>;
}) {
  const { establishmentId } = await params;
  const { message, error, carta } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: member } = await supabase
    .from("establishment_members")
    .select("role")
    .eq("establishment_id", establishmentId)
    .eq("user_id", user.id)
    .in("role", ["owner", "manager"])
    .maybeSingle();

  if (!member) notFound();
  const menus = await findBusinessMenus(establishmentId);
  const menu = menus.find(({ id }) => id === (carta ?? establishmentId));
  if (!menu) notFound();
  const menuPromotions = promotionsForMenu(await findEstablishmentPublicPromotions(establishmentId), menu.id);

  const [{ data: business }, items, { data: original }] = await Promise.all([
    supabase
      .from("establishments")
      .select("name,status")
      .eq("id", establishmentId)
      .single(),
    findBusinessMenuItems(establishmentId, menu.id),
    createAdminClient().from("business_menu_files").select("paths,is_active,base_pdf_path,pdf_prices")
      .eq("menu_id", menu.id).maybeSingle<{ paths: string[]; is_active: boolean; base_pdf_path: string | null; pdf_prices: Record<string, string> }>(),
  ]);

  if (!business) notFound();

  const showsFile = original?.is_active === true;
  const pdfPath = original?.paths.find((path) => path.endsWith(".pdf"));
  const publishedPdf = pdfPath ? supabase.storage.from(menuFilesBucket).getPublicUrl(pdfPath).data.publicUrl : undefined;

  const sourcePdfPath = original?.base_pdf_path ?? pdfPath;
  const sourcePdf = sourcePdfPath ? supabase.storage.from(menuFilesBucket).getPublicUrl(sourcePdfPath).data.publicUrl : undefined;

  const fileUrls = (original?.paths ?? []).map((path) => supabase.storage.from(menuFilesBucket).getPublicUrl(path).data.publicUrl);
  const { data: design } = showsFile && items.length ? await createAdminClient().from("business_menu_designs")
    .select("published").eq("menu_id", menu.id).maybeSingle<{ published: BusinessMenuDesign | null }>()
    : { data: null };
  const editablePreview = items.length ? (design?.published
    ? <DesignedBusinessMenu businessName={business.name} items={items} design={design.published} />
    : <PublicBusinessMenu businessName={business.name} items={items} />) : undefined;
  const categories = Array.from(
    new Set(items.map((item) => item.category)),
  );

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <p className="text-xs font-black uppercase tracking-[.16em] text-primary">
          Menú digital
        </p>
        <h1 className="mt-2 text-3xl font-black">
          {business.name}
        </h1>
        <div role="status">
        {message ? (
          <div className="mt-5 rounded-xl bg-secondary p-4 text-sm font-bold text-primary">
            {message}
          </div>
        ) : null}

        {error ? (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
            {error}
          </div>
        ) : null}
        </div>
        <BusinessMenusManager key={`${menu.id}:${menus.length}`} establishmentId={establishmentId} menus={menus} selectedId={menu.id} businessPublished={business.status === "published"} />
        {menu.content !== "empty" && <section className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
          <div>
            <h2 className="font-black">Promos en esta carta: {menuPromotions.length}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Aparecen arriba de los platos, hasta {maxPromotionsPerMenu} a la vez. Cuando terminan, se sacan solas.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm font-semibold" href={`/dashboard/establishments/${establishmentId}`}>Ver mis promos</Link>
            <Link className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground" href={`/dashboard/establishments/${establishmentId}/promotions/new?carta=${menu.id}`}>Crear promo</Link>
          </div>
        </section>}
        <UploadOriginalMenu key={menu.id} establishmentId={establishmentId} menuId={menu.id} severalMenus={menus.length > 1} menuVisible={menu.isVisible} published={showsFile} hasFile={!!original} publishedPdf={publishedPdf} pdfPath={pdfPath}
          sourcePdf={sourcePdf} pdfPrices={original?.pdf_prices}
          itemCount={items.length} businessPublished={business.status === "published"}
          fileUrls={fileUrls} editablePreview={editablePreview}>
        {items.length > 0 && <BusinessMenuQuickEdit establishmentId={establishmentId} menuId={menu.id}
          items={items.map(({ id, name, category, price }) => ({ id, name, category, price }))} />}

        <details className="mt-7 rounded-2xl border border-border bg-white shadow-sm">
          <summary className="cursor-pointer list-none p-5 font-black">
            + Agregar plato o producto
          </summary>

          <form
            action={createBusinessMenuItemAction}
            className="grid gap-4 border-t border-border p-5 sm:grid-cols-2"
          >
            <input
              type="hidden"
              name="establishmentId"
              value={establishmentId}
            />
            <input type="hidden" name="menuId" value={menu.id} />
            <input
              type="hidden"
              name="displayOrder"
              value={items.length}
            />

            <div>
              <label className="text-sm font-semibold">
                Nombre
              </label>
              <input
                name="name"
                required
                maxLength={120}
                className="mt-2 w-full rounded-xl border px-3.5 py-3"
                placeholder="Milanesa napolitana"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">
                Categoría
              </label>
              <input
                name="category"
                list="menu-categories"
                required
                maxLength={80}
                className="mt-2 w-full rounded-xl border px-3.5 py-3"
                placeholder="Minutas"
              />
              <datalist id="menu-categories">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-2">
              <label className="text-sm font-semibold">
                Descripción
              </label>
              <textarea
                name="description"
                rows={2}
                maxLength={500}
                className="mt-2 w-full rounded-xl border px-3.5 py-3"
                placeholder="Jamón, mozzarella, tomate y papas..."
              />
            </div>

            <div>
              <label className="text-sm font-semibold">
                Precio
              </label>
              <input
                name="price"
                type="number"
                min="0"
                step=".01"
                className="mt-2 w-full rounded-xl border px-3.5 py-3"
              />
            </div>

            <div>
              <label className="text-sm font-semibold">
                Foto{" "}
                <span className="font-normal text-muted-foreground">
                  (opcional)
                </span>
              </label>
              <MenuImageInput />
            </div>

            <button className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white sm:col-span-2">
              Agregar al menú
            </button>
          </form>
        </details>

        {items.length > 0 && <details className="mt-6 rounded-2xl border border-border bg-card p-4">
          <summary className="cursor-pointer font-black">Fotos, descripciones y disponibilidad</summary>
          <div className="mt-4 space-y-7">
          {categories.map((category) => (
            <section key={category}>
              <div className="mb-3 flex items-center gap-2">
                <Utensils className="size-4 text-primary" />
                <h2 className="text-lg font-black">{category}</h2>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {items
                  .filter((item) => item.category === category)
                  .map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-border bg-white p-3 shadow-sm"
                    >
                      <div className="flex gap-3">
                        {item.imageUrl ? (
                          <div className="relative size-20 shrink-0 overflow-hidden rounded-xl">
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        ) : null}

                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-2">
                            <h3 className="font-bold">{item.name}</h3>
                            {item.price !== null ? (
                              <span className="font-black text-primary">
                                {formatCurrency(item.price, "ARS")}
                              </span>
                            ) : null}
                          </div>

                          {item.description ? (
                            <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                              {item.description}
                            </p>
                          ) : null}

                          <form
                            action={
                              toggleBusinessMenuAvailabilityAction
                            }
                            className="mt-3"
                          >
                            <input
                              type="hidden"
                              name="establishmentId"
                              value={establishmentId}
                            />
                            <input type="hidden" name="menuId" value={menu.id} />
                            <input
                              type="hidden"
                              name="itemId"
                              value={item.id}
                            />
                            <input
                              type="hidden"
                              name="available"
                              value={
                                item.isAvailable ? "false" : "true"
                              }
                            />
                            <button
                              className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                                item.isAvailable
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {item.isAvailable
                                ? "● Disponible"
                                : "Agotado · activar"}
                            </button>
                          </form>
                        </div>
                      </div>

                      <details className="mt-3 border-t border-border/60 pt-3">
                        <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-bold text-primary">
                          <Pencil className="size-3.5" />
                          Editar plato
                        </summary>

                        <form
                          action={updateBusinessMenuItemAction}
                          className="mt-3 grid gap-3"
                        >
                          <input
                            type="hidden"
                            name="establishmentId"
                            value={establishmentId}
                          />
                          <input type="hidden" name="menuId" value={menu.id} />
                          <input
                            type="hidden"
                            name="itemId"
                            value={item.id}
                          />

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <label className="text-xs font-semibold">
                                Categoría
                              </label>
                              <input
                                name="category"
                                list="menu-categories"
                                required
                                maxLength={80}
                                defaultValue={item.category}
                                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-xs font-semibold">
                              Descripción
                            </label>
                            <textarea
                              name="description"
                              rows={2}
                              maxLength={500}
                              defaultValue={item.description ?? ""}
                              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                            />
                          </div>

                          <div>
                            <label className="text-xs font-semibold">
                              Cambiar foto{" "}
                              <span className="font-normal text-muted-foreground">
                                (opcional)
                              </span>
                            </label>
                            <MenuImageInput />
                          </div>

                          <button className="rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-white">
                            Guardar cambios
                          </button>
                        </form>

                        <div className="mt-3">
                          <DeleteMenuItemButton
                            establishmentId={establishmentId}
                            menuId={menu.id}
                            itemId={item.id}
                            itemName={item.name}
                          />
                        </div>
                      </details>
                    </article>
                  ))}
              </div>
            </section>
          ))}
          </div>
        </details>}
        </UploadOriginalMenu>
      </section>
    </main>
  );
}
