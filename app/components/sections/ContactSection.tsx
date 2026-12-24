"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { siteConfig } from "@/app/config/site";
import { whatsappHref } from "@/lib/contact-links";
import { sendContactEmail } from "@/app/actions/contact";
import { useLanguage } from "@/app/contexts/LanguageContext";
import { SectionTransition } from "@/app/components/animations/SectionTransition";
import { SectionHeader, SectionShell } from "@/app/components/layout/SectionShell";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface ContactConfig {
  email?: string;
  phone?: string;
  location?: string;
}

export function ContactSection({ config }: { config?: ContactConfig | null }) {
  const { t, language } = useLanguage();
  const [isPending, startTransition] = useTransition();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const email = config?.email || siteConfig.personal.email;
  const phone = siteConfig.personal.phone;
  const storedLocation = config?.location || siteConfig.personal.location;
  const location = language === "en" && /remoto global/i.test(storedLocation)
    ? t("contact.locationValue")
    : storedLocation;

  const handleSubmit = async (formData: FormData) => {
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await sendContactEmail(formData);
      if (result.success) {
        setSuccess(true);
      } else {
        setError(
          result.error === "required" ? t("contact.form.required")
            : result.error === "email" ? t("contact.form.invalidEmail")
              : result.error === "send" ? t("contact.form.sendError")
                : result.error === "internal" ? t("contact.form.internalError")
                  : t("contact.form.error")
        );
      }
    });
  };

  return (
    <SectionTransition variant="none">
      <SectionShell id="contato" tone="default" labelledBy="contato-heading" className="pb-44 lg:pr-28">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          <div>
            <div className="mb-8 flex items-center gap-8">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full">
                <Image
                  src="/images/energon/fotos/contato-avatar.jpg"
                  alt="Iago Vilela"
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </span>
              <p className="text-[18px] font-medium text-[var(--ink)]">Iago Vilela</p>
            </div>
            <SectionHeader
              label={t("nav.contact")}
              title={<span id="contato-heading">{t("contact.title")}</span>}
              subtitle={t("contact.subtitle")}
              className="mb-8 sm:mb-10"
            />

            <div className="space-y-8">
              <div>
                <p className="mb-1 text-[14px] text-[var(--ink-soft)]">{t("contact.email")}</p>
                <a href={`mailto:${email}`} className="break-all text-[21px] font-semibold text-[var(--ink)] hover:underline">
                  {email}
                </a>
              </div>
              <div>
                <p className="mb-1 text-[14px] text-[var(--ink-soft)]">{t("contact.phone")}</p>
                <p className="text-[21px] font-semibold mb-2">{phone}</p>
                <a
                  href={whatsappHref(phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-link !text-[15px]"
                >
                  {t("contact.chatNow")}
                </a>
              </div>
              <div>
                <p className="mb-1 text-[14px] text-[var(--ink-soft)]">{t("contact.location")}</p>
                <p className="text-[17px] text-[var(--ink)]">{location}</p>
              </div>
              <div>
                <p className="mb-1 text-[14px] font-medium text-[var(--ink)]">{t("contact.fastResponse.title")}</p>
                <p className="max-w-md text-[16px] leading-[1.47] text-[var(--ink-soft)]">{t("contact.fastResponse.desc")}</p>
              </div>
            </div>
          </div>

          <form action={handleSubmit} className="flex flex-col gap-8 rounded-[1.25rem] bg-white p-8 shadow-[0_1.25rem_2.5rem_-1.5rem_rgb(11_18_32/0.18)] ring-1 ring-white">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="text-[14px] text-[var(--ink-soft)] block mb-2">{t("contact.form.name")}</label>
                <Input id="contact-name" name="name" autoComplete="name" required placeholder={t("contact.form.namePlaceholder")} className="h-12 rounded-[0.3125rem] border border-transparent bg-white text-[17px] ring-1 ring-[var(--ink)]/10 focus-visible:ring-[var(--leaf)]" />
              </div>
              <div>
                <label htmlFor="contact-email" className="text-[14px] text-[var(--ink-soft)] block mb-2">{t("contact.form.email")}</label>
                <Input id="contact-email" name="email" type="email" autoComplete="email" required placeholder={t("contact.form.emailPlaceholder")} className="h-12 rounded-[0.3125rem] border border-transparent bg-white text-[17px] ring-1 ring-[var(--ink)]/10 focus-visible:ring-[var(--leaf)]" />
              </div>
            </div>
            <div>
              <label htmlFor="contact-subject" className="text-[14px] text-[var(--ink-soft)] block mb-2">{t("contact.form.subject")}</label>
              <Input id="contact-subject" name="subject" autoComplete="off" required placeholder={t("contact.form.subjectPlaceholder")} className="h-12 rounded-[0.3125rem] border border-transparent bg-white text-[17px] ring-1 ring-[var(--ink)]/10 focus-visible:ring-[var(--leaf)]" />
            </div>
            <div>
              <label htmlFor="contact-message" className="text-[14px] text-[var(--ink-soft)] block mb-2">{t("contact.form.message")}</label>
              <Textarea
                id="contact-message"
                name="message"
                required
                rows={5}
                placeholder={t("contact.form.messagePlaceholder")}
                className="resize-none rounded-[0.3125rem] border border-transparent bg-white text-[17px] ring-1 ring-[var(--ink)]/10 focus-visible:ring-[var(--leaf)]"
              />
            </div>

            <AnimatePresence>
              {success && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[14px] text-[#2563eb]" role="status" aria-live="polite">
                  {t("contact.form.success")}
                </motion.p>
              )}
              {error && (
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[14px] text-[#b64400]" role="alert">
                  {error}{" "}
                  <a href={whatsappHref(phone)} target="_blank" rel="noopener noreferrer" className="underline">
                    {t("contact.chatNow")}
                  </a>
                </motion.p>
              )}
            </AnimatePresence>

            <button type="submit" disabled={isPending} className="site-cta w-full disabled:opacity-50">
              {isPending ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {t("contact.form.sending")}
                </span>
              ) : (
                t("contact.form.submit")
              )}
            </button>
          </form>
        </div>
      </SectionShell>
    </SectionTransition>
  );
}
