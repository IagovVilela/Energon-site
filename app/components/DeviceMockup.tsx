"use client";

import Image from "next/image";
import { useLanguage } from "@/app/contexts/LanguageContext";

interface DeviceMockupProps {
  desktop: string;
  mobile?: string;
  alt: string;
  priority?: boolean;
  className?: string;
  illustration?: boolean;
  example?: boolean;
  composed?: boolean;
}

export function DeviceMockup({ desktop, mobile, alt, priority = false, className = "", illustration = false, example = false, composed = false }: DeviceMockupProps) {
  const { t } = useLanguage();
  const label = illustration ? t("shot.illustration") : example ? t("shot.example") : null;

  if (composed) {
    return (
      <div className={`relative aspect-[4/3] overflow-hidden rounded-[18px] ${className}`}>
        <Image src={desktop} alt={alt} fill priority={priority} className="object-contain object-center" sizes="(min-width: 1024px) 42vw, 92vw" />
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {label ? (
        <span className="absolute left-3 top-11 z-10 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#2563eb] shadow-sm">
          {label}
        </span>
      ) : null}
      <div className="overflow-hidden rounded-[18px] border border-[#c7d5e8] bg-[#eef3fa] shadow-[0_22px_48px_-28px_rgba(37,99,235,0.28)]">
        <div className="flex h-8 items-center gap-1.5 border-b border-[#c7d5e8] bg-white px-3" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-[#c7d5e8]" />
          <span className="h-2 w-2 rounded-full bg-[#c7d5e8]" />
          <span className="h-2 w-2 rounded-full bg-[#c7d5e8]" />
        </div>
        <div className="relative aspect-[16/10] bg-white">
          {desktop.endsWith(".svg") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={desktop} alt={alt} className="absolute inset-0 h-full w-full object-cover object-top" />
          ) : (
            <Image src={desktop} alt={alt} fill priority={priority} className="object-cover object-top" sizes="(min-width: 1024px) 42vw, 92vw" />
          )}
        </div>
      </div>
      {mobile ? (
        <div className="absolute -bottom-5 right-3 w-[27%] min-w-[4.5rem] overflow-hidden rounded-[1.15rem] border border-[#c7d5e8] bg-white shadow-[0_16px_32px_-18px_rgba(37,99,235,0.28)]">
          <div className="mx-auto mt-1.5 h-1 w-8 rounded-full bg-[#c7d5e8]" aria-hidden />
          <div className="relative mt-1 aspect-[9/18]">
            <Image src={mobile} alt="" fill className="object-cover object-top" sizes="120px" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
