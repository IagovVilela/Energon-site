import { notFound } from "next/navigation";
import { EnvironmentPage } from "@/app/components/environments/EnvironmentPage";
import { SEGMENT_ENVS } from "@/lib/environments";

export function generateStaticParams() {
  return SEGMENT_ENVS.map((item) => ({ slug: item.slug }));
}

export default function SegmentEnvironmentPage({ params }: { params: { slug: string } }) {
  const env = SEGMENT_ENVS.find((item) => item.slug === params.slug);
  if (!env) notFound();
  return <EnvironmentPage env={env} />;
}
