import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { EnvironmentPage } from "@/app/components/environments/EnvironmentPage";
import { findSegmentEnv, SEGMENT_ENVS } from "@/lib/environments";

export function generateStaticParams() {
  return SEGMENT_ENVS.flatMap((item) => [{ slug: item.slug }, ...item.aliases.map((slug) => ({ slug }))]);
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const env = findSegmentEnv(params.slug);
  if (!env) return { title: "Energon" };
  return {
    title: env.metaTitle,
    description: env.metaDescription,
  };
}

export default function SegmentEnvironmentPage({ params }: { params: { slug: string } }) {
  const env = findSegmentEnv(params.slug);
  if (!env) notFound();
  if (env.slug !== params.slug) redirect(`/segmentos/${env.slug}`);
  return (
    <>
      <link rel="preload" as="image" href={env.image} />
      <EnvironmentPage env={env} />
    </>
  );
}
