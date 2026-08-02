import type { ReactNode } from "react";

import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardMobileMenu } from "@/components/dashboard/DashboardMobileMenu";

type DashboardLayoutProps = {
  children: ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  return (
  <div className="min-h-screen bg-slate-50">
    <DashboardMobileMenu />

    <div className="flex min-h-screen">
    <div className="hidden shrink-0 lg:block">
      <DashboardSidebar />
    </div>

    <main className="min-w-0 flex-1">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </div>
    </main>
  </div>
  </div>
);
}