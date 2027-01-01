import Link from "next/link";
import { redirect } from "next/navigation";
import { createAssistedAccount, resetAssistedPassword } from "@/actions/assistedAccountActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { createClient } from "@/lib/supabase/server";

const field = "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2";
const label = "block text-sm font-semibold text-foreground";

export default async function AssistedAccountPage({ searchParams }: {
  searchParams: Promise<{ account?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles")
    .select("role, account_status").eq("id", user.id).maybeSingle();
  if (profile?.role !== "admin" || profile.account_status !== "active") redirect("/dashboard");

  const { account, error } = await searchParams;

  return (
    <section className="mx-auto max-w-xl space-y-5 rounded-2xl border border-border bg-card p-6">
      <Link href="/dashboard/admin/accounts" className="text-sm font-semibold text-primary">Volver a cuentas</Link>
      <h1 className="text-2xl font-bold">{account ? "Restablecer contraseña" : "Crear cuenta con usuario"}</h1>
      {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      <form action={account ? resetAssistedPassword : createAssistedAccount} className="space-y-4">
        {account ? (
          <input type="hidden" name="account" value={account} />
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={label}>Nombre <input name="firstName" required maxLength={80} className={field} /></label>
              <label className={label}>Apellido <input name="lastName" required maxLength={80} className={field} /></label>
            </div>
            <label className={label}>Nombre de usuario
              <input name="username" required minLength={3} maxLength={32} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="Ej. marta_reta" className={field} />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">Usá letras, números, guion o guion bajo.</span>
            </label>
            <label className={label}>Categoría del plan anual
              <select name="type" defaultValue="individual:different" className={field}>
                <option value="individual:different">Alojamientos individuales</option>
                <option value="individual:same">Dos alojamientos en la misma ubicación</option>
                <option value="complex">Complejo</option>
                <option value="business:different">Negocios independientes</option>
                <option value="business:same-brand">Sucursales de una misma marca</option>
                <option value="service:different">Prestadores independientes</option>
                <option value="service:same-provider">Ubicaciones del mismo prestador</option>
              </select>
            </label>
            <label className={label}>Cantidad
              <input name="units" type="number" min={1} max={999} defaultValue={1} required className={field} />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">Para un complejo, indicá al menos 3 unidades en el primero.</span>
            </label>
            <label className={label}>Unidades de los complejos adicionales (opcional)
              <input name="additionalComplexUnits" type="text" placeholder="Ej. 3, 5" className={field} />
              <span className="mt-1 block text-xs font-normal text-muted-foreground">Separá por comas las unidades de cada complejo adicional. Cada complejo adicional tiene un 10% de descuento sobre su tarifa anual.</span>
            </label>
          </>
        )}
        <label className={label}>Contraseña
          <input name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required className={field} />
        </label>
        <AuthSubmitButton idleLabel={account ? "Guardar nueva contraseña" : "Crear cuenta"} pendingLabel="Guardando..." />
      </form>
    </section>
  );
}
