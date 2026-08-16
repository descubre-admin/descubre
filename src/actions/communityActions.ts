"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { COMMUNITY_CATEGORIES, COMMUNITY_STATUS } from "@/lib/community";
import { createClient } from "@/lib/supabase/server";
import type { CommunityIdeaCategory, CommunityIdeaStatus } from "@/types/community";

function text(formData: FormData, key: string) { return String(formData.get(key) ?? "").trim(); }
function refresh() { revalidatePath("/dashboard/community"); revalidatePath("/dashboard/admin/community"); }

export async function createCommunityIdeaAction(formData: FormData): Promise<void> {
  const title = text(formData, "title"); const description = text(formData, "description");
  const rawCategory = text(formData, "category") as CommunityIdeaCategory;
  const category = COMMUNITY_CATEGORIES.some((item) => item.value === rawCategory) ? rawCategory : "general";
  if (title.length < 5 || title.length > 140 || description.length < 10 || description.length > 4000) {
    redirect("/dashboard/community?error=Revisá el título y la descripción de la idea.");
  }
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("community_ideas").insert({ author_id: user.id, title, description, category });
  if (error) { console.error(error); redirect("/dashboard/community?error=No pudimos publicar la idea."); }
  refresh(); redirect("/dashboard/community?message=Idea publicada. La comunidad ya puede votarla.");
}

export async function toggleCommunityVoteAction(formData: FormData): Promise<void> {
  const ideaId = text(formData, "ideaId"); if (!ideaId) redirect("/dashboard/community");
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login");
  const { data } = await supabase.from("community_votes").select("idea_id").eq("idea_id", ideaId).eq("user_id", user.id).maybeSingle();
  const result = data
    ? await supabase.from("community_votes").delete().eq("idea_id", ideaId).eq("user_id", user.id)
    : await supabase.from("community_votes").insert({ idea_id: ideaId, user_id: user.id });
  if (result.error) console.error("Could not toggle vote:", result.error);
  refresh();
}

export async function addCommunityCommentAction(formData: FormData): Promise<void> {
  const ideaId = text(formData, "ideaId"); const body = text(formData, "body");
  if (!ideaId || !body || body.length > 2000) redirect("/dashboard/community?error=El comentario no es válido.");
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login");
  const { error } = await supabase.from("community_comments").insert({ idea_id: ideaId, author_id: user.id, body, is_official: false });
  if (error) { console.error(error); redirect(`/dashboard/community/ideas/${ideaId}?error=No pudimos publicar el comentario.`); }
  refresh(); revalidatePath(`/dashboard/community/ideas/${ideaId}`); redirect(`/dashboard/community/ideas/${ideaId}`);
}

export async function adminUpdateIdeaAction(formData: FormData): Promise<void> {
  const ideaId = text(formData, "ideaId"); const status = text(formData, "status") as CommunityIdeaStatus;
  const adminResponse = text(formData, "adminResponse") || null;
  if (!ideaId || !(status in COMMUNITY_STATUS)) redirect("/dashboard/admin/community?error=Datos inválidos.");
  const supabase = await createClient();
  const { error } = await supabase.from("community_ideas").update({ status, admin_response: adminResponse }).eq("id", ideaId);
  if (error) { console.error(error); redirect("/dashboard/admin/community?error=No pudimos actualizar la idea."); }
  refresh(); redirect("/dashboard/admin/community?message=Idea actualizada.");
}

export async function adminAddOfficialCommentAction(formData: FormData): Promise<void> {
  const ideaId = text(formData, "ideaId"); const body = text(formData, "body");
  if (!ideaId || !body || body.length > 2000) redirect("/dashboard/admin/community?error=Comentario inválido.");
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login");
  const { error } = await supabase.from("community_comments").insert({ idea_id: ideaId, author_id: user.id, body, is_official: true });
  if (error) { console.error(error); redirect("/dashboard/admin/community?error=No pudimos responder."); }
  refresh(); revalidatePath(`/dashboard/community/ideas/${ideaId}`); redirect(`/dashboard/admin/community?message=Respuesta oficial publicada.`);
}

export async function adminCreateProductUpdateAction(formData: FormData): Promise<void> {
  const title = text(formData, "title"); const body = text(formData, "body");
  if (title.length < 5 || title.length > 140 || body.length < 10 || body.length > 5000) redirect("/dashboard/admin/community?error=Revisá la novedad.");
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login");
  const { error } = await supabase.from("product_updates").insert({ author_id: user.id, title, body });
  if (error) { console.error(error); redirect("/dashboard/admin/community?error=No pudimos publicar la novedad."); }
  refresh(); redirect("/dashboard/admin/community?message=Novedad publicada.");
}

export async function adminDeleteCommentAction(formData: FormData): Promise<void> {
  const commentId = text(formData, "commentId"); const ideaId = text(formData, "ideaId");
  if (!commentId) redirect("/dashboard/admin/community");
  const supabase = await createClient(); await supabase.from("community_comments").delete().eq("id", commentId);
  refresh(); if (ideaId) revalidatePath(`/dashboard/community/ideas/${ideaId}`); redirect("/dashboard/admin/community?message=Comentario eliminado.");
}
