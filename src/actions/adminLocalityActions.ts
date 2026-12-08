"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireLocalityAdmin } from "@/services/adminLocalityService";
import { localityCacheTag } from "@/services/localityService";

const page = "/dashboard/admin/localidades";

function coverUrl(form: FormData) {
  const raw = String(form.get("cover") ?? "").trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && !url.username && !url.password && raw.length <= 2048) return url.href;
  } catch {
    // An invalid address is reported on the form.
  }
  redirect(`${page}?error=portada`);
}

function refreshLocalities() {
  updateTag(localityCacheTag);
  updateTag("public-content");
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  revalidatePath("/localidades/[citySlug]", "page");
  revalidatePath(page);
}

export async function setLocalityCoverAction(form: FormData) {
  const admin = await requireLocalityAdmin();
  const id = String(form.get("id") ?? "");
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) redirect(`${page}?error=datos`);
  const { data, error } = await admin.from("cities").update({ cover_image_url: coverUrl(form) })
    .eq("id", id).select("id").maybeSingle();
  if (error || !data) redirect(`${page}?error=guardar`);
  refreshLocalities();
  redirect(`${page}?portada=1`);
}

export async function createLocalityAction(form: FormData) {
  const admin = await requireLocalityAdmin();
  const name = String(form.get("name") ?? "").trim();
  const province = String(form.get("province") ?? "").trim();
  const country = String(form.get("country") ?? "AR").trim().toUpperCase();
  const slug = String(form.get("slug") || name).normalize("NFD").replace(/\p{M}/gu, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  if (name.length < 2 || name.length > 100 || province.length < 2 || province.length > 100 ||
      !/^[A-Z]{2}$/.test(country) || slug.length < 2 || slug.length > 100 || slug === "localidades") {
    redirect(`${page}?error=datos`);
  }

  const { error } = await admin.from("cities").insert({
    name, province, slug, country_code: country, is_active: true, is_public: false, cover_image_url: coverUrl(form),
  });
  if (error) redirect(`${page}?error=${error.code === "23505" ? "slug" : "guardar"}`);

  refreshLocalities();
  redirect(`${page}?creada=1`);
}

export async function publishLocalityAction(form: FormData) {
  await setLocalityPublication(form, true);
}

export async function unpublishLocalityAction(form: FormData) {
  await setLocalityPublication(form, false);
}

async function setLocalityPublication(form: FormData, isPublic: boolean) {
  const admin = await requireLocalityAdmin();
  const id = String(form.get("id") ?? "");
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) redirect(`${page}?error=datos`);

  const { data, error } = await admin.from("cities").update({ is_public: isPublic })
    .eq("id", id).eq("is_active", true).select("id").maybeSingle();
  if (error || !data) redirect(`${page}?error=guardar`);
  refreshLocalities();
  redirect(`${page}?${isPublic ? "publicada" : "borrador"}=1`);
}
