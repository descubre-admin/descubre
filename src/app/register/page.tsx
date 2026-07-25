import Link from "next/link";

import { register } from "@/actions/authActions";

type RegisterPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const { error } = await searchParams;

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-16">
      <div className="w-full rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
          Descubre
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950">
          Crear cuenta
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Registrate para publicar y administrar tus establecimientos.
        </p>

        {error && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form action={register} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="firstName"
              className="text-sm font-medium text-slate-700"
            >
              Nombre
            </label>

            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              required
              className="mt-2 w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="text-sm font-medium text-slate-700"
            >
              Apellido
            </label>

            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              required
              className="mt-2 w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="text-sm font-medium text-slate-700"
            >
              Correo electrónico
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="mt-2 w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-sky-600"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="text-sm font-medium text-slate-700"
            >
              Contraseña
            </label>

            <input
              id="password"
              name="password"
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              className="mt-2 w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-sky-600"
            />

            <p className="mt-2 text-xs text-slate-500">
              Debe tener al menos 8 caracteres.
            </p>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-slate-950 px-4 py-3 font-medium text-white transition hover:bg-slate-800"
          >
            Crear cuenta
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          ¿Ya tenés una cuenta?{" "}
          <Link
            href="/login"
            className="font-semibold text-sky-700 hover:underline"
          >
            Iniciar sesión
          </Link>
        </p>
      </div>
    </section>
  );
}