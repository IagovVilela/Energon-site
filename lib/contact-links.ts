import { siteConfig } from "@/app/config/site";

export function whatsappHref(raw?: string | null) {
  const digits = (raw || siteConfig.personal.whatsapp || siteConfig.personal.phone).replace(/\D/g, "");
  const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
  return `https://wa.me/${withCountry}`;
}

export function publicSocialUrl(url: string | null | undefined, fallback: string) {
  if (!url || url.includes("seuusuario")) return fallback;
  return url;
}
