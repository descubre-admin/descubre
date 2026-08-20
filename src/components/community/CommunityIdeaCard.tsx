import Link from "next/link";
import { MessageCircle, ThumbsUp } from "lucide-react";
import { toggleCommunityVoteAction } from "@/actions/communityActions";
import { COMMUNITY_CATEGORIES, COMMUNITY_STATUS, formatCommunityDate } from "@/lib/community";
import type { CommunityIdea } from "@/types/community";

export function CommunityIdeaCard({ idea }: { idea: CommunityIdea }) {
  const status = COMMUNITY_STATUS[idea.status];
  const category = COMMUNITY_CATEGORIES.find((item) => item.value === idea.category)?.label ?? "General";
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <form action={toggleCommunityVoteAction} className="shrink-0">
          <input type="hidden" name="ideaId" value={idea.id} />
          <button type="submit" className={`flex min-w-20 flex-row items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold transition sm:flex-col sm:gap-1 ${idea.hasVoted ? "border-[#127D8B] bg-[#EAF7F7] text-[#127D8B]" : "border-border bg-muted text-muted-foreground hover:border-[#2CB7B2] hover:text-foreground"}`} aria-label={idea.hasVoted ? "Quitar voto" : "Votar idea"}>
            <ThumbsUp className="h-4 w-4" />
            <span>{idea.voteCount}</span>
          </button>
        </form>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
            <span className="rounded-full bg-[#EAF7F7] px-2.5 py-1 text-xs font-semibold text-[#127D8B]">{category}</span>
          </div>
          <Link href={`/dashboard/community/ideas/${idea.id}`} className="mt-3 block text-lg font-bold text-[#0D2B45] hover:text-[#127D8B]">{idea.title}</Link>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{idea.description}</p>
          {idea.adminResponse ? <div className="mt-3 rounded-xl border border-[#B9E6E3] bg-[#F0FBFA] px-4 py-3 text-sm text-[#0D5963]"><strong>Respuesta de Descubre:</strong> {idea.adminResponse}</div> : null}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span>Por {idea.authorName}</span><span>{formatCommunityDate(idea.createdAt)}</span>
            <span className="inline-flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" /> {idea.commentCount} comentarios</span>
          </div>
        </div>
      </div>
    </article>
  );
}
