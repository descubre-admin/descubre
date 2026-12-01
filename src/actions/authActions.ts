"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { getAssistedLoginEmail, getAssistedUsername, normalizeAssistedUsername } from "@/lib/assistedUsername";
import { getSafeRedirectPath } from "@/lib/authRedirect";
import {
  getLegacyPlanIdForCustomPlan,
  parseCustomPlan,
  serializeCustomPlan,
} from "@/lib/customPlan";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/siteUrl";

function getFormValue(
  formData: FormData,
  fieldName: string,
): string {
  return String(formData.get(fieldName) ?? "").trim();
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
  config: string,
  billing: string,
): string {
  const params = new URLSearchParams({
    error,
    config,
    billing,
  });

  return `/register?${params.toString()}`;
}

export async function register(
  formData: FormData,
): Promise<never> {
  const firstName = getFormValue(formData, "firstName");
  const lastName = getFormValue(formData, "lastName");
  const email = getFormValue(formData, "email").toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(
    formData.get("confirmPassword") ?? "",
  );
  const configValue = getFormValue(formData, "config");
  const billingValue = getFormValue(formData, "billing");
  const legalAccepted = getFormValue(formData, "legalAccepted") === "yes";

  const selectedModules = parseCustomPlan(configValue);
  const billingPeriod = billingValue === "annual" ? billingValue : undefined;

  if (!selectedModules || !billingPeriod) {
    redirect("/pricing#planes");
  }

  const serializedPlan = serializeCustomPlan(selectedModules);
  const legacyPlanId = getLegacyPlanIdForCustomPlan(selectedModules);

  if (!firstName || !lastName || !email || !password) {
    redirect(
      getRegisterRedirect(
        "Todos los campos son obligatorios.",
        serializedPlan,
        billingPeriod,
      ),
    );
  }

  if (getAssistedUsername(email)) {
    redirect(getRegisterRedirect("Ingresá un correo electrónico válido.", serializedPlan, billingPeriod));
  }

  if (!legalAccepted) {
    redirect(
      getRegisterRedirect(
        "Para crear tu cuenta tenés que aceptar los Términos y declarar que leíste la Política de Privacidad.",
        serializedPlan,
        billingPeriod,
      ),
    );
  }

  if (password.length < 8) {
    redirect(
      getRegisterRedirect(
        "La contraseña debe tener al menos 8 caracteres.",
        serializedPlan,
        billingPeriod,
      ),
    );
  }

  if (password !== confirmPassword) {
    redirect(
      getRegisterRedirect(
        "Las contraseñas no coinciden.",
        serializedPlan,
        billingPeriod,
      ),
    );
  }

  const supabase = await createClient();
  const origin = getSiteUrl().origin;

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/dashboard`,
      data: {
        first_name: firstName,
        last_name: lastName,
        selected_plan_id: legacyPlanId,
        billing_period: billingPeriod,
        custom_plan_config: serializedPlan,
        custom_plan_version: "1",
        terms_accepted_at: new Date().toISOString(),
        terms_version: "2026-08-17",
        privacy_acknowledged_at: new Date().toISOString(),
        privacy_version: "2026-08-17",
      },
    },
  });

  if (error) {
    console.error("Could not register user:", error);

    redirect(
      getRegisterRedirect(
        getRegisterErrorMessage(error.code),
        serializedPlan,
        billingPeriod,
      ),
    );
  }

  if (!data.session) {
    const params = new URLSearchParams({
      message:
        "Te enviamos un correo para confirmar tu cuenta. Revisá tu bandeja de entrada y luego continuá con la verificación por WhatsApp.",
    });
    redirect(`/login?${params.toString()}`);
  }

  redirect("/dashboard");
}

export async function login(
  formData: FormData,
): Promise<never> {
  const identifier = getFormValue(formData, "email").toLowerCase();
  const username = normalizeAssistedUsername(identifier);
  const email = username ? getAssistedLoginEmail(username) : identifier;
  const password = String(formData.get("password") ?? "");
  const redirectPath = getSafeRedirectPath(
    getFormValue(formData, "next"),
  );

  if (!email || !password) {
    const params = new URLSearchParams({
      error: "Ingresá tu usuario o correo y tu contraseña.",
      next: redirectPath,
    });

    redirect(`/login?${params.toString()}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error("Could not sign in user:", error);

    const params = new URLSearchParams({
      error: "Los datos de acceso no son correctos.",
      next: redirectPath,
    });

    redirect(`/login?${params.toString()}`);
  }

  redirect(redirectPath);
}

export async function requestPasswordReset(
  formData: FormData,
): Promise<never> {
  const email = getFormValue(formData, "email").toLowerCase();

  if (!email) {
    redirect(
      "/forgot-password?error=Ingresá tu correo electrónico.",
    );
  }

  const supabase = await createClient();
  const origin = getSiteUrl().origin;
  const { error } = getAssistedUsername(email) ? { error: null } : await supabase.auth.resetPasswordForEmail(
    email,
    {
      redirectTo: `${origin}/auth/confirm?next=/update-password`,
    },
  );

  if (error) {
    console.error("Could not request password reset:", error);
  }

  const params = new URLSearchParams({
    message:
      "Si existe una cuenta con ese correo, te enviamos un enlace para cambiar la contraseña.",
  });
  redirect(`/login?${params.toString()}`);
}

