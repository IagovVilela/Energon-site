"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { sendContactEmail } from "@/app/actions/contact";
import { whatsappHref } from "@/lib/contact-links";
import { siteConfig } from "@/app/config/site";
import { useLanguage } from "@/app/contexts/LanguageContext";

export function EnvironmentContact({
  subject,
  accent,
  surface,
  ink,
  muted,
}: {
  subject: string;
  accent: string;
  surface: string;
  ink: string;
  muted: string;
}) {
  const { t, language } = useLanguage();
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (formData: FormData) => {
    setError(null);
    setSuccess(false);
    formData.set("subject", subject);
    startTransition(async () => {
      const result = await sendContactEmail(formData);
      if (result.success) setSuccess(true);
      else setError(
        result.error === "required" ? t("contact.form.required")
          : result.error === "email" ? t("contact.form.invalidEmail")
            : result.error === "send" ? t("contact.form.sendError")
              : result.error === "internal" ? t("contact.form.internalError")
                : t("contact.form.error")
      );
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="text-[18px] font-medium" style={{ color: ink }}>
          {language === "pt" ? "Fale comigo" : "Talk with me"}
        </p>
        <p className="mt-3 max-w-md text-[16px] font-light leading-[1.5]" style={{ color: muted }}>
          {language === "pt"
            ? "Conte o que precisa. Eu respondo pelo contato que você deixar."
            : "Tell me what you need. I reply through the contact you leave."}
        </p>
        <a
          href={whatsappHref()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex h-12 items-center rounded-full px-5 text-[15px] font-medium text-white"
          style={{ background: "#128C7E" }}
        >
          WhatsApp {siteConfig.personal.phone}
        </a>
      </div>
      <form action={handleSubmit} className="grid gap-4 rounded-[24px] p-6" style={{ background: surface }}>
        <label className="grid gap-2 text-[14px]" style={{ color: muted }}>
          {t("contact.form.name")}
          <input name="name" required autoComplete="name" className="h-12 rounded-[10px] border border-[#0b1220]/10 bg-white px-3 text-[16px]" style={{ color: ink }} />
        </label>
        <label className="grid gap-2 text-[14px]" style={{ color: muted }}>
          {t("contact.form.email")}
          <input name="email" type="email" required autoComplete="email" className="h-12 rounded-[10px] border border-[#0b1220]/10 bg-white px-3 text-[16px]" style={{ color: ink }} />
        </label>
        <label className="grid gap-2 text-[14px]" style={{ color: muted }}>
          {t("contact.form.message")}
          <textarea name="message" required rows={4} className="rounded-[10px] border border-[#0b1220]/10 bg-white px-3 py-3 text-[16px]" style={{ color: ink }} />
        </label>
        <input type="hidden" name="subject" value={subject} />
        {success ? <p className="text-[14px]" style={{ color: accent }} role="status">{t("contact.form.success")}</p> : null}
        {error ? <p className="text-[14px] text-[#b64400]" role="alert">{error}</p> : null}
        <button type="submit" disabled={isPending} className="site-cta w-full disabled:opacity-50">
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : t("contact.form.submit")}
        </button>
      </form>
    </div>
  );
}
