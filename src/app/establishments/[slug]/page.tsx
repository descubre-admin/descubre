import { permanentRedirect } from "next/navigation";

type LegacyPublicEstablishmentPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function LegacyPublicEstablishmentPage({
  params,
}: LegacyPublicEstablishmentPageProps) {
  const { slug } = await params;
  permanentRedirect(`/reta/establishments/${encodeURIComponent(slug)}`);
}
