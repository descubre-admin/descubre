import type { CommunityIdeaCategory, CommunityIdeaStatus } from "@/types/community";

export const COMMUNITY_STATUS: Record<CommunityIdeaStatus, { label: string; className: string }> = {
  new: { label: "Nueva", className: "bg-slate-100 text-slate-700" },
  evaluating: { label: "En evaluación", className: "bg-amber-100 text-amber-800" },
  planned: { label: "Planificada", className: "bg-sky-100 text-sky-800" },
  in_development: { label: "En desarrollo", className: "bg-violet-100 text-violet-800" },
  implemented: { label: "Implementada", className: "bg-emerald-100 text-emerald-800" },
  not_planned: { label: "No prevista", className: "bg-rose-100 text-rose-800" },
};

export const COMMUNITY_CATEGORIES: Array<{ value: CommunityIdeaCategory; label: string }> = [
  { value: "general", label: "General" },
  { value: "negocios", label: "Negocios" },
  { value: "servicios", label: "Servicios" },
  { value: "alojamientos", label: "Alojamientos" },
  { value: "promociones", label: "Promociones" },
  { value: "dashboard", label: "Dashboard" },
  { value: "otro", label: "Otro" },
];

export function formatCommunityDate(value: string): string {
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}
