import Link from "next/link";
import {
  BedDouble,
  BriefcaseBusiness,
  Heart,
  Home,
  LogIn,
  PlusCircle,
  Wrench,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";

export function Footer() {
  return (
    <footer id="site-footer" className="bg-[#0D2B45] text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="grid min-w-0 grid-cols-2 gap-x-5 gap-y-4 md:grid-cols-[1.35fr_1fr_1fr]">
          <div className="col-span-2 min-w-0 md:col-span-1">
            <BrandLogo inverse markClassName="size-9" textClassName="scale-95 origin-left" />

            <p className="mt-2 max-w-sm break-words text-xs leading-5 text-white/65">
              Alojamientos, negocios y servicios locales para disfrutar Balneario Reta de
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
              href="/services"
              icon={Wrench}
            >
              Servicios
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
              href="/pricing#planes"
              icon={PlusCircle}
              accent
            >
              Publicar establecimiento
            </FooterLink>
          </FooterColumn>
        </div>

        <div className="mt-5 flex min-w-0 flex-col gap-2 border-t border-white/10 pt-3 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p className="min-w-0 break-words">
            © {new Date().getFullYear()} Descubre Reta.
          </p>

          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/privacidad" className="hover:text-white">Privacidad</Link>
            <Link href="/terminos" className="hover:text-white">Términos</Link>
            <Link href="/contacto" className="hover:text-white">Contacto</Link>
          </div>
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
      <h3 className="text-sm font-semibold text-white">
        {title}
      </h3>

      <nav className="mt-2 flex min-w-0 flex-col items-start gap-1">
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
      className={`inline-flex min-h-9 max-w-full min-w-0 items-center gap-2 rounded-md py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] ${
        accent
          ? "font-semibold text-[#2CB7B2] hover:text-white"
          : "text-white/65 hover:text-white"
      }`}
    >
      <Icon
        className="mt-0.5 h-4 w-4 shrink-0"
        aria-hidden
      />

      <span className="min-w-0 break-words">
        {children}
      </span>
    </Link>
  );
}