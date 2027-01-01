import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { menuFileExtensions, menuFileLimit, menuFilesBucket, validMenuFileSelection } from "@/lib/businessMenuFiles";
import { menuUuid } from "@/lib/businessMenuImport";
import { menuBelongsToBusiness } from "@/repositories/businessMenusRepository";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type Context = { params: Promise<{ establishmentId: string }> };

async function editor(id: string) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) return false;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const [profile, membership, business] = await Promise.all([
    supabase.from("profiles").select("account_status").eq("id", user.id).maybeSingle(),
    supabase.from("establishment_members").select("role").eq("user_id", user.id)
      .eq("establishment_id", id).in("role", ["owner", "manager"]).maybeSingle(),
    supabase.from("establishments").select("id,categories!inner(slug)").eq("id", id)
      .eq("categories.slug", "businesses").maybeSingle(),
  ]);
  return profile.data?.account_status === "active" && !!membership.data && !!business.data;
}

function errorResponse(error: string, status: number) {
  return Response.json({ error }, { status });
}

function refreshMenu(id: string) {
  revalidatePath(`/menu/${id}`);
  revalidatePath(`/dashboard/menu/${id}`);
  revalidatePath(`/dashboard/menu/${id}/design`);
  revalidatePath("/dashboard/qr");
  revalidatePath("/[citySlug]/businesses/[slug]", "page");
  return Response.json({ ok: true });
}

async function requestedMenu(request: Request, establishmentId: string) {
  const menuId = new URL(request.url).searchParams.get("carta") ?? establishmentId;
  return menuUuid.test(menuId) && await menuBelongsToBusiness(establishmentId, menuId) ? menuId : null;
}

async function matchesFileType(file: File) {
  const header = Buffer.from(await file.slice(0, 12).arrayBuffer());
  switch (file.type) {
    case "application/pdf": return header.toString("ascii", 0, 5) === "%PDF-";
    case "image/jpeg": return header.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
    case "image/png": return header.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    case "image/webp": return header.toString("ascii", 0, 4) === "RIFF" && header.toString("ascii", 8, 12) === "WEBP";
    default: return false;
  }
}

