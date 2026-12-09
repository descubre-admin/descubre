"use server";

import { redirect } from "next/navigation";
import { getAssistedLoginEmail, getAssistedUsername, normalizeAssistedUsername } from "@/lib/assistedUsername";
import { getLegacyPlanIdForCustomPlan, parseCustomPlan, serializeCustomPlan } from "@/lib/customPlan";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const accountsPath = "/dashboard/admin/accounts";
const formPath = accountsPath + "/assisted";

async function requireActiveAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles")
    .select("role, account_status").eq("id", user.id).maybeSingle();

  if (profile?.role !== "admin" || profile.account_status !== "active") redirect("/dashboard");
  return user.id;
}

function back(error: string, account?: string): never {
  const params = new URLSearchParams({ error });
  if (account) params.set("account", account);
  redirect(formPath + "?" + params.toString());
}

function readPassword(form: FormData, account?: string) {
  const password = String(form.get("password") ?? "");
  if (password.length < 8 || new TextEncoder().encode(password).length > 72) {
    back("Usá una contraseña de al menos 8 caracteres y hasta 72 bytes.", account);
  }
  return password;
}

export async function createAssistedAccount(form: FormData): Promise<never> {
  await requireActiveAdmin();

  const username = normalizeAssistedUsername(String(form.get("username") ?? ""));
  const firstName = String(form.get("firstName") ?? "").trim();
  const lastName = String(form.get("lastName") ?? "").trim();
  const password = readPassword(form);
  const type = String(form.get("type") ?? "");
  const units = String(form.get("units") ?? "").trim();
  const [category, relation] = type.split(":");
  const additionalUnits = String(form.get("additionalComplexUnits") ?? "").trim();
  const additionalComplexes = additionalUnits ? additionalUnits.split(",").map((units) => units.trim()) : [];
  if (additionalComplexes.length > 0 && (type !== "complex" || additionalComplexes.some((units) => !/^[0-9]{1,3}$/.test(units)))) {
    back("Para agregar complejos, elegí la categoría Complejo e ingresá sus unidades separadas por comas.");
  }
  if (type === "individual:same" && units !== "2") back("Para alojamientos en la misma ubicación, elegí 2 unidades.");
  const firstModule = [category, units, relation].filter(Boolean).join(":");
  const modules = parseCustomPlan([firstModule, ...additionalComplexes.map((units) => `complex:${units}`)].join(","));
  if (!username) back("El usuario debe tener entre 3 y 32 caracteres. Usá letras sin tildes, números, guion o guion bajo.");
  if (!firstName || !lastName || firstName.length > 80 || lastName.length > 80) back("Ingresá el nombre y el apellido.");
  if (!/^[0-9]{1,3}$/.test(units) || !modules || modules.length !== 1 + additionalComplexes.length) back("Revisá la categoría y la cantidad de publicaciones.");

  const { error } = await createAdminClient().auth.admin.createUser({
    email: getAssistedLoginEmail(username),
    email_confirm: true,
    password,
    app_metadata: { assisted_username: username },
    user_metadata: {
      first_name: firstName,
      last_name: lastName,
      selected_plan_id: getLegacyPlanIdForCustomPlan(modules),
      billing_period: "annual",
      custom_plan_config: serializeCustomPlan(modules),
      custom_plan_version: "1",
    },
  });

  if (error) {
    if (error.code === "email_exists" || error.code === "user_already_exists") back("Ese nombre de usuario ya está en uso.");
    back("No pudimos crear la cuenta. Revisá los datos y volvé a intentar.");
  }

  redirect(accountsPath + "?" + new URLSearchParams({ message: "Cuenta creada. Usuario: " + username }));
}

export async function resetAssistedPassword(form: FormData): Promise<never> {
  const actingAdmin = await requireActiveAdmin();
  const account = String(form.get("account") ?? "");
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(account) || account === actingAdmin) {
    back("La cuenta seleccionada no es válida.");
  }

  const password = readPassword(form, account);
  const admin = createAdminClient();
  const [{ data: auth, error: authError }, { data: profile }] = await Promise.all([
    admin.auth.admin.getUserById(account),
    admin.from("profiles").select("role").eq("id", account).maybeSingle(),
  ]);
  const username = getAssistedUsername(auth?.user?.email);
  if (authError || !username || auth?.user?.app_metadata.assisted_username !== username || profile?.role !== "owner") {
    back("Sólo podés restablecer contraseñas de cuentas con usuario creadas desde el panel.");
  }

  const { error } = await admin.auth.admin.updateUserById(account, { password });
  if (error) back("No pudimos restablecer la contraseña.", account);
  redirect(accountsPath + "?" + new URLSearchParams({ message: "Contraseña restablecida para " + username + "." }));
}
