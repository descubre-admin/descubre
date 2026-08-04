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
    <footer className="w-full overflow-x-clip border-t border-white/10 bg-[#0D2B45] text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid min-w-0 grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-10">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex max-w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0D2B45]"
              aria-label="Ir al inicio de Descubre Reta"
            >
              <BrandLogo
                inverse
                markClassName="size-10 sm:size-12"
              />
            </Link>

            <p className="mt-5 max-w-md break-words text-sm leading-6 text-white/65">
              Alojamientos y negocios locales para disfrutar Balneario Reta de
              una manera más simple.
            </p>
          </div>

          <FooterColumn title="Explorar">
            <FooterLink href="/" icon={Home}>
              Inicio
            </FooterLink>

            <FooterLink
              href="/accommodations"
              icon={BedDouble}
            >
              Alojamientos
            </FooterLink>

            <FooterLink
              href="/businesses"
              icon={BriefcaseBusiness}
            >
              Negocios
            </FooterLink>

            <FooterLink
              href="/favorites"
              icon={Heart}
            >
              Favoritos
            </FooterLink>
          </FooterColumn>

          <FooterColumn title="Propietarios">
            <FooterLink
              href="/login"
              icon={LogIn}
            >
              Ingresar
            </FooterLink>

            <FooterLink
              href="/register"
              icon={PlusCircle}
              accent
            >
              Publicar establecimiento
            </FooterLink>
          </FooterColumn>
        </div>

        <div className="mt-10 flex min-w-0 flex-col gap-2 border-t border-white/10 pt-6 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="min-w-0 break-words">
            © {new Date().getFullYear()} Descubre Reta.
          </p>

          <p className="min-w-0 break-words">
            Descubrí más. Buscá menos.
          </p>
        </div>
      </div>
    </footer>
  );
}

type FooterColumnProps = {
  title: string;
  children: React.ReactNode;
};

function FooterColumn({
  title,
  children,
}: FooterColumnProps) {
  return (
    <div className="min-w-0">
      <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-white/45">
        {title}
      </h2>

      <nav className="mt-4 flex min-w-0 flex-col items-start gap-3">
        {children}
      </nav>
    </div>
  );
}

type FooterLinkProps = {
  href: string;
  icon: React.ComponentType<{
    className?: string;
    "aria-hidden"?: boolean;
  }>;
  children: React.ReactNode;
  accent?: boolean;
};

function FooterLink({
  href,
  icon: Icon,
  children,
  accent = false,
}: FooterLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex max-w-full min-w-0 items-start gap-2 rounded-md text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] ${
        accent
          ? "font-semibold text-[#2CB7B2] hover:text-white"
          : "text-white/65 hover:text-white"
      }`}
    >
      <Icon
        className="mt-0.5 size-4 shrink-0"
        aria-hidden={true}
      />

      <span className="min-w-0 break-words">
        {children}
      </span>
    </Link>
  );
}