export async function updatePassword(
  formData: FormData,
): Promise<never> {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(
    formData.get("confirmPassword") ?? "",
  );

  if (password.length < 8) {
    redirect(
      "/update-password?error=La contraseña debe tener al menos 8 caracteres.",
    );
  }

  if (password !== confirmPassword) {
    redirect(
      "/update-password?error=Las contraseñas no coinciden.",
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      "/login?error=El enlace de recuperación venció o ya fue utilizado.",
    );
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    console.error("Could not update password:", error);
    redirect(
      "/update-password?error=No pudimos cambiar la contraseña. Solicitá un nuevo enlace e intentá otra vez.",
    );
  }

  redirect(
    "/dashboard?section=configuracion&message=Contraseña actualizada correctamente.",
  );
}

export async function updateProfile(
  formData: FormData,
): Promise<never> {
  const firstName = getFormValue(formData, "firstName");
  const lastName = getFormValue(formData, "lastName");

  if (firstName.length < 2 || lastName.length < 2) {
    redirect(
      "/dashboard?section=configuracion&error=Ingresá un nombre y apellido válidos.",
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: firstName,
      last_name: lastName,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    console.error("Could not update profile:", error);
    redirect(
      "/dashboard?section=configuracion&error=No pudimos actualizar tus datos.",
    );
  }

  revalidatePath("/dashboard");
  redirect(
    "/dashboard?section=configuracion&message=Datos actualizados correctamente.",
  );
}



const PROFILE_IMAGE_BUCKET = "profile-images";
const MAX_PROFILE_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_PROFILE_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function updateProfilePhoto(
  formData: FormData,
): Promise<never> {
  const image = formData.get("profileImage");

  if (!(image instanceof File) || image.size === 0) {
    redirect(
      "/dashboard?section=configuracion&error=Seleccioná una imagen para tu perfil.",
    );
  }

  if (!ALLOWED_PROFILE_IMAGE_TYPES.has(image.type)) {
    redirect(
      "/dashboard?section=configuracion&error=Usá una imagen JPG, PNG o WebP.",
    );
  }

  if (image.size > MAX_PROFILE_IMAGE_SIZE) {
    redirect(
      "/dashboard?section=configuracion&error=La foto de perfil no puede superar los 5 MB.",
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error: profileReadError } = await supabase
    .from("profiles")
    .select("avatar_path")
    .eq("id", user.id)
    .maybeSingle<{ avatar_path: string | null }>();

  if (profileReadError) {
    console.error("Could not load current profile image:", profileReadError);
    redirect(
      "/dashboard?section=configuracion&error=No pudimos leer tu foto de perfil actual.",
    );
  }

  const extension =
    image.type === "image/png"
      ? "png"
      : image.type === "image/webp"
        ? "webp"
        : "jpg";

  const storagePath = `${user.id}/${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from(PROFILE_IMAGE_BUCKET)
    .upload(storagePath, image, {
      upsert: false,
      contentType: image.type,
      cacheControl: "31536000",
    });

  if (uploadError) {
    console.error("Could not upload profile image:", uploadError);
    redirect(
      "/dashboard?section=configuracion&error=No pudimos subir la foto de perfil.",
    );
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      avatar_path: storagePath,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (profileError) {
    console.error("Could not save profile image:", profileError);

    await supabase.storage
      .from(PROFILE_IMAGE_BUCKET)
      .remove([storagePath]);

    redirect(
      "/dashboard?section=configuracion&error=No pudimos guardar la foto en tu perfil.",
    );
  }

  if (profile?.avatar_path) {
    const { error: removeOldError } = await supabase.storage
      .from(PROFILE_IMAGE_BUCKET)
      .remove([profile.avatar_path]);

    if (removeOldError) {
      console.error("Could not remove previous profile image:", removeOldError);
    }
  }

  revalidatePath("/dashboard");
  updateTag("public-content");

  redirect(
    "/dashboard?section=configuracion&message=Foto de perfil actualizada correctamente.",
  );
}

export async function changePasswordFromDashboard(
  formData: FormData,
): Promise<never> {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(
    formData.get("confirmPassword") ?? "",
  );

  if (password.length < 8) {
    redirect(
      "/dashboard?section=configuracion&error=La contraseña debe tener al menos 8 caracteres.",
    );
  }

  if (password !== confirmPassword) {
    redirect(
      "/dashboard?section=configuracion&error=Las contraseñas no coinciden.",
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    console.error("Could not change password:", error);
    redirect(
      "/dashboard?section=configuracion&error=No pudimos cambiar la contraseña.",
    );
  }

  redirect(
    "/dashboard?section=configuracion&message=Contraseña actualizada correctamente.",
  );
}

export async function logout(): Promise<never> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Could not sign out user:", error);
  }

  redirect("/");
}
