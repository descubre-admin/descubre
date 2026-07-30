import { permanentRedirect } from "next/navigation";

type LegacyBusinessPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function LegacyBusinessPage({ params }: LegacyBusinessPageProps) {
  const { slug } = await params;
  permanentRedirect(`/reta/businesses/${encodeURIComponent(slug)}`);
}
