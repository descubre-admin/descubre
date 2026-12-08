import { getTravelerPushConfiguration, pushConfigurationError } from "@/lib/travelerRequestNotices";
import { retryTravelerNoticesAction } from "@/actions/adminTravelerNoticeActions";
import Link from "next/link";
import { createLocalityAction, publishLocalityAction, setLocalityCoverAction, unpublishLocalityAction } from "@/actions/adminLocalityActions";
import { requireLocalityAdmin } from "@/services/adminLocalityService";

const field = "mt-1 block w-full rounded-xl border border-border bg-background px-3 py-2";

export default async function AdminLocalitiesPage({ searchParams }: {
  searchParams: Promise<{ creada?: string; publicada?: string; borrador?: string; avisos?: string; portada?: string; error?: string }>;
}) {
  const admin = await requireLocalityAdmin();
  const [{ creada, publicada, borrador, portada, error, avisos }, result, jobs, blockedPushJobs] = await Promise.all([searchParams,
    admin.from("cities").select("id,name,slug,province,country_code,is_active,is_public,cover_image_url").order("name"),
    admin.from("traveler_notice_jobs").select("request_id", { count: "exact", head: true }).lte("available_at", new Date().toISOString()),
    admin.from("traveler_notice_jobs").select("request_id", { count: "exact", head: true }).eq("last_error", pushConfigurationError),
  ]);
  const errors: Record<string, string> = {
    datos: "Revisá el nombre, la provincia, el país y la dirección de la localidad.",
    slug: "Esa dirección ya existe. Elegí otra, por ejemplo agregando la provincia.",
    portada: "Ingresá una dirección HTTPS válida para la foto de portada.",
    guardar: "No se pudo guardar la localidad. Probá de nuevo.",
  };
  return <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
    <Link href="/dashboard/admin" className="text-sm font-semibold text-primary">Volver a administración</Link>
    <h1 className="text-3xl font-black">Localidades</h1>
    <form action={createLocalityAction} className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <h2 className="text-xl font-bold">Agregar localidad</h2>
      <label className="block text-sm font-semibold">Nombre<input className={field} name="name" minLength={2} maxLength={100} required /></label>
      <label className="block text-sm font-semibold">Provincia o región<input className={field} name="province" minLength={2} maxLength={100} required /></label>
      <label className="block text-sm font-semibold">Código de país<input className={field} name="country" defaultValue="AR" pattern="[A-Za-z]{2}" required /></label>
      <label className="block text-sm font-semibold">Dirección personalizada (opcional)<input className={field} name="slug" maxLength={100} placeholder="Se genera a partir del nombre" /></label>
      <label className="block text-sm font-semibold">URL de la foto de portada (opcional)<input className={field} type="url" name="cover" maxLength={2048} /></label>
      <button className="rounded-xl bg-primary px-4 py-2.5 font-bold text-primary-foreground">Guardar borrador</button>
      {error && <p role="alert" className="text-sm text-red-700">{errors[error] ?? errors.guardar}</p>}
      {portada === "1" && <p role="status" className="text-sm">Portada guardada.</p>}
      {creada === "1" && <p role="status" className="text-sm">Borrador guardado. Podés preparar publicaciones y activar el destino cuando esté listo.</p>}
      {borrador === "1" && <p role="status" className="text-sm">La localidad volvió a borrador.</p>}
      {publicada === "1" && <p role="status" className="text-sm">La localidad ya está disponible.</p>}
    </form>
    {result.error ? <p role="alert">No se pudo cargar el listado de localidades.</p> : <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
      {(result.data ?? []).map((entry) => <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
        <span><strong>{entry.name}</strong> · {entry.province} · {entry.country_code}</span>
        {entry.is_active && entry.is_public ? (
          <div className="flex flex-wrap items-center gap-3">
            <Link className="font-semibold text-primary" href={`/localidades/${encodeURIComponent(entry.slug)}`}>Ver localidad</Link>
            <form action={unpublishLocalityAction}>
              <input type="hidden" name="id" value={entry.id} />
              <button className="rounded-xl border border-border px-3 py-2 font-semibold">Volver a borrador</button>
            </form>
          </div>
        )
          : entry.is_active ? <form action={publishLocalityAction} className="flex items-center gap-3">
            <input type="hidden" name="id" value={entry.id} />
            <span className="text-muted-foreground">Borrador</span>
            <button className="rounded-xl border border-border px-3 py-2 font-semibold">Publicar localidad</button>
          </form> : <span className="text-muted-foreground">Inactiva</span>}
        <form action={setLocalityCoverAction} className="flex w-full flex-wrap items-end gap-2">
          <input type="hidden" name="id" value={entry.id} />
          <label className="min-w-0 flex-1 font-semibold">URL de la foto de portada
            <input className={field} type="url" name="cover" maxLength={2048} defaultValue={entry.cover_image_url ?? ""} />
          </label>
          <button className="rounded-xl border border-border px-3 py-2 font-semibold">Guardar portada</button>
        </form>
      </li>)}
    </ul>}
    <section className="space-y-3 rounded-2xl border border-border bg-card p-5">
      <h2 className="text-xl font-bold">Avisos de viajeros</h2>
      <p>Avisos en el panel habilitados.</p>
      <p>Notificaciones al celular {getTravelerPushConfiguration() ? "configuradas" : "sin configurar"}.</p>
      {!blockedPushJobs.error && Boolean(blockedPushJobs.count) && (
        <p>Pedidos pendientes de envío al celular por falta de configuración: {blockedPushJobs.count}</p>
      )}
      {jobs.error ? <p role="alert">No se pudo cargar el estado de los avisos.</p> : (
        <p>Solicitudes con avisos pendientes de revisar: {jobs.count ?? 0}</p>
      )}
      {avisos === "error" && <p role="alert">Quedaron avisos pendientes. Podés volver a intentar.</p>}
      {avisos === "revisados" && <p role="status">Se revisaron los avisos pendientes del lote.</p>}
      <form action={retryTravelerNoticesAction}>
        <button disabled={!jobs.count} className="rounded-xl border border-border px-3 py-2 font-semibold disabled:opacity-50">Reintentar avisos</button>
      </form>
    </section>
  </main>;
}
