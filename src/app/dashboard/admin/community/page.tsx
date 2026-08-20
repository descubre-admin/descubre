import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Lightbulb, MessageCircle, Newspaper, ShieldCheck } from "lucide-react";
import { adminAddOfficialCommentAction, adminCreateProductUpdateAction, adminDeleteCommentAction, adminUpdateIdeaAction } from "@/actions/communityActions";
import { COMMUNITY_STATUS, formatCommunityDate } from "@/lib/community";
import { createClient } from "@/lib/supabase/server";
import { getCommunityComments, getCommunityIdeas, getProductUpdates } from "@/services/communityService";
import type { CommunityIdeaStatus } from "@/types/community";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };

export default async function AdminCommunityPage({ searchParams }: Props) {
  const query = await searchParams;
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle<{role:"owner"|"admin"}>();
  if (profile?.role !== "admin") redirect("/dashboard");
  const [ideas, updates] = await Promise.all([getCommunityIdeas(), getProductUpdates()]);
  const commentsByIdea = new Map<string, Awaited<ReturnType<typeof getCommunityComments>>>();
  for (const idea of ideas.slice(0, 30)) commentsByIdea.set(idea.id, await getCommunityComments(idea.id));
  const planned = ideas.filter((idea) => ["planned","in_development"].includes(idea.status)).length;
  const implemented = ideas.filter((idea) => idea.status === "implemented").length;

  return <div className="space-y-7">
    <div className="flex flex-wrap items-center justify-between gap-4"><Link href="/dashboard/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-[#127D8B]"><ArrowLeft className="h-4 w-4"/> Volver al admin</Link></div>
    <section className="rounded-3xl bg-[#0D2B45] p-6 text-white shadow-sm sm:p-8"><div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#7FE0DC]"><ShieldCheck className="h-4 w-4"/> Moderación</div><h1 className="mt-4 text-3xl font-bold">Comunidad y roadmap</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">Revisá propuestas, definí prioridades, respondé como Equipo Descubre y comunicá nuevas funcionalidades.</p></section>
    {query.error?<div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{query.error}</div>:null}{query.message?<div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{query.message}</div>:null}
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        { label: "Ideas", value: ideas.length, helper: "propuestas recibidas", icon: Lightbulb },
        { label: "Comentarios", value: [...commentsByIdea.values()].reduce((a,c)=>a+c.length,0), helper: "en las ideas recientes", icon: MessageCircle },
        { label: "En roadmap", value: planned, helper: "planificadas o en desarrollo", icon: Lightbulb },
        { label: "Implementadas", value: implemented, helper: "marcadas como completadas", icon: ShieldCheck },
      ].map(({ label, value, helper, icon: Icon }) => (
        <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-[#0D2B45]">{value}</p><p className="mt-1 text-xs text-slate-500">{helper}</p></div><div className="rounded-xl bg-[#EAF7F7] p-2.5 text-[#127D8B]"><Icon className="h-5 w-5"/></div></div>
        </article>
      ))}
    </section>

    <section className="grid gap-6 xl:grid-cols-[1.45fr_0.65fr]">
      <div className="space-y-5"><div><p className="text-sm font-semibold text-[#127D8B]">Moderación</p><h2 className="text-2xl font-bold text-[#0D2B45]">Ideas de la comunidad</h2></div>
        {ideas.map((idea)=>{const comments=commentsByIdea.get(idea.id)??[]; return <article key={idea.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${COMMUNITY_STATUS[idea.status].className}`}>{COMMUNITY_STATUS[idea.status].label}</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{idea.voteCount} votos</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{idea.commentCount} comentarios</span></div><h3 className="mt-3 text-xl font-bold text-[#0D2B45]">{idea.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{idea.description}</p><p className="mt-2 text-xs text-slate-400">{idea.authorName} · {formatCommunityDate(idea.createdAt)}</p></div></div>
          <form action={adminUpdateIdeaAction} className="mt-5 grid gap-3 rounded-2xl bg-slate-50 p-4"><input type="hidden" name="ideaId" value={idea.id}/><label className="text-sm font-semibold text-slate-700">Estado<select name="status" defaultValue={idea.status} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal">{(Object.keys(COMMUNITY_STATUS) as CommunityIdeaStatus[]).map((status)=><option key={status} value={status}>{COMMUNITY_STATUS[status].label}</option>)}</select></label><label className="text-sm font-semibold text-slate-700">Respuesta oficial visible en la propuesta<textarea name="adminResponse" defaultValue={idea.adminResponse??""} maxLength={4000} rows={3} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal" placeholder="Ej: La incorporamos al próximo desarrollo..."/></label><button type="submit" className="justify-self-start rounded-xl bg-[#127D8B] px-4 py-2.5 text-sm font-bold text-white">Guardar estado y respuesta</button></form>
          <details className="mt-4 rounded-2xl border border-slate-200 p-4"><summary className="cursor-pointer text-sm font-bold text-[#0D2B45]">Ver y moderar comentarios ({comments.length})</summary><div className="mt-4 space-y-3">{comments.map((comment)=><div key={comment.id} className="rounded-xl bg-slate-50 p-3"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-slate-700">{comment.authorName}{comment.isOfficial?" · Equipo Descubre":""}</p><p className="mt-1 text-sm text-slate-600">{comment.body}</p></div><form action={adminDeleteCommentAction}><input type="hidden" name="commentId" value={comment.id}/><input type="hidden" name="ideaId" value={idea.id}/><button type="submit" className="text-xs font-semibold text-rose-600">Eliminar</button></form></div></div>)}
            <form action={adminAddOfficialCommentAction} className="pt-2"><input type="hidden" name="ideaId" value={idea.id}/><textarea name="body" required maxLength={2000} rows={2} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="Responder como Equipo Descubre..."/><button type="submit" className="mt-2 rounded-xl border border-[#127D8B] px-3 py-2 text-xs font-bold text-[#127D8B]">Publicar respuesta oficial</button></form>
          </div></details>
        </article>})}{ideas.length===0?<div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Todavía no hay propuestas.</div>:null}
      </div>

      <aside className="space-y-5"><section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-2"><Newspaper className="h-5 w-5 text-[#127D8B]"/><h2 className="text-xl font-bold text-[#0D2B45]">Publicar novedad</h2></div><form action={adminCreateProductUpdateAction} className="mt-5 space-y-4"><label className="block text-sm font-semibold text-slate-700">Título<input name="title" required minLength={5} maxLength={140} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Nueva función..."/></label><label className="block text-sm font-semibold text-slate-700">Mensaje<textarea name="body" required minLength={10} maxLength={5000} rows={6} className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal" placeholder="Contales qué cambió y cómo usarlo..."/></label><button type="submit" className="w-full rounded-xl bg-[#127D8B] px-4 py-3 text-sm font-bold text-white">Publicar novedad</button></form></section>
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h3 className="font-bold text-[#0D2B45]">Últimas novedades</h3><div className="mt-4 space-y-4">{updates.slice(0,6).map((update)=><div key={update.id} className="border-b border-slate-100 pb-4 last:border-0"><p className="text-sm font-bold text-slate-700">{update.title}</p><p className="mt-1 text-xs text-slate-400">{formatCommunityDate(update.publishedAt)}</p></div>)}{!updates.length?<p className="text-sm text-slate-500">Todavía no publicaste novedades.</p>:null}</div></section>
      </aside>
    </section>
  </div>;
}
