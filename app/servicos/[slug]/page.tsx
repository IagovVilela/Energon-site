import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { EnvironmentPage } from "@/app/components/environments/EnvironmentPage";
import { findServiceEnv, SERVICE_ENVS } from "@/lib/environments";

export function generateStaticParams() {
  return SERVICE_ENVS.map((item) => ({ slug: item.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const env = findServiceEnv(params.slug);
  if (!env) return { title: "Energon" };
  return {
    title: env.metaTitle,
    description: env.metaDescription,
  };
}

export default function ServiceEnvironmentPage({ params }: { params: { slug: string } }) {
  const env = findServiceEnv(params.slug);
  if (!env) notFound();
  if (env.slug !== params.slug) redirect(`/servicos/${env.slug}`);
  return (
    <>
      <link rel="preload" as="image" href={env.image} />
      <EnvironmentPage env={env} />
    </>
  );
}
