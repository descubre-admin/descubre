"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

type SiteChromeProps = {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
};

export function SiteChrome({
  children,
  header,
  footer,
}: SiteChromeProps) {
  const pathname = usePathname();

  const isDashboard =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/");

  const isPublicPortfolio =
    pathname === "/p" ||
    pathname.startsWith("/p/");

  const isPublicFlyer =
    pathname === "/offers" ||
    pathname.startsWith("/offers/");

  const isPublicMenu =
    pathname === "/menu" ||
    pathname.startsWith("/menu/");

  if (isDashboard || isPublicPortfolio || isPublicFlyer || isPublicMenu) {
    return <>{children}</>;
  }

  return (
    <>
      {header}

      <div className="flex-1 pb-[92px] xl:pb-0">
        {children}
      </div>

      {footer}
      <MobileBottomNav />
    </>
  );
}