export async function POST(request: Request, { params }: Context) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return errorResponse("Solicitud fuera de Descubre.", 403);
  const { establishmentId } = await params;
  if (!(await editor(establishmentId))) return errorResponse("No tenés permiso para publicar esta carta.", 403);
  const menuId = await requestedMenu(request, establishmentId);
  if (!menuId) return errorResponse("No encontramos esa carta.", 404);
  const length = Number(request.headers.get("content-length"));
  if (length > menuFileLimit + 24 * 1024) return errorResponse("La carta supera los 4 MB.", 413);
  const form = await request.formData().catch(() => null);
  const files = form?.getAll("files").filter((value): value is File => value instanceof File) ?? [];
  if (!validMenuFileSelection(files)) return errorResponse("Elegí un PDF o hasta 10 fotos JPG, PNG o WebP.", 400);
  if (files.reduce((sum, file) => sum + file.size, 0) > menuFileLimit) return errorResponse("La carta supera los 4 MB.", 413);
  if (!(await Promise.all(files.map(matchesFileType))).every(Boolean)) return errorResponse("Revisá el formato de los archivos.", 400);

  const expectedPath = form?.get("expectedPdf");
  const serializedPrices = form?.get("pdfPrices");
  let prices: unknown = null;
  if (expectedPath !== null || serializedPrices !== null) {
    if (typeof expectedPath !== "string" || !expectedPath.startsWith(`${establishmentId}/`)
      || !expectedPath.endsWith(".pdf") || typeof serializedPrices !== "string" || serializedPrices.length > 16000
      || files.length !== 1 || files[0].type !== "application/pdf") {
      return errorResponse("Revisá los datos de la edición del PDF.", 400);
    }
    try { prices = JSON.parse(serializedPrices); } catch { return errorResponse("Precios inválidos.", 400); }
    if (!prices || typeof prices !== "object" || Array.isArray(prices)
      || Object.keys(prices).length > 400
      || !Object.entries(prices).every(([key, value]) => /^\d{1,2}:\d{1,7}$/.test(key)
        && typeof value === "string" && /^(?:\d{1,8}(?:[,.]\d{1,2})?)?$/.test(value))) {
      return errorResponse("Revisá los precios del PDF.", 400);
    }
  }

  const admin = createAdminClient();
  const bucket = admin.storage.from(menuFilesBucket);
  const batch = randomUUID();
  const uploaded: string[] = [];
  for (const [index, file] of files.entries()) {
    const path = `${establishmentId}/${batch}/${index + 1}.${menuFileExtensions[file.type]}`;
    const { error } = await bucket.upload(path, file, { contentType: file.type, cacheControl: "3600" });
    if (error) {
      if (uploaded.length) await bucket.remove(uploaded);
      return errorResponse("No pudimos subir la carta. Probá de nuevo.", 502);
    }
    uploaded.push(path);
  }
  const { data: previousPaths, error } = await admin.rpc("publish_business_menu_file_revision", {
    menu_id: menuId, new_paths: uploaded, expected_path: expectedPath ?? null, new_prices: prices,
  });
  if (error?.message === "MENU_PDF_CHANGED") {
    await bucket.remove(uploaded);
    return errorResponse("Se publicó otro PDF mientras editabas. Recargá el menú para editar la versión actual.", 409);
  }
  if (error) {
    // An interrupted response can occur after commit. Only remove the upload if we can check the active reference.
    const { data: current, error: readError } = await admin.from("business_menu_files").select("paths")
      .eq("menu_id", menuId).maybeSingle<{ paths: string[] }>();
    if (!readError && !uploaded.some((path) => current?.paths.includes(path))) await bucket.remove(uploaded);
    if (readError || !uploaded.every((path) => current?.paths.includes(path))) {
      return errorResponse("No pudimos confirmar la publicación. Recargá el menú y revisá qué muestra el QR.", 502);
    }
  }
  const obsolete = (previousPaths as string[] | null)?.filter((path) => path.startsWith(`${establishmentId}/`) && !uploaded.includes(path));
  if (obsolete?.length) {
    const { error: cleanupError } = await bucket.remove(obsolete);
    if (cleanupError) console.error("Menu storage cleanup failed", cleanupError.message);
  }
  return refreshMenu(establishmentId);
}

export async function PATCH(request: Request, { params }: Context) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return errorResponse("Solicitud fuera de Descubre.", 403);
  const { establishmentId } = await params;
  if (!(await editor(establishmentId))) return errorResponse("No tenés permiso para cambiar esta carta.", 403);
  const menuId = await requestedMenu(request, establishmentId);
  if (!menuId) return errorResponse("No encontramos esa carta.", 404);
  const admin = createAdminClient();
  const body = await request.json().catch(() => null);
  if (typeof body?.showFile !== "boolean") return errorResponse("Elegí qué carta querés mostrar.", 400);
  if (body.showFile) {
    const { data, error } = await admin.from("business_menu_files").update({ is_active: true })
      .eq("menu_id", menuId).select("establishment_id").maybeSingle();
    if (error) return errorResponse("No pudimos activar el archivo.", 502);
    if (!data) return errorResponse("Primero subí un archivo.", 400);
    return refreshMenu(establishmentId);
  }
  const { count, error: itemError } = await admin.from("business_menu_items")
    .select("id", { count: "exact", head: true }).eq("menu_id", menuId);
  if (itemError) return errorResponse("No pudimos comprobar los platos de la carta.", 502);
  if (!count) return errorResponse("Agregá al menos un plato para volver a mostrar la carta editable.", 400);
  const { error } = await admin.from("business_menu_files").update({ is_active: false }).eq("menu_id", menuId);
  if (error) return errorResponse("No pudimos volver a la carta editable.", 502);
  return refreshMenu(establishmentId);
}
