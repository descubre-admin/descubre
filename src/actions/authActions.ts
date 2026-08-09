"use server";

import { redirect } from "next/navigation";

import {
  getPricingPlan,
  isBillingPeriod,
} from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";

function getFormValue(
  formData: FormData,
  fieldName: string,
): string {
  return String(
    formData.get(fieldName) ?? "",
  ).trim();
}

function getRegisterErrorMessage(
  errorCode: string | undefined,
): string {
  switch (errorCode) {
    case "email_address_invalid":
      return "Ingresá una dirección de correo electrónico válida.";

    case "user_already_exists":
    case "email_exists":
      return "Ya existe una cuenta registrada con ese correo electrónico.";

    case "weak_password":
      return "La contraseña no cumple con los requisitos de seguridad.";

    case "signup_disabled":
    case "email_provider_disabled":
      return "El registro por correo no está disponible temporalmente.";

    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Se realizaron demasiados intentos. Esperá unos minutos y volvé a probar.";

    default:
      return "No pudimos crear tu cuenta. Verificá los datos e intentá nuevamente.";
  }
}

function getRegisterRedirect(
  error: string,
  planId: string,
  billing: string,
): string {
  const params = new URLSearchParams({
    error,
    plan: planId,
    billing,
  });

  return `/register?${params.toString()}`;
}

export async function register(
  formData: FormData,
): Promise<never> {
  const firstName = getFormValue(
    formData,
    "firstName",
  );

  const lastName = getFormValue(
    formData,
    "lastName",
  );

  const email = getFormValue(
    formData,
    "email",
  ).toLowerCase();

  const password = String(
    formData.get("password") ?? "",
  );

  const planValue = getFormValue(
    formData,
    "plan",
  );

  const billingValue = getFormValue(
    formData,
    "billing",
  );

  const selectedPlan =
    getPricingPlan(planValue);

  const billingPeriod =
    isBillingPeriod(billingValue)
      ? billingValue
      : undefined;

  if (!selectedPlan || !billingPeriod) {
    redirect("/pricing#planes");
  }

  if (
    !firstName ||
    !lastName ||
    !email ||
    !password
  ) {
    redirect(
      getRegisterRedirect(
        "Todos los campos son obligatorios.",
        selectedPlan.id,
        billingPeriod,
      ),
    );
  }

  if (password.length < 8) {
    redirect(
      getRegisterRedirect(
        "La contraseña debe tener al menos 8 caracteres.",
        selectedPlan.id,
        billingPeriod,
      ),
    );
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          selected_plan_id:
            selectedPlan.id,
          billing_period:
            billingPeriod,
        },
      },
    });

  if (error) {
    console.error(
      "Could not register user:",
      error,
    );

    redirect(
      getRegisterRedirect(
        getRegisterErrorMessage(
          error.code,
        ),
        selectedPlan.id,
        billingPeriod,
      ),
    );
  }

  redirect("/dashboard");
}

function getSafeRedirectPath(
  value: string,
): string {
  if (
    !value.startsWith("/") ||
    value.startsWith("//")
  ) {
    return "/dashboard";
  }

  return value;
}

export async function login(
  formData: FormData,
): Promise<never> {
  const email = getFormValue(
    formData,
    "email",
  ).toLowerCase();

  const password = String(
    formData.get("password") ?? "",
  );

  const redirectPath =
    getSafeRedirectPath(
      getFormValue(
        formData,
        "next",
      ),
    );

  if (!email || !password) {
    const params =
      new URLSearchParams({
        error:
          "Ingresá tu correo y contraseña.",
        next: redirectPath,
      });

    redirect(
      `/login?${params.toString()}`,
    );
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth
      .signInWithPassword({
        email,
        password,
      });

  if (error) {
    console.error(
      "Could not sign in user:",
      error,
    );

    const params =
      new URLSearchParams({
        error:
          "El correo o la contraseña no son correctos.",
        next: redirectPath,
      });

    redirect(
      `/login?${params.toString()}`,
    );
  }

  redirect(redirectPath);
}

export async function logout(): Promise<never> {
  const supabase = await createClient();

  const { error } =
    await supabase.auth.signOut();

  if (error) {
    console.error(
      "Could not sign out user:",
      error,
    );
  }

  redirect("/");
}