import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { EnvironmentPage } from "@/app/components/environments/EnvironmentPage";
import { findSegmentEnv, SEGMENT_ENVS } from "@/lib/environments";

const EN_TITLE: Record<string, string> = {
  "segments.barber.title": "Barbershops",
  "segments.clinic.title": "Clinics and health professionals",
  "segments.law.title": "Lawyers",
  "segments.shop.title": "Shops and retail",
  "segments.provider.title": "Service providers",
};

export function generateStaticParams() {
  return SEGMENT_ENVS.flatMap((item) => [{ slug: item.slug }, ...item.aliases.map((slug) => ({ slug }))]);
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const env = findSegmentEnv(params.slug);
  if (!env) return { title: "Energon" };
  const english = cookies().get("energon-language")?.value === "en";
  const title = english ? `${EN_TITLE[env.titleKey] ?? env.metaTitle} | Energon` : env.metaTitle;
  const description = english ? env.line.en : env.metaDescription;
  return {
    title,
    description,
    openGraph: { title, description },
    twitter: { title, description },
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
