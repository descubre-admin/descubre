"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function register(formData: FormData) {
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!firstName || !lastName || !email || !password) {
    redirect(
      "/register?error=Todos los campos son obligatorios.",
    );
  }

  if (password.length < 8) {
    redirect(
      "/register?error=La contraseña debe tener al menos 8 caracteres.",
    );
  }
  
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    throw new Error("NEXT_PUBLIC_SITE_URL is not configured.");
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm`,
      data: {
        first_name: firstName,
        last_name: lastName,
      },
    },
  });

  if (error) {
    redirect(
      `/register?error=${encodeURIComponent(error.message)}`,
    );
  }

  redirect(
    "/login?message=Revisá tu correo para confirmar la cuenta.",
  );
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect(
      "/login?error=Ingresá tu correo y contraseña.",
    );
  }

  const supabase = await createClient();

  const { error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) {
    redirect(
      "/login?error=El correo o la contraseña no son correctos.",
    );
  }

  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/");
}