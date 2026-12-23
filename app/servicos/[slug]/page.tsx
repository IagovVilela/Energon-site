import { notFound } from "next/navigation";
import { EnvironmentPage } from "@/app/components/environments/EnvironmentPage";
import { SERVICE_ENVS } from "@/lib/environments";

export function generateStaticParams() {
  return SERVICE_ENVS.map((item) => ({ slug: item.slug }));
}

export default function ServiceEnvironmentPage({ params }: { params: { slug: string } }) {
  const env = SERVICE_ENVS.find((item) => item.slug === params.slug);
  if (!env) notFound();
  return <EnvironmentPage env={env} />;
}
