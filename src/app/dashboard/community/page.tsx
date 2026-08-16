import Link from "next/link";
import { Lightbulb, MessageCircle, Newspaper, Plus, Sparkles, Trophy } from "lucide-react";
import { createCommunityIdeaAction } from "@/actions/communityActions";
import { CommunityIdeaCard } from "@/components/community/CommunityIdeaCard";
import { COMMUNITY_CATEGORIES, COMMUNITY_STATUS, formatCommunityDate } from "@/lib/community";
import { getCommunityIdeas, getProductUpdates } from "@/services/communityService";
import type { CommunityIdeaStatus } from "@/types/community";

type Props = { searchParams: Promise<{ view?: string; error?: string; message?: string }> };

export default async function CommunityPage({ searchParams }: Props) {
  const params = await searchParams;
  const [ideas, updates] = await Promise.all([getCommunityIdeas(), getProductUpdates()]);
  const view = params.view ?? "popular";
  let visibleIdeas = [...ideas];
  if (view === "new") visibleIdeas.sort((a,b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  else if (view === "roadmap") visibleIdeas = visibleIdeas.filter((idea) => ["planned","in_development","implemented"].includes(idea.status));
  else visibleIdeas.sort((a,b) => b.voteCount - a.voteCount || +new Date(b.createdAt) - +new Date(a.createdAt));
  const roadmapCounts = (["planned","in_development","implemented"] as CommunityIdeaStatus[]).map((status) => ({ status, count: ideas.filter((idea) => idea.status === status).length }));

  return <div className="space-y-7">
    <section className="overflow-hidden rounded-3xl bg-[#0D2B45] p-6 text-white shadow-sm sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl"><div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#7FE0DC]"><Lightbulb className="h-4 w-4" /> Comunidad Descubre</div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Ayudanos a construir lo que sigue</h1>
          <p className="mt-3 text-sm leading-6 text-white/70 sm:text-base">Proponé mejoras, votá las ideas que más te sirven y seguí el roadmap de nuevas funcionalidades de Descubre.</p>
        </div>
        <a href="#proponer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2CB7B2] px-4 py-3 text-sm font-bold text-[#0D2B45] transition hover:bg-[#55CBC7]"><Plus className="h-4 w-4" /> Proponer una idea</a>
      </div>
    </section>

    {params.error ? <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{params.error}</div> : null}
    {params.message ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{params.message}</div> : null}

    <section className="grid gap-4 md:grid-cols-3">
      {roadmapCounts.map(({status,count}) => <div key={status} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-slate-500">{COMMUNITY_STATUS[status].label}</p><p className="mt-2 text-3xl font-bold text-[#0D2B45]">{count}</p></div>)}
    </section>

    <section className="grid gap-6 xl:grid-cols-[1.4fr_0.7fr]">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
          {[{key:"popular",label:"Más votadas",icon:Trophy},{key:"new",label:"Nuevas",icon:Sparkles},{key:"roadmap",label:"Roadmap",icon:Lightbulb}].map(({key,label,icon:Icon}) => <Link key={key} href={`/dashboard/community?view=${key}`} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${view===key ? "bg-[#127D8B] text-white" : "text-slate-600 hover:bg-slate-50"}`}><Icon className="h-4 w-4" />{label}</Link>)}
        </div>
        {visibleIdeas.length ? visibleIdeas.map((idea) => <CommunityIdeaCard key={idea.id} idea={idea} />) : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Todavía no hay ideas en esta sección.</div>}
      </div>

      <div className="space-y-6">
        <section id="proponer" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3"><div className="rounded-xl bg-[#EAF7F7] p-2.5 text-[#127D8B]"><Plus className="h-5 w-5" /></div><div><p className="text-sm font-semibold text-[#127D8B]">Tu voz importa</p><h2 className="text-xl font-bold text-[#0D2B45]">Proponer una idea</h2></div></div>
          <form action={createCommunityIdeaAction} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-slate-700">Título<input name="title" required minLength={5} maxLength={140} placeholder="Ej: Estadísticas de visitas" className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-[#2CB7B2]" /></label>
            <label className="block text-sm font-semibold text-slate-700">Categoría<select name="category" className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-[#2CB7B2]">{COMMUNITY_CATEGORIES.map((item)=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
            <label className="block text-sm font-semibold text-slate-700">¿Qué necesitás?<textarea name="description" required minLength={10} maxLength={4000} rows={5} placeholder="Contanos qué función te gustaría y para qué la usarías..." className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-[#2CB7B2]" /></label>
            <button className="w-full rounded-xl bg-[#127D8B] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0F6975]">Publicar idea</button>
          </form>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3"><Newspaper className="h-5 w-5 text-[#127D8B]" /><div><p className="text-sm font-semibold text-[#127D8B]">Producto</p><h2 className="text-xl font-bold text-[#0D2B45]">Novedades de Descubre</h2></div></div>
          <div className="mt-5 space-y-5">{updates.slice(0,5).map((update)=><article key={update.id} className="border-b border-slate-100 pb-5 last:border-0 last:pb-0"><p className="font-bold text-[#0D2B45]">{update.title}</p><p className="mt-1 text-sm leading-6 text-slate-600 whitespace-pre-line">{update.body}</p><p className="mt-2 text-xs text-slate-400">{formatCommunityDate(update.publishedAt)}</p></article>)}{updates.length===0?<p className="text-sm text-slate-500">Las próximas mejoras que publiquemos van a aparecer acá.</p>:null}</div>
        </section>
      </div>
    </section>
  </div>;
}
