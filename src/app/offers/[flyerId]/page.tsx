import Link from "next/link";
import { notFound } from "next/navigation";
import { Store } from "lucide-react";

import { BusinessEventTracker } from "@/components/businesses/BusinessEventTracker";
import { FlyerPublicActions } from "@/components/businesses/ShareFlyerButton";
import { ClassicFlyer } from "@/components/businesses/flyers/ClassicFlyer";
import { MinimalFlyer } from "@/components/businesses/flyers/MinimalFlyer";
import { ModernFlyer } from "@/components/businesses/flyers/ModernFlyer";
import type { FlyerBusiness } from "@/components/businesses/flyers/FlyerTemplateShared";
import { createClient } from "@/lib/supabase/server";
import { findPublicBusinessFlyerDetail } from "@/repositories/businessFlyerRepository";

export default async function PublicFlyerPage({
  params,
}: {
  params: Promise<{ flyerId: string }>;
}) {
  const { flyerId } = await params;
  const flyer =
    await findPublicBusinessFlyerDetail(
      flyerId,
    );

  if (!flyer) notFound();

  const supabase = await createClient();

  const { data: business } = await supabase
    .from("establishments")
    .select(
      "name, slug, address, whatsapp, instagram_url, cities(slug)",
    )
    .eq("id", flyer.establishmentId)
    .single()
    .overrideTypes<
      FlyerBusiness,
      { merge: false }
    >();

  if (!business) notFound();

  const cityRel = business.cities;
  const citySlug = Array.isArray(cityRel)
    ? cityRel[0]?.slug
    : cityRel?.slug;

  const businessHref = citySlug
    ? `/${citySlug}/businesses/${business.slug}`
    : "/businesses";

  const templateProps = {
    business,
    title: flyer.title,
    startsAt: flyer.startsAt,
    endsAt: flyer.endsAt,
    items: flyer.items,
    businessHref,
  };

  return (
    <main className="flyer-print-page min-h-screen bg-[#eef1f3] py-5 sm:py-8 print:min-h-0 print:bg-white print:py-0">
      <BusinessEventTracker
        establishmentId={
          flyer.establishmentId
        }
        eventType="flyer_view"
        flyerId={flyer.id}
      />

      <style>{`
        @page {
          size: A4 portrait;
          margin: 8mm;
        }

        @media print {
          html,
          body {
            background: #fff !important;
          }

          .flyer-print-page {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .flyer-print-product {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

      <section className="mx-auto max-w-[1180px] px-3 sm:px-6 print:max-w-none print:p-0">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <Link
            href={businessHref}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0D2B45]"
          >
            <Store className="size-4" />
            {business.name}
          </Link>

          <FlyerPublicActions
            title={`${flyer.title} · ${business.name}`}
          />
        </div>

        {flyer.templateKey === "offers" ? (
          <ModernFlyer {...templateProps} />
        ) : flyer.templateKey ===
          "minimal" ? (
          <MinimalFlyer {...templateProps} />
        ) : (
          <ClassicFlyer {...templateProps} />
        )}
      </section>
    </main>
  );
}
