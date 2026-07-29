import Link from "next/link";
import {
  BedDouble,
  BriefcaseBusiness,
  Heart,
  Home,
  LogIn,
  PlusCircle,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0D2B45] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div className="max-w-md">
            <Link
              href="/"
              className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0D2B45]"
              aria-label="Ir al inicio de Descubre Reta"
            >
              <BrandLogo inverse markClassName="size-12" />
            </Link>
            <p className="mt-5 text-sm leading-6 text-white/65">
              Alojamientos y negocios locales para disfrutar Balneario Reta de una manera más simple.
            </p>
          </div>

          <FooterColumn title="Explorar">
            <FooterLink href="/" icon={Home}>Inicio</FooterLink>
            <FooterLink href="/accommodations" icon={BedDouble}>Alojamientos</FooterLink>
            <FooterLink href="/businesses" icon={BriefcaseBusiness}>Negocios</FooterLink>
            <FooterLink href="/favorites" icon={Heart}>Favoritos</FooterLink>
          </FooterColumn>

          <FooterColumn title="Propietarios">
            <FooterLink href="/login" icon={LogIn}>Ingresar</FooterLink>
            <FooterLink href="/register" icon={PlusCircle} accent>
              Publicar establecimiento
            </FooterLink>
          </FooterColumn>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Descubre Reta.</p>
          <p>Descubrí más. Buscá menos.</p>
        </div>
      </div>
    </footer>
  );
}

type FooterColumnProps = { title: string; children: React.ReactNode };

function FooterColumn({ title, children }: FooterColumnProps) {
  return (
    <div>
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-white/45">{title}</h2>
      <nav className="mt-4 flex flex-col items-start gap-3">{children}</nav>
    </div>
  );
}

type FooterLinkProps = {
  href: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  children: React.ReactNode;
  accent?: boolean;
};

function FooterLink({ href, icon: Icon, children, accent = false }: FooterLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 rounded-md text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] ${accent ? "font-semibold text-[#2CB7B2] hover:text-white" : "text-white/65 hover:text-white"}`}
    >
      <Icon className="size-4" aria-hidden={true} />
      {children}
    </Link>
  );
}
