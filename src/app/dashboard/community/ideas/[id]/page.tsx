import Link from "next/link";
import { ArrowLeft, MessageCircle, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { addCommunityCommentAction } from "@/actions/communityActions";
import { CommunityIdeaCard } from "@/components/community/CommunityIdeaCard";
import { formatCommunityDate } from "@/lib/community";
import { getCommunityComments, getCommunityIdeas } from "@/services/communityService";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> };
export default async function CommunityIdeaPage({ params, searchParams }: Props) {
  const { id } = await params; const query = await searchParams;
  const ideas = await getCommunityIdeas(); const idea = ideas.find((item) => item.id === id); if (!idea) notFound();
  const comments = await getCommunityComments(id);
  return <div className="mx-auto max-w-4xl space-y-6">
    <Link href="/dashboard/community" className="inline-flex items-center gap-2 text-sm font-semibold text-[#127D8B]"><ArrowLeft className="h-4 w-4" /> Volver a Comunidad</Link>
    <CommunityIdeaCard idea={idea} />
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2"><MessageCircle className="h-5 w-5 text-[#127D8B]"/><h2 className="text-xl font-bold text-[#0D2B45]">Debate ({comments.length})</h2></div>
      {query.error ? <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{query.error}</p> : null}
      <div className="mt-5 space-y-4">{comments.map((comment)=><article key={comment.id} className={`rounded-2xl border p-4 ${comment.isOfficial ? "border-[#B9E6E3] bg-[#F0FBFA]" : "border-slate-200 bg-slate-50"}`}><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold text-[#0D2B45]">{comment.authorName}</p>{comment.isOfficial?<span className="inline-flex items-center gap-1 rounded-full bg-[#127D8B] px-2 py-0.5 text-[11px] font-bold text-white"><ShieldCheck className="h-3 w-3"/> Equipo Descubre</span>:null}<span className="text-xs text-slate-400">{formatCommunityDate(comment.createdAt)}</span></div><p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{comment.body}</p></article>)}{comments.length===0?<p className="py-5 text-sm text-slate-500">Todavía no hay comentarios. Podés iniciar el debate.</p>:null}</div>
      <form action={addCommunityCommentAction} className="mt-6 border-t border-slate-100 pt-5"><input type="hidden" name="ideaId" value={id}/><label className="text-sm font-semibold text-slate-700">Sumate a la conversación<textarea name="body" required maxLength={2000} rows={4} placeholder="¿Cómo usarías esta función? ¿Qué mejorarías de la propuesta?" className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-[#2CB7B2]"/></label><button type="submit" className="mt-3 rounded-xl bg-[#127D8B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0F6975]">Publicar comentario</button></form>
    </section>
  </div>;
}
