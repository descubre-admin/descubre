import Image from "next/image";
import {
  KeyRound,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  changePasswordFromDashboard,
  updateProfile,
  updateProfilePhoto,
} from "@/actions/authActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { getPlanLabel } from "@/lib/planPermissions";
import type {
  BillingPeriod,
  PricingPlanId,
} from "@/lib/pricing";

type AccountSettingsSectionProps = {
  firstName: string;
  lastName: string;
  email: string;
  planId: PricingPlanId | null;
  billingPeriod: BillingPeriod | null;
  avatarUrl?: string | null;
  message?: string;
  error?: string;
};

const inputClassName =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-[#0D2B45] outline-none transition focus:border-[#127D8B] focus:ring-4 focus:ring-[#127D8B]/10";

export function AccountSettingsSection({
  firstName,
  lastName,
  email,
  planId,
  billingPeriod,
  avatarUrl,
  message,
  error,
}: AccountSettingsSectionProps) {
  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
          Mi cuenta
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
          Configuración
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          Administrá tus datos personales y la seguridad de acceso a Descubre.
        </p>

        {message ? (
          <div role="status" className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {message}
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-cyan-50 text-[#127D8B]">
                  <UserRound className="size-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[#0D2B45]">Datos personales</h2>
                  <p className="text-sm text-slate-500">El correo no se modifica desde esta pantalla.</p>
                </div>
              </div>

              <form
                action={updateProfilePhoto}
                className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center"
              >
                <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-cyan-100 text-[#127D8B]">
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt="Foto de perfil"
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : (
                    <UserRound className="size-8" aria-hidden />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="profileImage"
                    className="text-sm font-semibold text-[#0D2B45]"
                  >
                    Foto de perfil
                  </label>
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Se mostrará en la tarjeta de anfitrión. JPG, PNG o WebP, hasta 5 MB.
                  </p>
                  <input
                    id="profileImage"
                    name="profileImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    className="mt-3 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0D2B45] file:px-3 file:py-2 file:font-semibold file:text-white"
                  />
                </div>

                <div className="sm:w-fit">
                  <AuthSubmitButton
                    idleLabel="Guardar foto"
                    pendingLabel="Subiendo..."
                  />
                </div>
              </form>

              <form action={updateProfile} className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="text-sm font-semibold text-[#0D2B45]">Nombre</label>
                  <input id="firstName" name="firstName" type="text" minLength={2} defaultValue={firstName} required className={inputClassName} />
                </div>
                <div>
                  <label htmlFor="lastName" className="text-sm font-semibold text-[#0D2B45]">Apellido</label>
                  <input id="lastName" name="lastName" type="text" minLength={2} defaultValue={lastName} required className={inputClassName} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="accountEmail" className="text-sm font-semibold text-[#0D2B45]">Correo electrónico</label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
                    <input id="accountEmail" type="email" value={email} readOnly className={`${inputClassName} pl-10 text-slate-500`} />
                  </div>
                </div>
                <div className="sm:col-span-2 sm:w-fit">
                  <AuthSubmitButton idleLabel="Guardar datos" pendingLabel="Guardando..." />
                </div>
              </form>
            </section>

            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                  <KeyRound className="size-5" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-[#0D2B45]">Cambiar contraseña</h2>
                  <p className="text-sm text-slate-500">Usá al menos 8 caracteres.</p>
                </div>
              </div>

              <form action={changePasswordFromDashboard} className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="settingsPassword" className="text-sm font-semibold text-[#0D2B45]">Nueva contraseña</label>
                  <input id="settingsPassword" name="password" type="password" minLength={8} autoComplete="new-password" required className={inputClassName} />
                </div>
                <div>
                  <label htmlFor="settingsConfirmPassword" className="text-sm font-semibold text-[#0D2B45]">Confirmar contraseña</label>
                  <input id="settingsConfirmPassword" name="confirmPassword" type="password" minLength={8} autoComplete="new-password" required className={inputClassName} />
                </div>
                <div className="sm:col-span-2 sm:w-fit">
                  <AuthSubmitButton idleLabel="Cambiar contraseña" pendingLabel="Actualizando..." />
                </div>
              </form>
            </section>
          </div>

          <aside className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <ShieldCheck className="size-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#0D2B45]">Cuenta activa</h2>
                <p className="text-sm text-slate-500">Verificación manual aprobada</p>
              </div>
            </div>

            <dl className="mt-6 space-y-4 text-sm">
              <div>
                <dt className="text-slate-500">Plan</dt>
                <dd className="mt-1 font-semibold text-[#0D2B45]">{getPlanLabel(planId)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Facturación elegida</dt>
                <dd className="mt-1 font-semibold text-[#0D2B45]">
                  {billingPeriod === "annual" ? "Anual" : billingPeriod === "monthly" ? "Mensual" : "—"}
                </dd>
              </div>
            </dl>

            <p className="mt-6 border-t border-slate-100 pt-5 text-xs leading-5 text-slate-500">
              La gestión de pagos y cambios de plan se habilitará cuando integremos la facturación. Por ahora esta pantalla no modifica permisos comerciales.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
