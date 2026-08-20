"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  children?: React.ReactNode;
  onBeforeNavigate?: () => void;
};

export function DashboardTransitionLink({ className, children = "Mi panel", onBeforeNavigate }: Props) {
  const router = useRouter();
  const [entering, setEntering] = useState(false);

  function enterDashboard() {
    if (entering) return;
    onBeforeNavigate?.();
    setEntering(true);
    window.setTimeout(() => router.push("/dashboard"), 850);
  }

  return (
    <>
      <button type="button" onClick={enterDashboard} className={className}>
        <LayoutDashboard className="h-4 w-4 text-[#2CB7B2]" aria-hidden />
        {children}
      </button>

      {entering && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white px-6">
          <div className="flex max-w-sm flex-col items-center text-center animate-[dashboardEnter_.85s_ease-out_both]">
            <BrandLogo markClassName="size-16" textClassName="scale-110 origin-center" />
            <div className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-[#2CB7B2]/15">
              <div className="h-full w-full origin-left bg-[#2CB7B2] animate-[dashboardProgress_.8s_ease-in-out_both]" />
            </div>
            <p className="mt-5 text-lg font-bold text-[#0D2B45]">Entrando a tu panel</p>
            <p className="mt-1 text-sm text-slate-500">Tu espacio para gestionar Descubre.</p>
          </div>
        </div>
      )}
    </>
  );
}
