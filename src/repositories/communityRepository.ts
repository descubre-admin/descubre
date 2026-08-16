import { createClient } from "@/lib/supabase/server";
import type { CommunityComment, CommunityIdea, ProductUpdate } from "@/types/community";

type IdeaRow = {
  id: string; author_id: string; author_name: string; title: string; description: string;
  category: CommunityIdea["category"]; status: CommunityIdea["status"];
  admin_response: string | null; created_at: string; vote_count: number; comment_count: number; has_voted: boolean;
};

type CommentRow = {
  id: string; idea_id: string; author_id: string; author_name: string; body: string; is_official: boolean; created_at: string;
};

type UpdateRow = { id: string; title: string; body: string; published_at: string };

export async function findCommunityIdeas(): Promise<CommunityIdea[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_community_ideas");
  if (error) throw new Error(`Could not load community ideas: ${error.message}`);
  return ((data ?? []) as IdeaRow[]).map((row) => ({
    id: row.id, authorId: row.author_id, authorName: row.author_name || "Cliente Descubre", title: row.title,
    description: row.description, category: row.category, status: row.status, adminResponse: row.admin_response,
    createdAt: row.created_at, voteCount: Number(row.vote_count), commentCount: Number(row.comment_count), hasVoted: row.has_voted,
  }));
}

export async function findCommunityComments(ideaId: string): Promise<CommunityComment[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_community_comments", { target_idea_id: ideaId });
  if (error) throw new Error(`Could not load community comments: ${error.message}`);
  return ((data ?? []) as CommentRow[]).map((row) => ({
    id: row.id, ideaId: row.idea_id, authorId: row.author_id, authorName: row.author_name || "Cliente Descubre",
    body: row.body, isOfficial: row.is_official, createdAt: row.created_at,
  }));
}

export async function findProductUpdates(): Promise<ProductUpdate[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("product_updates").select("id,title,body,published_at").order("published_at", { ascending: false });
  if (error) throw new Error(`Could not load product updates: ${error.message}`);
  return ((data ?? []) as UpdateRow[]).map((row) => ({ id: row.id, title: row.title, body: row.body, publishedAt: row.published_at }));
}
