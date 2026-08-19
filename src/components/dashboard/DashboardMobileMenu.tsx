"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import type { EstablishmentCategory } from "@/lib/pricing";

type DashboardMobileMenuProps = {
  userName?: string | null;
  isAdmin?: boolean;
  allowedCategories?: EstablishmentCategory[];
};

export function DashboardMobileMenu({
  userName,
  isAdmin = false,
  allowedCategories = [],
}: DashboardMobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  function closeMenu(): void {
    setIsOpen(false);
  }

  function handleNavigationClick(
    event: React.MouseEvent<HTMLDivElement>,
  ): void {
    const target = event.target as HTMLElement;
    const link = target.closest("a");

    if (link) {
      closeMenu();
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div>
          <p className="text-lg font-bold tracking-tight text-[#0D2B45]">
            Descubre
          </p>

          <p className="text-xs text-slate-500">
            Panel de gestión
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0D2B45] shadow-sm transition hover:bg-slate-50"
          aria-label="Abrir menú del dashboard"
          aria-expanded={isOpen}
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {isOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={closeMenu}
            className="absolute inset-0 bg-[#0D2B45]/60 backdrop-blur-sm"
          />

          <div
            className="relative h-dvh w-72 max-w-[85vw] shadow-2xl"
            onClickCapture={handleNavigationClick}
          >
            <button
              type="button"
              onClick={closeMenu}
              className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#127D8B] text-white shadow-sm transition hover:bg-[#0F6975]"
              aria-label="Cerrar menú del dashboard"
            >
              <X className="h-5 w-5" />
            </button>

            <DashboardSidebar
              userName={userName}
              isAdmin={isAdmin}
              allowedCategories={allowedCategories}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}