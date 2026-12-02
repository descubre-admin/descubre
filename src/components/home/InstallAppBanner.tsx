import { Smartphone } from "lucide-react";

import { PwaInstallButton } from "@/components/shared/PwaInstallButton";

export function InstallAppBanner() {
  return (
    <section data-nosnippet="" className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-5 rounded-3xl border border-[#2CB7B2]/20 bg-[#EAF8F7] p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#0D2B45] shadow-sm">
            <Smartphone className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <p className="text-lg font-bold text-[#0D2B45]">Llevá Descubre con vos</p>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
              Instalá Descubre Reta en tu celular y entrá a alojamientos, negocios,
              servicios y promociones como una app.
            </p>
          </div>
        </div>

        <PwaInstallButton className="shrink-0" />
      </div>
    </section>
  );
}
