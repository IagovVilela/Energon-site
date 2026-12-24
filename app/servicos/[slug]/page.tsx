import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { EnvironmentPage } from "@/app/components/environments/EnvironmentPage";
import { findServiceEnv, SERVICE_ENVS } from "@/lib/environments";

const EN_TITLE: Record<string, string> = {
  "house.barber.title": "BARBERNEGON",
  "house.clinic.title": "Gestor de Consultas",
  "house.pages.title": "Enerpages",
  "house.learn.title": "Aprenda Aqui",
  "house.enterprise.title": "Aprenda Aqui Enterprise",
  "house.gringo.title": "GringoTell",
  "house.custom.title": "Custom systems",
};

export function generateStaticParams() {
  return SERVICE_ENVS.map((item) => ({ slug: item.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const env = findServiceEnv(params.slug);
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
