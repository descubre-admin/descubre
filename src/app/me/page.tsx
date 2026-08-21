import Image from "next/image";
import Link from "next/link";
import { Heart, Info, LogIn, MessageCircle, Store, UserRound } from "lucide-react";
import { DashboardTransitionLink } from "@/components/layout/DashboardTransitionLink";
import { PwaInstallButton } from "@/components/shared/PwaInstallButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { createClient } from "@/lib/supabase/server";

export default async function MePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("first_name, avatar_path")
        .eq("id", user.id)
        .maybeSingle<{
          first_name: string;
          avatar_path: string | null;
        }>()
    : { data: null };

  const firstName =
    profile?.first_name?.trim() ||
    String(user?.user_metadata?.first_name ?? "").trim();

  const avatarUrl = profile?.avatar_path
    ? supabase.storage
        .from("profile-images")
        .getPublicUrl(profile.avatar_path).data.publicUrl
    : null;

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-2xl px-4 pb-28 pt-8 sm:px-6 lg:pb-10">
      <section className="rounded-3xl border border-[#0D2B45]/10 bg-white p-5 shadow-sm dark:bg-card">
        <div className="flex items-center gap-4">
          <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#2CB7B2]/12 text-[#168E8A]">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt={firstName ? `Foto de ${firstName}` : "Foto de perfil"}
                fill
                sizes="56px"
                className="object-cover"
              />
            ) : (
              <UserRound className="h-7 w-7" />
            )}
          </div>
          <div>
            <p className="text-xl font-bold text-[#0D2B45] dark:text-foreground">{user ? `Hola${firstName ? `, ${firstName}` : ""}` : "Tu espacio en Descubre"}</p>
            <p className="mt-1 text-sm text-slate-500">{user ? "Accedé a tu cuenta y a tus herramientas." : "Ingresá para administrar tus publicaciones."}</p>
          </div>
        </div>

        <div className="mt-6 divide-y divide-slate-100">
          {user ? (
            <DashboardTransitionLink className="flex w-full items-center gap-3 py-4 text-left font-semibold text-[#0D2B45] hover:text-[#168E8A] dark:text-foreground" />
          ) : (
            <Link href="/login" className="flex items-center gap-3 py-4 font-semibold text-[#0D2B45] dark:text-foreground"><LogIn className="h-5 w-5 text-[#2CB7B2]" />Ingresar</Link>
          )}
          <Link href="/favorites" className="flex items-center gap-3 py-4 font-semibold text-[#0D2B45] dark:text-foreground"><Heart className="h-5 w-5 text-[#2CB7B2]" />Mis favoritos</Link>
          <Link href="/pricing#planes" className="flex items-center gap-3 py-4 font-semibold text-[#0D2B45] dark:text-foreground"><Store className="h-5 w-5 text-[#2CB7B2]" />Publicá en Descubre</Link>
          <Link href="/contacto" className="flex items-center gap-3 py-4 font-semibold text-[#0D2B45] dark:text-foreground"><MessageCircle className="h-5 w-5 text-[#2CB7B2]" />Contacto</Link>
          <div className="py-2"><ThemeToggle /></div>
          <Link href="/terminos" className="flex items-center gap-3 py-4 font-semibold text-[#0D2B45] dark:text-foreground"><Info className="h-5 w-5 text-[#2CB7B2]" />Términos y condiciones</Link>
        </div>
      </section>

      <div className="mt-5">
        <PwaInstallButton />
      </div>
    </main>
  );
}
