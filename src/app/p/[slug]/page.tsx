import { notFound } from "next/navigation";
import { PublicPortfolioExplorer } from "@/components/portfolio/PublicPortfolioExplorer";
import { PortfolioViewTracker } from "@/components/portfolio/PortfolioViewTracker";
import { getPublicAccommodationPortfolio } from "@/services/accommodationPortfolioService";

export const dynamic = "force-dynamic";

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const portfolio = await getPublicAccommodationPortfolio(slug);
  if (!portfolio) notFound();

  return <><PortfolioViewTracker slug={slug} /><PublicPortfolioExplorer portfolio={portfolio} /></>;
}
