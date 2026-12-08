import type { Metadata } from "next";
import { LocalityDirectory } from "@/components/home/LocalityDirectory";
import { getActiveLocalities } from "@/services/localityService";

type Props = { params: Promise<{ citySlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { citySlug } = await params;
  const locality = (await getActiveLocalities()).find(({ slug }) => slug === citySlug);
  return locality ? { title: `Negocios en ${locality.name}` } : {};
}

export default async function Page({ params }: Props) {
  const { citySlug } = await params;
  return <LocalityDirectory citySlug={citySlug} kind="businesses" />;
}
