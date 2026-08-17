import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";

import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SiteChrome } from "@/components/layout/SiteChrome";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const metadata: Metadata = {
  ...(configuredSiteUrl
    ? { metadataBase: new URL(configuredSiteUrl) }
    : {}),
  title: {
    default: "Descubre Reta",
    template: "%s | Descubre",
  },
  description:
    "Encontrá alojamientos, negocios, servicios y promociones en Balneario Reta.",
  applicationName: "Descubre Reta",
  openGraph: {
    type: "website",
    locale: "es_AR",
    siteName: "Descubre Reta",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-screen antialiased`}
      >
        <SiteChrome
          header={<Header />}
          footer={<Footer />}
        >
          {children}
        </SiteChrome>
        <Analytics />
      </body>
    </html>
  );
}