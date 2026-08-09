import { permanentRedirect } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

export default async function LegacyServicePage({ params }: Props) {
  const { slug } = await params;
  permanentRedirect(`/reta/services/${encodeURIComponent(slug)}`);
}
