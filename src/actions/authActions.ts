"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

function getFormValue(
  formData: FormData,
  fieldName: string,
): string {
  return String(formData.get(fieldName) ?? "").trim();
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

  if (
    !firstName ||
    !lastName ||
    !email ||
    !password
  ) {
    redirect(
      "/register?error=Todos los campos son obligatorios.",
    );
  }

  if (password.length < 8) {
    redirect(
      "/register?error=La contraseña debe tener al menos 8 caracteres.",
    );
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL is not configured.",
    );
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${siteUrl}/auth/confirm`,
        data: {
          first_name: firstName,
          last_name: lastName,
        },
      },
    });

  if (error) {
    console.error(
      "Could not register user:",
      error,
    );

    redirect(
      "/register?error=No pudimos crear tu cuenta. Verificá los datos e intentá nuevamente.",
    );
  }

  redirect(
    "/login?message=Revisá tu correo para confirmar la cuenta.",
  );
}

function getSafeRedirectPath(value: string): string {
  if (!value.startsWith("/") || value.startsWith("//")) {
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
  const redirectPath = getSafeRedirectPath(
    getFormValue(formData, "next"),
  );

  if (!email || !password) {
    const params = new URLSearchParams({
      error: "Ingresá tu correo y contraseña.",
      next: redirectPath,
    });

    redirect(`/login?${params.toString()}`);
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) {
    console.error(
      "Could not sign in user:",
      error,
    );

    const params = new URLSearchParams({
      error: "El correo o la contraseña no son correctos.",
      next: redirectPath,
    });

    redirect(`/login?${params.toString()}`);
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