import { notFound } from "next/navigation";
import { PodDetail } from "@/components/pod-detail";
import { squads } from "@/lib/data";

export function generateStaticParams() {
  return squads.map((squad) => ({ slug: squad.slug }));
}

export default async function PodPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const squad = squads.find((item) => item.slug === slug);
  if (!squad) notFound();
  return <PodDetail squad={squad} />;
}
